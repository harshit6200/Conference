import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import meetingRoomService from '../../services/meetingRoomService';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import RemoteVideo from './components/RemoteVideo';

const MeetingRoom = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, userProfile } = useAuth();
  const meetingCode = searchParams.get('code');

  // Meeting state
  const [meeting, setMeeting] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [remotePeers, setRemotePeers] = useState([]); // [{ peerId, stream }]
  const [chatMessages, setChatMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // UI state
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [activeSpeaker, setActiveSpeaker] = useState(null);
  const [iceConfig, setIceConfig] = useState({
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  });
  const [isHost, setIsHost] = useState(false);
  const [signalingLog, setSignalingLog] = useState([]);

  // Refs
  const localVideoRef = useRef(null);
  // remoteVideosRef removed: remote peers are React-managed
  const remoteVideosRef = useRef(null); // (kept for backward-compat but not used)
  const chatEndRef = useRef(null);
  const peersRef = useRef({}); // map of peerId -> { pc, dataChannel, remoteVideoEl }
  const localStream = useRef(null);
  const signalingChannel = useRef(null);

  // default iceConfig state (can be overridden by meetingRoomService)

  // Initialize meeting
  useEffect(() => {
    if (!roomId) {
      setError('No room ID provided');
      setIsLoading(false);
      return;
    }

    initializeMeeting();
    
    // Cleanup on unmount
    return () => {
      leaveMeeting();
    };
  }, [roomId, meetingCode, user]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Simulate active speaker changes
  useEffect(() => {
    if (participants.length > 0) {
      const interval = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * participants.length);
        setActiveSpeaker(participants[randomIndex]?.id);
      }, 5000);
      
      return () => clearInterval(interval);
    }
  }, [participants]);

  const initializeMeeting = async () => {
    try {
      // Find meeting by ID using existing schema
      const { data: meetingData, error: meetingError } = await supabase
        .from('meetings')
        .select('*')
        .eq('id', roomId)
        .single();

      if (meetingError || !meetingData) {
        setError('Meeting not found or has ended');
        setIsLoading(false);
        return;
      }

      setMeeting(meetingData);

      // Attempt to fetch iceServers (TURN) from meetingRoomService
      try {
        const roomIdForService = meetingData?.meeting_room_id || meetingData?.id;
        const joinResp = await meetingRoomService.joinRoom(roomIdForService);
        if (joinResp && Array.isArray(joinResp.iceServers) && joinResp.iceServers.length > 0) {
          setIceConfig({ iceServers: joinResp.iceServers });
          logSignalEvent('info', 'received-ice-servers', { count: joinResp.iceServers.length });
        }
      } catch (e) {
        console.warn('No iceServers from service, using defaults', e);
      }

      // Initialize WebRTC
      await initializeWebRTC();
      // Setup signaling channel for this meeting
      setupSignaling(meetingData.id);

      // Join meeting as participant
      if (user) {
        await joinMeeting(meetingData.id);
        // Announce presence so other participants can create offers
        try { sendSignal({ kind: 'announce', from: user.id }); } catch (e) {}
      }

      // Load participants
      await loadParticipants(meetingData.id);

      // Set up real-time subscriptions
      setupRealtimeSubscriptions(meetingData.id);

      setIsLoading(false);
    } catch (error) {
      console.error('Error initializing meeting:', error);
      setError('Failed to join meeting');
      setIsLoading(false);
    }
  };

  const initializeWebRTC = async () => {
    try {
      // Get user media
      localStream.current = await navigator.mediaDevices.getUserMedia({
        video: isVideoEnabled,
        audio: isAudioEnabled
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStream.current;
      }

      // Local stream is ready. We'll create per-peer RTCPeerConnections on demand
      // when participants announce themselves via signaling.

    } catch (error) {
      console.error('Error initializing WebRTC:', error);
    }
  };

  const setupDataChannel = () => {
    // per-peer data channels are created when a peer connection is established
  };

  // Create per-peer RTCPeerConnection and wire handlers. Remote streams are
  // stored in React state (remotePeers) so UI can render them.
  const createPeer = (peerId, isInitiator = false) => {
    if (!localStream.current) return null;
    if (peersRef.current[peerId]) return peersRef.current[peerId];

    const pc = new RTCPeerConnection(iceConfig);
    let dc = null;

    // attach local tracks
    localStream.current.getTracks().forEach(t => pc.addTrack(t, localStream.current));

    pc.ontrack = (e) => {
      try {
        const remoteStream = e.streams[0];
        setRemotePeers(prev => {
          const exists = prev.find(p => p.peerId === peerId);
          if (exists) return prev.map(p => p.peerId === peerId ? { ...p, stream: remoteStream } : p);
          return [...prev, { peerId, stream: remoteStream }];
        });
      } catch (err) {
        console.error('ontrack error', err);
      }
    };

    pc.onicecandidate = (ev) => {
      if (ev.candidate) {
        sendSignal({ kind: 'ice', from: user.id, to: peerId, candidate: ev.candidate });
      }
    };

    if (isInitiator) {
      dc = pc.createDataChannel('chat');
      dc.onopen = () => console.log('DC open', peerId);
      dc.onmessage = (ev) => { try { const m = JSON.parse(ev.data); setChatMessages(prev => [...prev, m]); } catch (e) {} };
    } else {
      pc.ondatachannel = (ev) => {
        dc = ev.channel;
        dc.onopen = () => console.log('DC open (answerer)', peerId);
        dc.onmessage = (ev) => { try { const m = JSON.parse(ev.data); setChatMessages(prev => [...prev, m]); } catch (e) {} };
      };
    }

    peersRef.current[peerId] = { pc, dataChannel: dc };
    return peersRef.current[peerId];
  };

  const setupSignaling = (meetingId) => {
    try {
      signalingChannel.current = supabase.channel(`signaling:${meetingId}`);
      signalingChannel.current.on('broadcast', { event: 'signal' }, async ({ payload }) => {
        const msg = payload;
        if (!msg || !msg.kind || msg.from === user.id) return;
        const from = msg.from;
        logSignalEvent('in', msg.kind, msg);
        if (msg.kind === 'announce') {
          // Only host creates offers to newcomers
          if (!isHost) return;
          const peer = createPeer(from, true);
          try {
            const offer = await peer.pc.createOffer();
            await peer.pc.setLocalDescription(offer);
            sendSignal({ kind: 'offer', from: user.id, to: from, sdp: offer });
          } catch (err) { console.error('offer failed', err); }
        } else if (msg.kind === 'offer' && msg.to === user.id) {
          const peer = createPeer(from, false);
          try {
            await peer.pc.setRemoteDescription(msg.sdp);
            const ans = await peer.pc.createAnswer();
            await peer.pc.setLocalDescription(ans);
            sendSignal({ kind: 'answer', from: user.id, to: from, sdp: ans });
          } catch (err) { console.error('handle offer failed', err); }
        } else if (msg.kind === 'answer' && msg.to === user.id) {
          const peer = peersRef.current[from];
          if (peer) {
            try { await peer.pc.setRemoteDescription(msg.sdp); } catch (err) { console.error('set remote answer failed', err); }
          }
        } else if (msg.kind === 'ice' && msg.to === user.id) {
          const peer = peersRef.current[from];
          if (peer && msg.candidate) {
            try { await peer.pc.addIceCandidate(msg.candidate); } catch (err) { console.error('add ICE failed', err); }
          }
        }
      }).subscribe();
    } catch (err) { console.error('setupSignaling error', err); }
  };

  // Helper to send and log signaling messages
  const sendSignal = (payload) => {
    try {
      signalingChannel.current?.send({ type: 'broadcast', event: 'signal', payload });
      logSignalEvent('out', payload.kind, payload);
    } catch (e) {
      console.error('sendSignal failed', e);
    }
  };

  const logSignalEvent = (dir, kind, payload = {}) => {
    const entry = { ts: new Date().toISOString(), dir, kind, payload };
    setSignalingLog(prev => [entry, ...prev].slice(0, 50));
  };

  const joinMeeting = async (meetingId) => {
    // Safe upsert that will retry without unknown columns if the DB schema
    // doesn't include them (some deployments may have a leaner schema).
    const rows = [
      {
        meeting_id: meetingId,
        user_id: user.id,
        email: user.email,
        full_name: userProfile?.full_name || user.email,
        status: 'joined',
        joined_at: new Date().toISOString(),
        is_video_enabled: isVideoEnabled,
        is_audio_enabled: isAudioEnabled
      }
    ];

    try {
      const { error } = await supabase.from('meeting_participants').upsert(rows, { onConflict: 'meeting_id,user_id' });
      if (error) throw error;
    } catch (err) {
      // If the error indicates a missing column (PGRST204), strip any
      // is_*_enabled keys and retry once.
      try {
        if (err?.code === 'PGRST204' || /Could not find the/.test(err?.message || '')) {
          const cleaned = rows.map(r => {
            const copy = { ...r };
            Object.keys(copy).forEach(k => {
              if (/^is_.*_enabled$/.test(k)) delete copy[k];
            });
            return copy;
          });

          const { error: retryError } = await supabase.from('meeting_participants').upsert(cleaned, { onConflict: 'meeting_id,user_id' });
          if (retryError) throw retryError;
          return;
        }
      } catch (retryErr) {
        console.error('Error joining meeting (retry):', retryErr);
        return;
      }

      console.error('Error joining meeting:', err);
    }
  };

  const loadParticipants = async (meetingId) => {
    try {
      const { data, error } = await supabase
        .from('meeting_participants')
        .select('*')
        .eq('meeting_id', meetingId)
        .eq('status', 'joined');

      if (error) throw error;
      setParticipants(data || []);
    } catch (error) {
      console.error('Error loading participants:', error);
    }
  };

  const setupRealtimeSubscriptions = (meetingId) => {
    // Participants subscription
    const participantsSubscription = supabase
      .channel(`meeting-participants-${meetingId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'meeting_participants',
          filter: `meeting_id=eq.${meetingId}`
        },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setParticipants(prev => [...prev, payload.new]);
          } else if (payload.eventType === 'UPDATE') {
            setParticipants(prev => 
              prev.map(p => p.id === payload.new.id ? payload.new : p)
            );
          } else if (payload.eventType === 'DELETE') {
            setParticipants(prev => prev.filter(p => p.id !== payload.old.id));
          }
        }
      )
      .subscribe();

    // Cleanup on unmount
    return () => {
      participantsSubscription.unsubscribe();
    };
  };

  const teardownAllPeers = () => {
    try {
      Object.keys(peersRef.current).forEach(pid => {
        try { peersRef.current[pid].pc.close(); } catch (e) {}
      });
    } catch (e) {}
    peersRef.current = {};
    setRemotePeers([]);
  };

  const sendChatMessage = async () => {
    if (!chatMessage.trim()) return;

    const messageData = {
      id: Date.now(),
      user_id: user.id,
      user_name: userProfile?.full_name || user.email,
      message: chatMessage,
      timestamp: new Date().toISOString()
    };

    // Send via all open peer data channels
    try {
      Object.values(peersRef.current).forEach(({ dataChannel }) => {
        if (dataChannel && dataChannel.readyState === 'open') {
          try { dataChannel.send(JSON.stringify(messageData)); } catch (e) {}
        }
      });
    } catch (e) {}

    // Also add to local state
    setChatMessages(prev => [...prev, messageData]);
    setChatMessage('');
  };

  const toggleVideo = async () => {
    const newState = !isVideoEnabled;
    setIsVideoEnabled(newState);
    
    if (localStream.current) {
      const videoTrack = localStream.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = newState;
      }
    }

    // Update status in database
    await updateParticipantStatus({ is_video_enabled: newState });
  };

  const toggleAudio = async () => {
    const newState = !isAudioEnabled;
    setIsAudioEnabled(newState);
    
    if (localStream.current) {
      const audioTrack = localStream.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = newState;
      }
    }

    // Update status in database
    await updateParticipantStatus({ is_audio_enabled: newState });
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        // Start screen share
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        });
        
        // Replace video track
        const videoTrack = screenStream.getVideoTracks()[0];
        // Replace sender track on all peer connections
        Object.values(peersRef.current).forEach(async ({ pc }) => {
          try {
            const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
            if (sender) await sender.replaceTrack(videoTrack);
          } catch (e) {}
        });
        
        videoTrack.onended = () => {
          toggleScreenShare();
        };
        
        setIsScreenSharing(true);
      } else {
        // Stop screen share and revert to camera
        const cameraStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: isAudioEnabled
        });
        
        const videoTrack = cameraStream.getVideoTracks()[0];
        Object.values(peersRef.current).forEach(async ({ pc }) => {
          try {
            const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
            if (sender) await sender.replaceTrack(videoTrack);
          } catch (e) {}
        });
        
        setIsScreenSharing(false);
      }
    } catch (error) {
      console.error('Error toggling screen share:', error);
    }
  };

  const updateParticipantStatus = async (updates) => {
    if (!meeting || !user) return;

    try {
      const { error } = await supabase
        .from('meeting_participants')
        .update(updates)
        .eq('meeting_id', meeting.id)
        .eq('user_id', user.id);

      if (error) throw error;
    } catch (error) {
      // If the DB doesn't have some of the update columns (e.g. is_audio_enabled)
      // PostgREST returns PGRST204. Try removing those keys and retry once.
      try {
        if (error?.code === 'PGRST204' || /Could not find the/.test(error?.message || '')) {
          const cleaned = { ...updates };
          Object.keys(cleaned).forEach(k => {
            if (/^is_.*_enabled$/.test(k)) delete cleaned[k];
          });

          const { error: retryError } = await supabase
            .from('meeting_participants')
            .update(cleaned)
            .eq('meeting_id', meeting.id)
            .eq('user_id', user.id);

          if (retryError) throw retryError;
          return;
        }
      } catch (retryErr) {
        console.error('Error updating participant status (retry):', retryErr);
        return;
      }

      console.error('Error updating participant status:', error);
    }
  };

  const leaveMeeting = async () => {
    if (!meeting || !user) return;

    try {
      // Stop all media tracks
      if (localStream.current) {
        localStream.current.getTracks().forEach(track => track.stop());
      }

      // Close all peer connections
      try { teardownAllPeers(); } catch (e) {}

      // Update participant status
      await supabase
        .from('meeting_participants')
        .update({ 
          status: 'left', 
          left_at: new Date().toISOString() 
        })
        .eq('meeting_id', meeting.id)
        .eq('user_id', user.id);

      // Cleanup WebRTC peers and signaling
      try { teardownAllPeers(); } catch (e) {}
      try { if (signalingChannel.current) signalingChannel.current.unsubscribe(); } catch (e) {}

      navigate('/dashboard');
    } catch (error) {
      console.error('Error leaving meeting:', error);
      navigate('/dashboard');
    }
  };

  const copyMeetingLink = () => {
    const link = `${window.location.origin}/meeting-room/${roomId}`;
    navigator.clipboard.writeText(link);
    // You could add a toast notification here
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p>Joining meeting...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow-md text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Meeting Error</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button onClick={() => navigate('/dashboard')}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 p-4 flex items-center justify-between">
        <div className="text-white">
          <h1 className="text-lg font-semibold">{meeting?.title}</h1>
          <p className="text-sm text-gray-300">Meeting ID: {meeting?.id}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={copyMeetingLink}
            className="text-white border-gray-600 hover:bg-gray-700"
          >
            Share Link
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowParticipants(!showParticipants)}
            className="text-white border-gray-600 hover:bg-gray-700"
          >
            Participants ({participants.length})
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Video Area */}
        <div className="flex-1 p-4 relative">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full">
            {/* Local Video */}
            <div className={`bg-gray-800 rounded-lg overflow-hidden relative ${
              participants.length === 0 ? 'col-span-full row-span-full' : ''
            }`}>
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                {userProfile?.full_name || user?.email} (You)
                {!isVideoEnabled && ' - Video Off'}
                {!isAudioEnabled && ' - Muted'}
              </div>
            </div>

            {/* Remote Participants (React-managed remotePeers) */}
            {participants.filter(p => p.user_id !== user.id).map((participant) => {
              const peer = remotePeers.find(r => r.peerId === participant.user_id);
              return (
                <RemoteVideo
                  key={participant.id}
                  peerId={participant.user_id}
                  stream={peer?.stream}
                  participant={participant}
                  isActive={activeSpeaker === participant.id}
                />
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        {(showChat || showParticipants) && (
          <div className="w-80 bg-white border-l border-gray-300 flex flex-col">
            {showParticipants && (
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-semibold mb-3">Participants ({participants.length})</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {participants.map((participant) => (
                    <div key={participant.id} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {participant.full_name?.charAt(0) || participant.email?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          {participant.full_name || participant.email}
                          {participant.user_id === user.id && ' (You)'}
                        </p>
                        <div className="flex gap-2 text-xs text-gray-500">
                          <span className={participant.is_video_enabled ? 'text-green-600' : 'text-red-600'}>
                            Video {participant.is_video_enabled ? 'On' : 'Off'}
                          </span>
                          <span className={participant.is_audio_enabled ? 'text-green-600' : 'text-red-600'}>
                            Audio {participant.is_audio_enabled ? 'On' : 'Off'}
                          </span>
                        </div>
                      </div>
                      {activeSpeaker === participant.id && (
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-3 p-2 bg-gray-50 border rounded max-h-48 overflow-auto text-xs">
                  <div className="font-semibold mb-1">Signaling Log</div>
                  {signalingLog.length === 0 && <div className="text-gray-500">No events yet</div>}
                  {signalingLog.map((e, idx) => (
                    <div key={idx} className="mb-1">
                      <div className="text-gray-700">[{e.ts.split('T')[1].split('.')[0]}] <span className="font-medium">{e.dir}</span> {e.kind}</div>
                      <div className="text-gray-500 truncate">{JSON.stringify(e.payload)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showChat && (
              <div className="flex-1 flex flex-col">
                <div className="p-4 border-b border-gray-200">
                  <h3 className="font-semibold">Chat</h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {chatMessages.map((message) => (
                    <div key={message.id} className={`text-sm ${
                      message.user_id === user.id ? 'text-right' : 'text-left'
                    }`}>
                      <div className={`inline-block p-2 rounded-lg max-w-xs ${
                        message.user_id === user.id 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {message.user_id !== user.id && (
                          <div className="font-medium text-xs mb-1">
                            {message.user_name}
                          </div>
                        )}
                        <div>{message.message}</div>
                        <div className={`text-xs mt-1 ${
                          message.user_id === user.id ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          {formatTime(message.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                <div className="p-4 border-t border-gray-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendChatMessage()}
                      placeholder="Type a message..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Button onClick={sendChatMessage} size="sm">
                      Send
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-gray-800 p-4">
        <div className="flex items-center justify-center gap-4">
          <Button
            onClick={toggleVideo}
            className={`w-12 h-12 rounded-full ${isVideoEnabled ? 'bg-gray-600 hover:bg-gray-700' : 'bg-red-600 hover:bg-red-700'}`}
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isVideoEnabled ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
              )}
            </svg>
          </Button>

          <Button
            onClick={toggleAudio}
            className={`w-12 h-12 rounded-full ${isAudioEnabled ? 'bg-gray-600 hover:bg-gray-700' : 'bg-red-600 hover:bg-red-700'}`}
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isAudioEnabled ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              )}
            </svg>
          </Button>

          <Button
            onClick={toggleScreenShare}
            className={`w-12 h-12 rounded-full ${isScreenSharing ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 hover:bg-gray-700'}`}
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </Button>

          <Button
            onClick={() => setShowChat(!showChat)}
            className={`w-12 h-12 rounded-full ${showChat ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-600 hover:bg-gray-700'}`}
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </Button>

          <Button
            onClick={leaveMeeting}
            className="w-12 h-12 rounded-full bg-red-600 hover:bg-red-700"
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M3 18l3-3m0 0l3-3m-3 3l-3-3m3 3l3 3" />
            </svg>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MeetingRoom;