import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Header from '../../components/ui/Header';
import Sidebar from '../../components/ui/Sidebar';
import SettingsNavigation from './components/SettingsNavigation';
import ProfileSettings from './components/ProfileSettings';
import AudioVideoSettings from './components/AudioVideoSettings';
import SecuritySettings from './components/SecuritySettings';
import NotificationSettings from './components/NotificationSettings';
import IntegrationSettings from './components/IntegrationSettings';
import RecordingSettings from './components/RecordingSettings';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  const handleSidebarToggle = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const renderActiveContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileSettings />;
      case 'audio-video':
        return <AudioVideoSettings />;
      case 'recordings':
        return <RecordingSettings />;
      case 'security':
        return <SecuritySettings />;
      case 'notifications':
        return <NotificationSettings />;
      case 'integrations':
        return <IntegrationSettings />;
      default:
        return <ProfileSettings />;
    }
  };

  const getTabTitle = () => {
    const tabTitles = {
      'profile': 'Profile Settings',
      'audio-video': 'Audio & Video Settings',
      'recordings': 'Recording Settings',
      'security': 'Security Settings',
      'notifications': 'Notification Settings',
      'integrations': 'Integration Settings'
    };
    return tabTitles?.[activeTab] || 'Settings';
  };

  const getTabDescription = () => {
    const tabDescriptions = {
      'profile': 'Manage your personal information and account preferences',
      'audio-video': 'Configure your camera, microphone, and video quality settings',
      'recordings': 'Configure how recordings are saved and managed',
      'security': 'Manage your account security, password, and authentication settings',
      'notifications': 'Control how and when you receive notifications',
      'integrations': 'Connect external services and manage API access'
    };
    return tabDescriptions?.[activeTab] || 'Configure your application settings';
  };

  if (isMobile) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="pt-16 pb-20">
          {/* Mobile Header */}
          <div className="bg-card border-b border-border px-4 py-4">
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard')}
                iconName="ArrowLeft"
                iconSize={20}
              />
              <h1 className="text-lg font-semibold text-foreground">Settings</h1>
              <div className="w-10" />
            </div>
          </div>

          {/* Mobile Navigation */}
          <SettingsNavigation
            activeTab={activeTab}
            onTabChange={handleTabChange}
            isMobile={true}
          />

          {/* Mobile Content */}
          <div className="p-4">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-foreground mb-2">
                {getTabTitle()}
              </h2>
              <p className="text-sm text-muted-foreground">
                {getTabDescription()}
              </p>
            </div>
            {renderActiveContent()}
          </div>
        </div>

        <Sidebar 
          onToggleCollapse={() => {}}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <Sidebar 
        isCollapsed={isSidebarCollapsed} 
        onToggleCollapse={handleSidebarToggle} 
      />
      
      <main className={`transition-all duration-200 ${
        isSidebarCollapsed ? 'lg:ml-16' : 'lg:ml-72'
      } pt-16`}>
        <div className="max-w-7xl mx-auto p-6">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/dashboard')}
                className="p-0 h-auto text-muted-foreground hover:text-foreground"
              >
                Dashboard
              </Button>
              <Icon name="ChevronRight" size={16} />
              <span>Settings</span>
            </div>
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground mt-2">
              Manage your account preferences and application configuration
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Settings Navigation */}
            <div className="lg:col-span-1">
              <div className="bg-card rounded-lg border border-border p-4 sticky top-24">
                <h2 className="font-semibold text-foreground mb-4">Settings</h2>
                <SettingsNavigation
                  activeTab={activeTab}
                  onTabChange={handleTabChange}
                  isMobile={false}
                />
              </div>
            </div>

            {/* Settings Content */}
            <div className="lg:col-span-3">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-foreground mb-2">
                  {getTabTitle()}
                </h2>
                <p className="text-muted-foreground">
                  {getTabDescription()}
                </p>
              </div>
              {renderActiveContent()}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;