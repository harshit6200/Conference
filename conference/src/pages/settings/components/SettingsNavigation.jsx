import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const SettingsNavigation = ({ activeTab, onTabChange, isMobile = false }) => {
  const navigationItems = [
    {
      id: 'profile',
      label: 'Profile',
      icon: 'User',
      description: 'Personal information and preferences'
    },
    {
      id: 'audio-video',
      label: 'Audio & Video',
      icon: 'Camera',
      description: 'Camera, microphone, and quality settings'
    },
    {
      id: 'recordings',
      label: 'Recordings',
      icon: 'Video',
      description: 'Recording storage and management'
    },
    {
      id: 'security',
      label: 'Security',
      icon: 'Shield',
      description: 'Password, 2FA, and account security'
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: 'Bell',
      description: 'Email, desktop, and mobile alerts'
    },
    {
      id: 'integrations',
      label: 'Integrations',
      icon: 'Puzzle',
      description: 'Calendar, apps, and API access'
    }
  ];

  if (isMobile) {
    return (
      <div className="bg-card border-b border-border">
        <div className="flex overflow-x-auto scrollbar-hide">
          {navigationItems?.map((item) => (
            <Button
              key={item?.id}
              variant={activeTab === item?.id ? "default" : "ghost"}
              size="sm"
              onClick={() => onTabChange(item?.id)}
              iconName={item?.icon}
              iconPosition="left"
              iconSize={16}
              className="flex-shrink-0 px-4 py-3 rounded-none border-b-2 border-transparent data-[active=true]:border-primary"
              data-active={activeTab === item?.id}
            >
              {item?.label}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <nav className="space-y-1">
      {navigationItems?.map((item) => (
        <Button
          key={item?.id}
          variant={activeTab === item?.id ? "default" : "ghost"}
          size="sm"
          onClick={() => onTabChange(item?.id)}
          fullWidth
          className="justify-start px-3 py-3 h-auto"
        >
          <div className="flex items-center space-x-3 w-full">
            <Icon name={item?.icon} size={20} />
            <div className="text-left flex-1">
              <div className="font-medium">{item?.label}</div>
              <div className="text-xs text-muted-foreground opacity-75">
                {item?.description}
              </div>
            </div>
          </div>
        </Button>
      ))}
    </nav>
  );
};

export default SettingsNavigation;