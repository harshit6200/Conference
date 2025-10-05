import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Image from '../../../components/AppImage';

const VideoGrid = ({ 
  participants = [], 
  viewMode = 'grid', 
  isScreenSharing = false, 
  screenShareParticipant = null,
  onParticipantClick,
  className = '' 
}) => {
  const [dominantSpeaker, setDominantSpeaker] = useState(null);

  useEffect(() => {
    // Simulate dominant speaker detection
    const interval = setInterval(() => {
      if (participants.length > 0) {
        const randomIndex = Math.floor(Math.random() * participants.length);
        setDominantSpeaker(participants[randomIndex].id);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [participants]);

  const getGridColumns = () => {
    const count = participants.length;
    if (count <= 1) return 'grid-cols-1';
    if (count <= 4) return 'grid-cols-2';
    if (count <= 9) return 'grid-cols-3';
    return 'grid-cols-4';
  };

  const renderParticipantVideo = (participant, isMain = false) => {
    const isSpeaking = dominantSpeaker === participant.id;
    const isHost = participant.role === 'host';
    
    return (
      <div
        key={participant.id}
        className={`relative bg-slate-900 rounded-lg overflow-hidden cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-primary ${
          isSpeaking ? 'ring-2 ring-accent' : ''
        } ${isMain ? 'h-full' : 'aspect-video'}`}
        onClick={() => onParticipantClick(participant)}
      >
        {/* Video/Avatar */}
        {participant.videoEnabled ? (
          <div className="w-full h-full bg-slate-800 flex items-center justify-center">
            <Image
              src={participant.avatar}
              alt={participant.name}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-full bg-slate-800 flex items-center justify-center">
            <div className="w-16 h-16 bg-slate-600 rounded-full flex items-center justify-center">
              <Icon name="User" size={24} color="white" />
            </div>
          </div>
        )}
        
        {/* Participant Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-white text-sm font-medium truncate">
                {participant.name}
                {participant.isYou && ' (You)'}
              </span>
              {isHost && (
                <div className="bg-primary px-1.5 py-0.5 rounded text-xs text-white">
                  Host
                </div>
              )}
            </div>
            <div className="flex items-center space-x-1">
              {!participant.audioEnabled && (
                <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                  <Icon name="MicOff" size={12} color="white" />
                </div>
              )}
              {participant.isHandRaised && (
                <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
                  <Icon name="Hand" size={12} color="white" />
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Connection Quality Indicator */}
        <div className="absolute top-3 right-3">
          <div className={`w-2 h-2 rounded-full ${
            participant.connectionQuality === 'good' ? 'bg-green-500' :
            participant.connectionQuality === 'fair' ? 'bg-yellow-500' : 'bg-red-500'
          }`} />
        </div>
        
        {/* Speaking Indicator */}
        {isSpeaking && (
          <div className="absolute top-3 left-3">
            <div className="flex space-x-1">
              <div className="w-1 h-4 bg-accent rounded animate-pulse" />
              <div className="w-1 h-3 bg-accent rounded animate-pulse" style={{ animationDelay: '0.1s' }} />
              <div className="w-1 h-5 bg-accent rounded animate-pulse" style={{ animationDelay: '0.2s' }} />
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderScreenShare = () => {
    if (!isScreenSharing || !screenShareParticipant) return null;

    return (
      <div className="w-full h-full bg-slate-900 rounded-lg overflow-hidden relative">
        <div className="w-full h-full bg-slate-800 flex items-center justify-center">
          <div className="text-center text-white">
            <Icon name="Monitor" size={48} className="mx-auto mb-4 opacity-60" />
            <p className="text-lg font-medium">{screenShareParticipant.name} is sharing their screen</p>
            <p className="text-sm opacity-60 mt-1">Screen content would appear here</p>
          </div>
        </div>
        
        {/* Screen Share Controls */}
        <div className="absolute top-4 left-4 bg-black/60 rounded-lg px-3 py-2">
          <div className="flex items-center space-x-2 text-white text-sm">
            <Icon name="Monitor" size={16} />
            <span>{screenShareParticipant.name}'s screen</span>
          </div>
        </div>
      </div>
    );
  };

  if (isScreenSharing && viewMode === 'presentation') {
    return (
      <div className={`flex flex-col h-full ${className}`}>
        {/* Main Screen Share Area */}
        <div className="flex-1 p-4">
          {renderScreenShare()}
        </div>
        
        {/* Participant Thumbnails */}
        <div className="h-32 border-t border-border bg-surface p-4">
          <div className="flex space-x-3 overflow-x-auto">
            {participants.map(participant => (
              <div key={participant.id} className="flex-shrink-0 w-24">
                {renderParticipantVideo(participant)}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'speaker' && participants.length > 1) {
    const mainSpeaker = participants.find(p => p.id === dominantSpeaker) || participants[0];
    const otherParticipants = participants.filter(p => p.id !== mainSpeaker.id);

    return (
      <div className={`flex flex-col h-full ${className}`}>
        {/* Main Speaker */}
        <div className="flex-1 p-4">
          {renderParticipantVideo(mainSpeaker, true)}
        </div>
        
        {/* Other Participants */}
        {otherParticipants.length > 0 && (
          <div className="h-32 border-t border-border bg-surface p-4">
            <div className="flex space-x-3 overflow-x-auto">
              {otherParticipants.map(participant => (
                <div key={participant.id} className="flex-shrink-0 w-24">
                  {renderParticipantVideo(participant)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Grid View
  return (
    <div className={`p-4 h-full ${className}`}>
      <div className={`grid ${getGridColumns()} gap-4 h-full`}>
        {participants.map(participant => renderParticipantVideo(participant))}
      </div>
    </div>
  );
};

export default VideoGrid;