import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MeetingHeader = ({
  meetingTitle = "Meeting Room",
  participantCount = 0,
  isRecording = false,
  connectionQuality = 'good',
  onToggleFullscreen,
  onShowMeetingInfo,
  className = ''
}) => {
  const [meetingDuration, setMeetingDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Update meeting duration every second
    const durationInterval = setInterval(() => {
      setMeetingDuration(prev => prev + 1);
    }, 1000);

    // Update current time every minute
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => {
      clearInterval(durationInterval);
      clearInterval(timeInterval);
    };
  }, []);

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  const getConnectionQualityIcon = () => {
    switch (connectionQuality) {
      case 'excellent':
        return { icon: 'Wifi', color: 'text-green-500' };
      case 'good':
        return { icon: 'Wifi', color: 'text-green-400' };
      case 'fair':
        return { icon: 'Wifi', color: 'text-yellow-500' };
      case 'poor':
        return { icon: 'WifiOff', color: 'text-red-500' };
      default:
        return { icon: 'Wifi', color: 'text-gray-400' };
    }
  };

  const connectionInfo = getConnectionQualityIcon();

  return (
    <div className={`bg-card border-b border-border elevation-1 ${className}`}>
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left Section - Meeting Info */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={onShowMeetingInfo}
              className="flex items-center space-x-2 hover:bg-muted rounded-lg px-3 py-2 transition-colors duration-200"
            >
              <Icon name="Video" size={20} className="text-primary" />
              <div className="text-left">
                <h1 className="text-lg font-semibold text-foreground truncate max-w-xs">
                  {meetingTitle}
                </h1>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span>{participantCount} participant{participantCount !== 1 ? 's' : ''}</span>
                  <span>•</span>
                  <span>{formatDuration(meetingDuration)}</span>
                </div>
              </div>
            </button>
          </div>

          {/* Recording Indicator */}
          {isRecording && (
            <div className="flex items-center space-x-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-red-700">REC</span>
            </div>
          )}
        </div>

        {/* Center Section - Current Time (Desktop only) */}
        <div className="hidden md:flex items-center">
          <div className="text-center">
            <div className="text-lg font-medium text-foreground">
              {formatTime(currentTime)}
            </div>
            <div className="text-xs text-muted-foreground">
              {currentTime.toLocaleDateString('en-US', { 
                weekday: 'short', 
                month: 'short', 
                day: 'numeric' 
              })}
            </div>
          </div>
        </div>

        {/* Right Section - Status & Controls */}
        <div className="flex items-center space-x-3">
          {/* Connection Quality */}
          <div className="flex items-center space-x-2">
            <Icon 
              name={connectionInfo.icon} 
              size={18} 
              className={connectionInfo.color} 
            />
            <span className="hidden sm:block text-sm text-muted-foreground capitalize">
              {connectionQuality}
            </span>
          </div>

          {/* Meeting Controls */}
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={onShowMeetingInfo}
              iconName="Info"
              iconSize={16}
              className="w-8 h-8"
            />
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggleFullscreen}
              iconName="Maximize"
              iconSize={16}
              className="hidden md:flex w-8 h-8"
            />
          </div>
        </div>
      </div>
      
      {/* Mobile Time Display */}
      <div className="md:hidden border-t border-border px-6 py-2">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{formatTime(currentTime)}</span>
          <span>{currentTime.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
          })}</span>
        </div>
      </div>
    </div>
  );
};

export default MeetingHeader;