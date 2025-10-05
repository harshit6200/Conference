import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MeetingRoomShortcut = ({ room, onJoinRoom, onEditRoom }) => {
  const getCapacityColor = (current, max) => {
    const percentage = (current / max) * 100;
    if (percentage >= 90) return 'text-error';
    if (percentage >= 70) return 'text-warning';
    return 'text-success';
  };

  const getRoomTypeIcon = (type) => { 
    switch (type) {
      case 'personal':
        return 'User';
      case 'team':
        return 'Users';
      case 'conference':
        return 'Building';
      default:
        return 'Video';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 elevation-1 hover:elevation-2 transition-all duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Icon name={getRoomTypeIcon(room?.type)} size={20} color="var(--color-primary)" />
          </div>
          <div>
            <h3 className="font-medium text-foreground text-sm">{room?.name}</h3>
            <p className="text-xs text-muted-foreground capitalize">{room?.type} Room</p>
          </div>
        </div>
        
        <Button
          variant="ghost"
          size="xs"
          onClick={() => onEditRoom(room?.id)}
          iconName="Settings"
          iconSize={14}
          className="p-1.5"
        />
      </div>
      <div className="space-y-2 mb-4">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Room ID:</span>
          <span className="font-mono text-foreground">{room?.roomId}</span>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Capacity:</span>
          <span className={`font-medium ${getCapacityColor(room?.currentParticipants, room?.maxCapacity)}`}>
            {room?.currentParticipants}/{room?.maxCapacity}
          </span>
        </div>
        
        {room?.isPasswordProtected && (
          <div className="flex items-center space-x-1 text-xs text-muted-foreground">
            <Icon name="Lock" size={12} />
            <span>Password protected</span>
          </div>
        )}
        
        {room?.isRecordingEnabled && (
          <div className="flex items-center space-x-1 text-xs text-muted-foreground">
            <Icon name="Video" size={12} />
            <span>Recording enabled</span>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {room?.status === 'active' && (
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
              <span className="text-xs text-success font-medium">Active</span>
            </div>
          )}
          {room?.status === 'scheduled' && (
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-warning rounded-full" />
              <span className="text-xs text-warning font-medium">Scheduled</span>
            </div>
          )}
          {room?.status === 'available' && (
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-muted-foreground rounded-full" />
              <span className="text-xs text-muted-foreground font-medium">Available</span>
            </div>
          )}
        </div>
        
        <Button
          variant={room?.status === 'active' ? "default" : "outline"}
          size="xs"
          onClick={() => onJoinRoom(room?.id)}
          iconName="Video"
          iconSize={14}
          disabled={room?.currentParticipants >= room?.maxCapacity}
        >
          {room?.status === 'active' ? 'Join' : 'Start'}
        </Button>
      </div>
    </div>
  );
};

export default MeetingRoomShortcut;