import React, { useState, useEffect, useCallback } from 'react';
// ONLY THIS SUPABASE IMPORT SHOULD REMAIN
import { supabase } from "../../../lib/supabase";
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility Function (from src/utils/cn.js) ---
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// --- Mock Services & Hooks (to replicate your project structure) ---
const useAuth = () => ({
    user: { id: '123' },
    userProfile: { full_name: 'Kumar Harshit' }
});

const useNavigate = () => (path) => console.log(`Navigating to ${path}`);

const meetingService = {
    getUpcomingMeetings: async () => {
        const { data, error } = await supabase.from('meetings').select('*, participants:meeting_participants(count), recording:recordings(*)').order('scheduled_start', { ascending: true });
        if (error) throw error;
        return data;
    },
    getRecentMeetings: async () => { return []; },
    getMeetingRooms: async () => { return []; }
};
const contactService = { getContacts: async () => { return []; } };

// ... rest of your component code remains the same ...


// --- UI & Helper Components ---
const Icon = ({ name, size = 16, className = '' }) => {
    const iconPaths = {
        Clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
        Calendar: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
        Users: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z",
        Video: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
        Plus: "M12 4v16m8-8H4",
        Archive: "M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8m-5 5h2.586a1 1 0 01.707.293l2.414 2.414a1 1 0 001.414 0l2.414-2.414a1 1 0 01.707-.293H20",
        Settings: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    };
    return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} className={className}><path strokeLinecap="round" strokeLinejoin="round" d={iconPaths[name] || ''} /></svg>;
};
const Button = ({ variant = 'default', size = 'sm', onClick, iconName, iconSize, className, children }) => {
    const baseClasses = "inline-flex items-center justify-center font-semibold rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";
    const sizeClasses = { xs: 'px-2.5 py-1.5 text-xs', sm: 'px-3 py-2 text-sm' };
    const variantClasses = { default: 'bg-blue-600 text-white hover:bg-blue-700', outline: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50', ghost: 'hover:bg-gray-100 text-gray-700' };
    return <button onClick={onClick} className={cn(baseClasses, sizeClasses[size], variantClasses[variant], className)}>{iconName && <Icon name={iconName} size={iconSize} className="mr-2" />}{children}</button>;
};
const Header = () => <header className="bg-white shadow-sm p-4 text-center font-bold text-xl sticky top-0 z-10">Conference App</header>;
const Sidebar = ({ isCollapsed, onToggleCollapse }) => <nav onClick={onToggleCollapse} className={cn("hidden lg:block fixed left-0 top-0 h-full bg-white shadow-md p-4 transition-all duration-200 cursor-pointer", isCollapsed ? 'w-16' : 'w-72')}>Sidebar</nav>;
const QuickActionCard = ({ title, description, icon, variant, onClick }) => <div onClick={onClick} className={`p-4 rounded-lg shadow-sm cursor-pointer bg-blue-100 text-blue-800`}><Icon name={icon} size={24} className="mb-2" /><h3 className="font-bold">{title}</h3><p className="text-sm">{description}</p></div>;
const RecentMeetingItem = ({ meeting }) => <div className="p-3 bg-white border rounded-lg text-sm">Recent: {meeting.title}</div>;
const QuickActionsToolbar = () => <div className="p-4 bg-white border rounded-lg">Quick Actions Toolbar</div>;
const Input = (props) => <input {...props} className="w-full px-3 py-2 border rounded-lg" />;
const CalendarWidget = () => <div className="p-4 bg-white border rounded-lg h-40">Calendar Widget</div>;
const ContactItem = ({ contact }) => <div className="p-2 bg-white border rounded-lg text-sm flex items-center">{contact.name}</div>;
const MeetingRoomShortcut = ({ room }) => <div className="p-3 bg-white border rounded-lg text-sm">Room: {room.name}</div>;

const UpcomingMeetingCard = ({ meeting, onJoinMeeting, onRescheduleMeeting }) => {
    const formatTime = (dateTime) => new Date(dateTime)?.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    const formatDate = (dateTime) => new Date(dateTime)?.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const isStartingSoon = (dateTime) => {
        const diffInMinutes = (new Date(dateTime) - new Date()) / 60000;
        return diffInMinutes <= 15 && diffInMinutes >= 0;
    };
    return (
        <div className={cn('bg-white border border-gray-200 rounded-lg p-4 shadow-sm transition-all duration-200 hover:shadow-md', { 'ring-2 ring-blue-500/50 bg-blue-50': isStartingSoon(meeting?.dateTime) })}>
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <h3 className="font-semibold text-gray-800 text-sm mb-1">{meeting?.title}</h3>
                    <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                        <div className="flex items-center space-x-1"><Icon name="Clock" size={12} /><span>{formatTime(meeting?.dateTime)}</span></div>
                        <div className="flex items-center space-x-1"><Icon name="Calendar" size={12} /><span>{formatDate(meeting?.dateTime)}</span></div>
                        <div className="flex items-center space-x-1"><Icon name="Users" size={12} /><span>{meeting?.participants} participants</span></div>
                    </div>
                </div>
            </div>
            <div className="flex items-center justify-end space-x-2">
                <Button variant="ghost" size="xs" onClick={() => onRescheduleMeeting(meeting?.id)}>Reschedule</Button>
                <Button variant={isStartingSoon(meeting?.dateTime) ? "default" : "outline"} size="xs" onClick={() => onJoinMeeting(meeting?.id)}>Join</Button>
            </div>
        </div>
    );
};

// --- Your Full Dashboard Component (with Real-time) ---
const Dashboard = () => {
    const navigate = useNavigate();
    const { user, userProfile } = useAuth();
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());
    
    const [upcomingMeetings, setUpcomingMeetings] = useState([]);
    const [recentMeetings, setRecentMeetings] = useState([]);
    const [contacts, setContacts] = useState([]);
    const [meetingRooms, setMeetingRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    // **REFACTORED:** This single useEffect now handles all data loading and subscriptions correctly.
    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        let isMounted = true;

        const loadDashboardData = async () => {
            if (!isMounted) return;
            setLoading(true);
            setError('');

            try {
                // Fetch all data concurrently on initial load
                const [upcomingData, recentData, contactsData, roomsData] = await Promise.all([
                    meetingService.getUpcomingMeetings(),
                    meetingService.getRecentMeetings(), 
                    contactService.getContacts(),
                    meetingRoomService.getMeetingRooms()
                ]);

                if (isMounted) {
                    setUpcomingMeetings(upcomingData || []);
                    setRecentMeetings(recentData || []);
                    setContacts(contactsData || []);
                    setMeetingRooms(roomsData || []);
                }
            } catch (err) {
                if (isMounted) {
                    setError('Failed to load dashboard data. Please refresh the page.');
                    console.error('Error loading dashboard:', err);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        loadDashboardData();

        // Set up the real-time subscription for the meetings table
        const channel = supabase
            .channel('public:meetings')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'meetings' }, 
                (payload) => {
                    console.log('Change received, re-fetching upcoming meetings!', payload);
                    // When a change is detected, re-fetch only the upcoming meetings
                    meetingService.getUpcomingMeetings().then(data => {
                        if (isMounted) {
                            setUpcomingMeetings(data || []);
                        }
                    });
                }
            )
            .subscribe();

        // Cleanup function to unsubscribe and prevent memory leaks
        return () => {
            isMounted = false;
            if (channel) {
                supabase.removeChannel(channel);
            }
        };
    }, [user]);

    const handleScheduleMeeting = () => navigate('/schedule-meeting');
    const handleJoinMeeting = (meetingId) => navigate('/meeting-room');
    const handleRescheduleMeeting = (meetingId) => navigate('/schedule-meeting');
    const handleAccessRecordings = () => navigate('/recordings-library');
    const handleJoinMeetingById = (meetingId) => navigate('/meeting-room');
    const handleViewAnalytics = () => console.log('Viewing analytics');
    
    const filteredContacts = contacts?.filter(contact =>
        contact?.full_name?.toLowerCase()?.includes(searchQuery?.toLowerCase())
    );

    const calendarEvents = upcomingMeetings?.slice(0, 3)?.map(meeting => ({
        date: new Date(meeting.scheduled_start)?.toISOString().split('T')[0],
        title: meeting.title || 'Untitled Meeting'
    })) || [];

    return (
        <div className="min-h-screen bg-gray-100">
            <Header />
            <Sidebar isCollapsed={isSidebarCollapsed} onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
            <main className={`transition-all duration-200 ${isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-72'} lg:pb-0 pb-16`}>
                <div className="p-6">
                    {error && <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg">{error}</div>}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-gray-800">Good {currentTime.getHours() < 12 ? 'morning' : 'afternoon'}, {userProfile?.full_name || 'User'}!</h1>
                        <p className="text-gray-500">Ready to connect and collaborate?</p>
                    </div>
                    {loading ? (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-pulse">
                            <div className="lg:col-span-4 space-y-6"><div className="h-48 bg-gray-200 rounded-lg"></div><div className="h-32 bg-gray-200 rounded-lg"></div></div>
                            <div className="lg:col-span-5 space-y-6"><div className="h-32 bg-gray-200 rounded-lg"></div><div className="h-48 bg-gray-200 rounded-lg"></div></div>
                            <div className="lg:col-span-3 space-y-6"><div className="h-64 bg-gray-200 rounded-lg"></div></div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            <div className="lg:col-span-4 space-y-6">
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <h2 className="text-lg font-semibold">Upcoming Meetings</h2>
                                        <Button variant="ghost" size="sm" onClick={handleScheduleMeeting} iconName="Plus" iconSize={16}>Schedule</Button>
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
                                            <div className="text-center py-8 bg-white rounded-lg border"><p className="text-gray-500">No upcoming meetings</p></div>
                                        )}
                                    </div>
                                </div>
                                <QuickActionsToolbar onJoinMeeting={handleJoinMeetingById} onAccessRecordings={handleAccessRecordings} onViewAnalytics={handleViewAnalytics} />
                            </div>
                            <div className="lg:col-span-5 space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <QuickActionCard title="Start Instant Meeting" description="Begin a meeting right now" icon="Video" variant="blue" onClick={() => navigate('/meeting-room')} />
                                    <QuickActionCard title="Schedule Meeting" description="Plan your upcoming meetings" icon="Calendar" variant="green" onClick={handleScheduleMeeting} />
                                </div>
                                <div>
                                    <h2 className="text-lg font-semibold mb-4">Recent Meetings</h2>
                                    <div className="space-y-3">
                                        {recentMeetings.length > 0 ? recentMeetings.map(m => <RecentMeetingItem key={m.id} meeting={m} />) : <p className="text-sm text-gray-500">No recent meetings.</p>}
                                    </div>
                                </div>
                            </div>
                            <div className="lg:col-span-3 space-y-6">
                                <div>
                                    <h2 className="text-lg font-semibold mb-4">Contacts</h2>
                                    <Input type="search" placeholder="Search contacts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                                    <div className="space-y-1 mt-3 max-h-64 overflow-y-auto">
                                        {filteredContacts.length > 0 ? filteredContacts.map(c => <ContactItem key={c.id} contact={c} />) : <p className="text-sm text-gray-500 text-center pt-4">No contacts found.</p>}
                                    </div>
                                </div>
                                <CalendarWidget events={calendarEvents} />
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default function App() {
    return <Dashboard />;
}
