import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import MeetingBasicInfo from './components/MeetingBasicInfo';
import DateTimeSelector from './components/DateTimeSelector';
import ParticipantManager from './components/ParticipantManager';
import AdvancedSettings from './components/AdvancedSettings';
import MeetingPreview from './components/MeetingPreview';
import CalendarIntegration from './components/CalendarIntegration';

const ScheduleMeeting = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    startTime: '',
    duration: '60',
    customDuration: '',
    timezone: 'UTC-5',
    recurrence: 'none',
    participants: [],
    waitingRoom: true,
    requirePassword: false,
    password: '',
    recordingOption: 'none',
    muteOnEntry: true,
    enableDialIn: false,
    dialInRegion: [],
    allowScreenShare: true,
    enableChat: true,
    allowVirtualBg: true,
    enableBreakoutRooms: false,
  });

  const tabs = [
    { id: 'basic', label: 'Basic Info', icon: 'FileText' },
    { id: 'datetime', label: 'Date & Time', icon: 'Calendar' },
    { id: 'participants', label: 'Participants', icon: 'Users' },
    { id: 'settings', label: 'Settings', icon: 'Settings' },
    { id: 'preview', label: 'Preview', icon: 'Eye' },
    { id: 'calendar', label: 'Calendar', icon: 'CalendarDays' },
  ];

  const handleFormChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when field is updated
    if (errors?.[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData?.title?.trim()) {
      newErrors.title = 'Meeting title is required';
    }

    if (!formData?.date) {
      newErrors.date = 'Meeting date is required';
    }

    if (!formData?.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (formData?.requirePassword && !formData?.password) {
      newErrors.password = 'Password is required when password protection is enabled';
    }

    if (formData?.requirePassword && formData?.password?.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors)?.length === 0;
  };

  const handleScheduleMeeting = async () => {
    if (!validateForm()) {
      setActiveTab('basic'); // Switch to first tab with errors
      return;
    }

    setIsLoading(true);
    
    try {
      // Create scheduled meeting using existing schema
      const { data, error } = await supabase
        .from('meetings')
        .insert([
          {
            title: formData.title,
            description: formData.description,
            host_id: user?.id,
            type: 'scheduled',
            status: 'scheduled',
            scheduled_start: new Date(`${formData.date}T${formData.time}`).toISOString(),
            scheduled_end: new Date(new Date(`${formData.date}T${formData.time}`).getTime() + (formData.duration * 60000)).toISOString(),
            max_participants: formData.maxParticipants,
            is_password_protected: formData.requirePassword,
            password_hash: formData.requirePassword ? formData.password : null,
            waiting_room_enabled: formData.enableWaitingRoom,
            enable_chat: true,
            allow_screen_share: true,
            recording_option: formData.recordMeeting ? 'cloud' : 'none'
          }
        ])
        .select()
        .single();

      if (error) throw error;

      console.log('Meeting scheduled:', data);
      
      // Navigate to dashboard with success message
      navigate('/dashboard', { 
        state: { 
          message: `Meeting "${formData.title}" scheduled successfully! Meeting ID: ${data.id}`,
          meetingData: data 
        }
      });
    } catch (error) {
      console.error('Error scheduling meeting:', error);
      alert('Failed to schedule meeting. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTemplate = () => {
    console.log('Saving as template:', formData);
    // Implement template saving logic
  };

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'basic':
        return (
          <MeetingBasicInfo
            formData={formData}
            onChange={handleFormChange}
            errors={errors}
          />
        );
      case 'datetime':
        return (
          <DateTimeSelector
            formData={formData}
            onChange={handleFormChange}
            errors={errors}
          />
        );
      case 'participants':
        return (
          <ParticipantManager
            formData={formData}
            onChange={handleFormChange}
          />
        );
      case 'settings':
        return (
          <AdvancedSettings
            formData={formData}
            onChange={handleFormChange}
          />
        );
      case 'preview':
        return (
          <MeetingPreview
            formData={formData}
          />
        );
      case 'calendar':
        return (
          <CalendarIntegration
            formData={formData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar 
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
      />
      <main className={`transition-all duration-200 ${
        isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-72'
      } lg:pb-0 pb-16`}>
        <div className="p-6">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Schedule Meeting</h1>
                <p className="text-muted-foreground mt-1">
                  Create and configure your upcoming meeting
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  onClick={handleSaveTemplate}
                  iconName="Save"
                  iconPosition="left"
                >
                  Save as Template
                </Button>
                <Button
                  variant="default"
                  onClick={handleScheduleMeeting}
                  loading={isLoading}
                  iconName="Calendar"
                  iconPosition="left"
                >
                  Schedule Meeting
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            {/* Navigation Tabs - Desktop Sidebar */}
            <div className="xl:col-span-1">
              <div className="bg-card border border-border rounded-lg p-4 elevation-1 sticky top-6">
                <h3 className="text-sm font-semibold text-foreground mb-3 uppercase tracking-wide">
                  Configuration
                </h3>
                <nav className="space-y-1">
                  {tabs?.map((tab) => (
                    <button
                      key={tab?.id}
                      onClick={() => setActiveTab(tab?.id)}
                      className={`w-full flex items-center px-3 py-2 text-sm rounded-md transition-colors duration-200 ${
                        activeTab === tab?.id
                          ? 'bg-primary text-primary-foreground'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      <Icon name={tab?.icon} size={16} className="mr-3" />
                      {tab?.label}
                    </button>
                  ))}
                </nav>

                {/* Progress Indicator */}
                <div className="mt-6 pt-4 border-t border-border">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                    <span>Progress</span>
                    <span>
                      {Math.round(((formData?.title ? 1 : 0) + 
                                  (formData?.date ? 1 : 0) + 
                                  (formData?.startTime ? 1 : 0) + 
                                  (formData?.participants?.length > 0 ? 1 : 0)) / 4 * 100)}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${((formData?.title ? 1 : 0) + 
                                  (formData?.date ? 1 : 0) + 
                                  (formData?.startTime ? 1 : 0) + 
                                  (formData?.participants?.length > 0 ? 1 : 0)) / 4 * 100}%`
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="xl:col-span-3">
              {/* Mobile Tab Navigation */}
              <div className="xl:hidden mb-6">
                <div className="bg-card border border-border rounded-lg p-2 elevation-1">
                  <div className="flex overflow-x-auto space-x-1">
                    {tabs?.map((tab) => (
                      <button
                        key={tab?.id}
                        onClick={() => setActiveTab(tab?.id)}
                        className={`flex items-center px-3 py-2 text-sm rounded-md whitespace-nowrap transition-colors duration-200 ${
                          activeTab === tab?.id
                            ? 'bg-primary text-primary-foreground'
                            : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        <Icon name={tab?.icon} size={16} className="mr-2" />
                        {tab?.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tab Content */}
              <div className="space-y-6">
                {renderTabContent()}
              </div>

              {/* Action Buttons - Mobile */}
              <div className="xl:hidden mt-8 flex flex-col sm:flex-row gap-3">
                <Button
                  variant="outline"
                  onClick={handleSaveTemplate}
                  iconName="Save"
                  iconPosition="left"
                  fullWidth
                  className="sm:w-auto"
                >
                  Save as Template
                </Button>
                <Button
                  variant="default"
                  onClick={handleScheduleMeeting}
                  loading={isLoading}
                  iconName="Calendar"
                  iconPosition="left"
                  fullWidth
                  className="sm:w-auto"
                >
                  Schedule Meeting
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ScheduleMeeting;