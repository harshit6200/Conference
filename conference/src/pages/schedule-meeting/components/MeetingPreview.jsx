import React, { useState } from 'react';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';

const MeetingPreview = ({ formData }) => {
  const [copied, setCopied] = useState(false);

  const generateMeetingId = () => {
    return Math.random()?.toString(36)?.substring(2, 12)?.toUpperCase();
  };

  const generateMeetingUrl = () => {
    const meetingId = generateMeetingId();
    return `https://conference.app/join/${meetingId}`;
  };

  const meetingUrl = generateMeetingUrl();
  const meetingId = meetingUrl?.split('/')?.pop();

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard?.writeText(meetingUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy URL:', err);
    }
  };

  const formatDateTime = () => {
    if (!formData?.date || !formData?.startTime) return 'Not set';
    
    const date = new Date(`${formData.date}T${formData.startTime}`);
    return date?.toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getDurationText = () => {
    if (formData?.duration === 'custom') {
      return `${formData?.customDuration} minutes`;
    }
    const duration = parseInt(formData?.duration);
    if (duration >= 60) {
      const hours = Math.floor(duration / 60);
      const minutes = duration % 60;
      return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    }
    return `${duration} minutes`;
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 elevation-1">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
        <Icon name="Eye" size={20} className="mr-2" />
        Meeting Preview
      </h3>
      <div className="space-y-4">
        {/* Meeting Details */}
        <div className="p-4 bg-muted rounded-md">
          <h4 className="font-medium text-foreground mb-2">
            {formData?.title || 'Untitled Meeting'}
          </h4>
          {formData?.description && (
            <p className="text-sm text-muted-foreground mb-3">{formData?.description}</p>
          )}
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center">
              <Icon name="Calendar" size={16} className="mr-2 text-muted-foreground" />
              <span>{formatDateTime()}</span>
            </div>
            <div className="flex items-center">
              <Icon name="Clock" size={16} className="mr-2 text-muted-foreground" />
              <span>{getDurationText()}</span>
            </div>
            <div className="flex items-center">
              <Icon name="Globe" size={16} className="mr-2 text-muted-foreground" />
              <span>{formData?.timezone || 'UTC+0'}</span>
            </div>
            <div className="flex items-center">
              <Icon name="Users" size={16} className="mr-2 text-muted-foreground" />
              <span>{formData?.participants?.length} participants</span>
            </div>
          </div>
        </div>

        {/* Meeting Link */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Meeting Link
          </label>
          <div className="flex items-center space-x-2">
            <div className="flex-1 px-3 py-2 bg-muted border border-border rounded-md text-sm font-mono">
              {meetingUrl}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyUrl}
              iconName={copied ? "Check" : "Copy"}
              iconSize={16}
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
          </div>
        </div>

        {/* Meeting ID */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Meeting ID
          </label>
          <div className="px-3 py-2 bg-muted border border-border rounded-md text-sm font-mono">
            {meetingId}
          </div>
        </div>

        {/* Security Features */}
        {(formData?.requirePassword || formData?.waitingRoom) && (
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Security Features
            </label>
            <div className="space-y-2">
              {formData?.waitingRoom && (
                <div className="flex items-center text-sm">
                  <Icon name="Shield" size={16} className="mr-2 text-success" />
                  <span>Waiting room enabled</span>
                </div>
              )}
              {formData?.requirePassword && (
                <div className="flex items-center text-sm">
                  <Icon name="Lock" size={16} className="mr-2 text-success" />
                  <span>Password protected</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dial-in Information */}
        {formData?.enableDialIn && (
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Dial-in Numbers
            </label>
            <div className="p-3 bg-muted rounded-md text-sm">
              <p className="font-medium mb-1">United States: +1 (555) 123-4567</p>
              <p className="text-muted-foreground">Meeting ID: {meetingId}</p>
            </div>
          </div>
        )}

        {/* Invitation Preview */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Invitation Preview
          </label>
          <div className="p-4 bg-muted rounded-md text-sm border-l-4 border-primary">
            <p className="font-medium mb-2">You're invited to join a meeting</p>
            <p className="mb-2">{formData?.title || 'Untitled Meeting'}</p>
            <p className="mb-2">📅 {formatDateTime()}</p>
            <p className="mb-2">⏱️ Duration: {getDurationText()}</p>
            <p className="mb-2">🔗 Join: {meetingUrl}</p>
            {formData?.requirePassword && (
              <p className="mb-2">🔒 Password: {formData?.password}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeetingPreview;