import React from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Image from '../../../components/AppImage';

const RecentMeetingItem = ({ meeting, onViewRecording, onViewDetails }) => {
  const formatDate = (dateTime) => {
    return new Date(dateTime)?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-success bg-success/10 border-success/20';
      case 'cancelled':
        return 'text-error bg-error/10 border-error/20';
      case 'no-show':
        return 'text-warning bg-warning/10 border-warning/20';
      default:
        return 'text-muted-foreground bg-muted border-border';
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 elevation-1 hover:elevation-2 transition-all duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="font-medium text-foreground text-sm">{meeting?.title}</h3>
            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(meeting?.status)}`}>
              {meeting?.status?.charAt(0)?.toUpperCase() + meeting?.status?.slice(1)}
            </span>
          </div>
          
          <div className="flex items-center space-x-4 text-xs text-muted-foreground mb-2">
            <div className="flex items-center space-x-1">
              <Icon name="Calendar" size={12} />
              <span>{formatDate(meeting?.dateTime)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Icon name="Clock" size={12} />
              <span>{formatDuration(meeting?.duration)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Icon name="Users" size={12} />
              <span>{meeting?.participantCount} participants</span>
            </div>
          </div>
        </div>
      </div>
      {/* Participant Avatars */}
      <div className="flex items-center space-x-2 mb-3">
        <div className="flex -space-x-2">
          {meeting?.participants?.slice(0, 4)?.map((participant, index) => (
            <div key={index} className="relative">
              <Image
                src={participant?.avatar}
                alt={participant?.name}
                className="w-6 h-6 rounded-full border-2 border-background object-cover"
              />
            </div>
          ))}
          {meeting?.participants?.length > 4 && (
            <div className="w-6 h-6 rounded-full bg-muted border-2 border-background flex items-center justify-center">
              <span className="text-xs font-medium text-muted-foreground">
                +{meeting?.participants?.length - 4}
              </span>
            </div>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {meeting?.participants?.map(p => p?.name)?.slice(0, 2)?.join(', ')}
          {meeting?.participants?.length > 2 && ` +${meeting?.participants?.length - 2} others`}
        </span>
      </div>
      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-1">
          {meeting?.hasRecording && (
            <div className="flex items-center space-x-1 text-xs text-success">
              <Icon name="Video" size={12} />
              <span>Recorded</span>
            </div>
          )}
          {meeting?.hasTranscript && (
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <Icon name="FileText" size={12} />
              <span>Transcript</span>
            </div>
          )}
          {meeting?.hasSharedFiles && (
            <div className="flex items-center space-x-1 text-xs text-muted-foreground">
              <Icon name="Paperclip" size={12} />
              <span>Files</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="xs"
            onClick={() => onViewDetails(meeting?.id)}
            iconName="Eye"
            iconSize={14}
          >
            Details
          </Button>
          {meeting?.hasRecording && (
            <Button
              variant="outline"
              size="xs"
              onClick={() => onViewRecording(meeting?.id)}
              iconName="Play"
              iconSize={14}
            >
              Play Recording
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RecentMeetingItem;