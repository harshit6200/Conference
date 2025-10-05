import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../../contexts/AuthContext";
import Button from "../../components/ui/Button";
import Icon from '../../components/AppIcon';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import UpcomingMeetingCard from './components/UpcomingMeetingCard';
import QuickActionCard from './components/QuickActionCard';
import RecentMeetingItem from './components/RecentMeetingItem';
import ContactItem from "./components/ContactItem";
import MeetingRoomShortcut from "./components/MeetingRoomShortcut";
import QuickActionsToolbar from "./components/QuickActionsToolbar";
import CalendarWidget from "./components/CalendarWidget";
import Input from "../../components/ui/Input";

// Create a cache outside the component to persist data
const dashboardCache = {
  upcomingMeetings: [],
  recentMeetings: [],
  contacts: [],
  meetingRooms: [],
  lastFetched: null
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Use refs to persist data between renders
  const dataLoaded = useRef(false);
  const supabaseSubscription = useRef(null);

  // Meeting functionality
  const generateMeetingCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const generateRoomId = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  };

  const startInstantMeeting = async () => {
    const roomId = generateRoomId();
    
    try {
      const { data, error } = await supabase
        .from('meetings')
        .insert([
          {
            title: 'Instant Meeting',
            description: 'Quick meeting started instantly',
            host_id: user?.id,
            type: 'instant',
            status: 'in_progress',
            actual_start: new Date().toISOString(),
            max_participants: 100,
            enable_chat: true,
            allow_screen_share: true
          }
        ])
        .select()
        .single();

      if (error) throw error;

      // Update cache and state
      dashboardCache.upcomingMeetings = [data, ...dashboardCache.upcomingMeetings];
      setUpcomingMeetings(dashboardCache.upcomingMeetings);
      
      navigate(`/meeting-room/${data.id}`);
    } catch (error) {
      console.error('Error creating meeting:', error);
      // Fallback - still allow meeting creation
      const fallbackId = generateRoomId();
      navigate(`/meeting-room/${fallbackId}`);
    }
  };

  const joinMeetingByCode = () => {
    const code = prompt('Enter Meeting Code:');
    if (code && code.trim()) {
      findMeetingByCode(code.trim().toUpperCase());
    }
  };

  const findMeetingByCode = async (code) => {
    try {
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .eq('id', code)
        .in('status', ['scheduled', 'in_progress'])
        .single();

      if (error || !data) {
        alert('Meeting not found or has ended');
        return;
      }

      navigate(`/meeting-room/${data.id}`);
    } catch (error) {
      console.error('Error finding meeting:', error);
      alert('Error finding meeting. Please check the ID and try again.');
    }
  };
  
  // Supabase data state - initialize with cached data if available
  const [upcomingMeetings, setUpcomingMeetings] = useState(dashboardCache.upcomingMeetings);
  const [recentMeetings, setRecentMeetings] = useState(dashboardCache.recentMeetings);
  const [contacts, setContacts] = useState(dashboardCache.contacts);
  const [meetingRooms, setMeetingRooms] = useState(dashboardCache.meetingRooms);
  const [loading, setLoading] = useState(!dashboardCache.lastFetched);
  const [error, setError] = useState('');

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Load dashboard data
  const loadDashboardData = useCallback(async (forceRefresh = false) => {
    if (!user) {
      setLoading(false);
      return;
    }

    // Use cached data if it's fresh (less than 5 minutes old) and not forcing refresh
    const isCacheValid = dashboardCache.lastFetched && 
                        (new Date() - dashboardCache.lastFetched) < 300000; // 5 minutes
    
    if (isCacheValid && !forceRefresh && dataLoaded.current) {
      setUpcomingMeetings(dashboardCache.upcomingMeetings);
      setRecentMeetings(dashboardCache.recentMeetings);
      setContacts(dashboardCache.contacts);
      setMeetingRooms(dashboardCache.meetingRooms);
      setLoading(false);
      return;
    }

    try {
      setError('');
      if (forceRefresh || !dataLoaded.current) {
        setLoading(true);
      }

      const [meetingsResult, contactsResult, roomsResult] = await Promise.all([
        supabase.from('meetings').select('*').eq('host_id', user.id).order('created_at', { ascending: false }).limit(10),
        supabase.from('contacts').select('*').eq('owner_id', user.id).limit(10),
        supabase.from('meeting_rooms').select('*').eq('owner_id', user.id).limit(5)
      ]);

      // Process data
      const meetings = meetingsResult.data || [];
      const upcoming = meetings.filter(m => 
        m.status === 'scheduled' && new Date(m.scheduled_start) > new Date()
      );
      const recent = meetings.filter(m => m.status === 'completed');
      
      // Update cache
      dashboardCache.upcomingMeetings = upcoming;
      dashboardCache.recentMeetings = recent;
      dashboardCache.contacts = contactsResult.data || [];
      dashboardCache.meetingRooms = roomsResult.data || [];
      dashboardCache.lastFetched = new Date();
      
      // Update state
      setUpcomingMeetings(upcoming);
      setRecentMeetings(recent);
      setContacts(contactsResult.data || []);
      setMeetingRooms(roomsResult.data || []);
      
      dataLoaded.current = true;
    } catch (err) {
      console.warn('Dashboard data loading failed:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Initial data load
  useEffect(() => {
    if (user && !dataLoaded.current) {
      loadDashboardData();
    }
  }, [user, loadDashboardData]);

  // Set up real-time subscriptions
  useEffect(() => {
    if (!user || supabaseSubscription.current) return;
    
    // Subscribe to meetings changes
    supabaseSubscription.current = supabase
      .channel('dashboard-meetings')
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'meetings',
          filter: `host_id=eq.${user.id}`
        }, 
        (payload) => {
          // When a change is detected, refresh the relevant data
          loadDashboardData(true);
        }
      )
      .subscribe();

    return () => {
      if (supabaseSubscription.current) {
        supabase.removeChannel(supabaseSubscription.current);
        supabaseSubscription.current = null;
      }
    };
  }, [user, loadDashboardData]);

  // Event handlers
  const handleStartInstantMeeting = () => {
    navigate('/meeting-room');
  };

  const handleScheduleMeeting = () => {
    navigate('/schedule-meeting');
  };

  const handleJoinMeeting = (meetingId) => {
    navigate(`/meeting-room/${meetingId}`);
  };

  const handleRescheduleMeeting = (meetingId) => {
    navigate(`/schedule-meeting?edit=${meetingId}`);
  };

  const handleViewRecording = (meetingId) => {
    navigate(`/recordings-library?meeting=${meetingId}`);
  };

  const handleViewDetails = (meetingId) => {
    navigate(`/meeting-details/${meetingId}`);
  };

  const handleStartCall = (contactId) => {
    navigate('/meeting-room');
  };

  const handleSendMessage = (contactId) => {
    console.log('Sending message to contact:', contactId);
  };

  const handleJoinRoom = (roomId) => {
    navigate(`/meeting-room/${roomId}`);
  };

  const handleEditRoom = (roomId) => {
    navigate(`/settings/rooms/edit/${roomId}`);
  };

  const handleDateSelect = (date) => {
    console.log('Date selected:', date);
  };

  const handleEventClick = (event) => {
    console.log('Event clicked:', event);
  };

  const handleAccessRecordings = () => {
    navigate('/recordings-library');
  };

  const handleViewAnalytics = () => {
    navigate('/analytics');
  };

  const handleJoinMeetingById = (meetingId) => {
    navigate(`/meeting-room/${meetingId}`);
  };

  const handleManualRefresh = () => {
    loadDashboardData(true);
  };

  const filteredContacts = contacts.filter(contact =>
    contact?.full_name?.toLowerCase()?.includes(searchQuery?.toLowerCase()) ||
    contact?.email?.toLowerCase()?.includes(searchQuery?.toLowerCase())
  );

  // Generate calendar events from upcoming meetings
  const calendarEvents = upcomingMeetings.slice(0, 3).map(meeting => ({
    date: meeting?.scheduled_start ? new Date(meeting.scheduled_start).toISOString().split('T')[0] : '',
    title: meeting?.title || 'Untitled Meeting',
    time: meeting?.scheduled_start ? 
      new Date(meeting.scheduled_start).toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }) : ''
  }));

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to Conference App</h2>
          <p className="text-gray-600 mb-6">Please sign in to access your dashboard</p>
          <div className="space-x-4">
            <Button onClick={() => navigate('/signin')}>Sign In</Button>
            <Button variant="outline" onClick={() => navigate('/signup')}>Sign Up</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar 
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />
      <main className={`transition-all duration-200 ${isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-72'} lg:pb-0 pb-16`}>
        <div className="p-6">
          {/* Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={handleManualRefresh}
              >
                Try Again
              </Button>
            </div>
          )}

          {/* Welcome Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h1 className="text-2xl font-bold text-foreground">
                  Good {currentTime.getHours() < 12 ? 'morning' : currentTime.getHours() < 18 ? 'afternoon' : 'evening'}, {userProfile?.full_name || 'User'}!
                </h1>
                <p className="text-muted-foreground">Ready to connect and collaborate?</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-foreground">
                  {currentTime.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
                <p className="text-sm text-muted-foreground">
                  {currentTime.toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit',
                    hour12: true 
                  })}
                </p>
              </div>
            </div>                     
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 space-y-6">
                <div className="animate-pulse">
                  <div className="h-6 bg-muted rounded mb-4"></div>
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="h-24 bg-muted rounded"></div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 space-y-6">
                <div className="animate-pulse">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[1, 2].map(i => (
                      <div key={i} className="h-32 bg-muted rounded"></div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="lg:col-span-3 space-y-6">
                <div className="animate-pulse">
                  <div className="h-40 bg-muted rounded"></div>
                </div>
              </div>
            </div>
          ) : (
            /* Main Content Grid */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column - Upcoming Meetings */}
              <div className="lg:col-span-4 space-y-6">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-foreground">Upcoming Meetings</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate('/schedule-meeting')}
                      iconName="Plus"
                      iconSize={16}
                    >
                      Schedule
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {upcomingMeetings.length > 0 ? (
                      upcomingMeetings.slice(0, 3).map(meeting => (
                        <UpcomingMeetingCard
                          key={meeting.id}
                          meeting={{
                            id: meeting.id,
                            title: meeting.title,
                            description: meeting.description,
                            dateTime: new Date(meeting.scheduled_start),
                            participants: meeting.participants?.[0]?.count || 0,
                            isRecurring: meeting.is_recurring,
                            hasReminder: true
                          }}
                          onJoinMeeting={handleJoinMeeting}
                          onRescheduleMeeting={handleRescheduleMeeting}
                        />
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No upcoming meetings</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2"
                          onClick={handleScheduleMeeting}
                        >
                          Schedule your first meeting
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Actions Toolbar */}
                <QuickActionsToolbar
                  onJoinMeeting={handleJoinMeetingById}
                  onAccessRecordings={handleAccessRecordings}
                  onViewAnalytics={handleViewAnalytics}
                />
              </div>
              {/* Center Column - Main Actions & Recent Meetings */}
              <div className="lg:col-span-5 space-y-6">
                {/* Quick Action Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <QuickActionCard
                    title="Start Instant Meeting"
                    description="Begin a meeting right now with your personal room"
                    icon="Video"
                    variant="primary"
                    onClick={startInstantMeeting}
                    badge="Quick"
                  />
                  <QuickActionCard
                    title="Schedule Meeting"
                    description="Plan and organize your upcoming meetings"
                    icon="Calendar"
                    variant="success"
                    onClick={handleScheduleMeeting}
                  />
                </div>

                {/* Recent Meetings */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-foreground">Recent Meetings</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleAccessRecordings}
                      iconName="Archive"
                      iconSize={16}
                    >
                      View All
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {recentMeetings.length > 0 ? (
                      recentMeetings.slice(0, 3).map(meeting => (
                        <RecentMeetingItem
                          key={meeting.id}
                          meeting={{
                            id: meeting.id,
                            title: meeting.title,
                            dateTime: new Date(meeting.actual_end || meeting.scheduled_end),
                            duration: meeting.actual_end && meeting.actual_start ? 
                              Math.floor((new Date(meeting.actual_end) - new Date(meeting.actual_start)) / (1000 * 60)) : 
                              90,
                            participantCount: meeting.participants?.[0]?.count || 0,
                            status: 'completed',
                            hasRecording: !!meeting.recording?.[0],
                            hasTranscript: false,
                            hasSharedFiles: false,
                            participants: []
                          }}
                          onViewRecording={handleViewRecording}
                          onViewDetails={handleViewDetails}
                        />
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No recent meetings</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Right Column - Contacts & Meeting Rooms */}
              <div className="lg:col-span-3 space-y-6">
                {/* Meeting Room Shortcuts */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-foreground">Meeting Rooms</h2>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => navigate('/settings')}
                      iconName="Settings"
                      iconSize={16}
                    />
                  </div>
                  <div className="space-y-3">
                    {meetingRooms.length > 0 ? (
                      meetingRooms.slice(0, 3).map(room => (
                        <MeetingRoomShortcut
                          key={room.id}
                          room={{
                            id: room.id,
                            name: room.name,
                            type: room.type,
                            roomId: room.room_id,
                            currentParticipants: 0,
                            maxCapacity: room.max_capacity,
                            status: 'available',
                            isPasswordProtected: room.is_password_protected,
                            isRecordingEnabled: room.is_recording_enabled
                          }}
                          onJoinRoom={handleJoinRoom}
                          onEditRoom={handleEditRoom}
                        />
                      ))
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">No meeting rooms</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2"
                          onClick={() => navigate('/settings')}
                        >
                          Create Room
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Contacts List */}
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-foreground">Contacts</h2>
                    <span className="text-sm text-muted-foreground">
                      {contacts.length} contacts
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <Input
                      type="search"
                      placeholder="Search contacts..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  
                  <div className="space-y-1 max-h-64 overflow-y-auto">
                    {filteredContacts.length > 0 ? (
                      filteredContacts.slice(0, 5).map(contact => (
                        <ContactItem
                          key={contact.id}
                          contact={{
                            id: contact.id,
                            name: contact.full_name,
                            avatar: contact.contact_user?.avatar_url || `https://api.dicebear.com/7.x/initials/svg?seed=${contact.full_name}`,
                            status: 'offline',
                            isStarred: contact.is_starred
                          }}
                          onStartCall={handleStartCall}
                          onSendMessage={handleSendMessage}
                        />
                      ))
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">
                          {searchQuery ? 'No contacts found' : 'No contacts yet'}
                        </p>
                        {!searchQuery && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-2"
                            onClick={() => navigate('/settings')}
                          >
                            Add Contacts
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Calendar Widget */}
                <CalendarWidget
                  events={calendarEvents}
                  onDateSelect={handleDateSelect}
                  onEventClick={handleEventClick}
                />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;