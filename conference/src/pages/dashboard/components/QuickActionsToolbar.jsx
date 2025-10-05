import React, { useState } from 'react';

import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const QuickActionsToolbar = ({ onJoinMeeting, onAccessRecordings, onViewAnalytics }) => {
  const [meetingId, setMeetingId] = useState('');
  const [showJoinForm, setShowJoinForm] = useState(false);

  const handleJoinMeeting = () => {
    if (meetingId?.trim()) {
      onJoinMeeting(meetingId?.trim());
      setMeetingId('');
      setShowJoinForm(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e?.key === 'Enter') {
      handleJoinMeeting();
    }
  };

  return (
    <div className="bg-card border border-border rounded-lg p-4 elevation-1">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground text-sm">Quick Actions</h3>
        <div className="flex items-center space-x-1">
          <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
          <span className="text-xs text-success font-medium">System Online</span>
        </div>
      </div>
      <div className="space-y-3">
        {/* Join Meeting by ID */}
        <div className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowJoinForm(!showJoinForm)}
            iconName="Hash"
            iconPosition="left"
            iconSize={16}
            fullWidth
            className="justify-start"
          >
            Join Meeting by ID
          </Button>
          
          {showJoinForm && (
            <div className="flex space-x-2 p-3 bg-muted/50 rounded-md">
              <Input
                type="text"
                placeholder="Enter Meeting ID"
                value={meetingId}
                onChange={(e) => setMeetingId(e?.target?.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button
                variant="default"
                size="sm"
                onClick={handleJoinMeeting}
                disabled={!meetingId?.trim()}
                iconName="ArrowRight"
                iconSize={14}
              >
                Join
              </Button>
            </div>
          )}
        </div>

        {/* Access Recordings */}
        <Button
          variant="outline"
          size="sm"
          onClick={onAccessRecordings}
          iconName="Video"
          iconPosition="left"
          iconSize={16}
          fullWidth
          className="justify-start"
        >
          Access Recordings Library
        </Button>

        {/* View Analytics */}
        <Button
          variant="outline"
          size="sm"
          onClick={onViewAnalytics}
          iconName="BarChart3"
          iconPosition="left"
          iconSize={16}
          fullWidth
          className="justify-start"
        >
          View Meeting Analytics
        </Button>

        {/* Additional Quick Actions */}
        <div className="border-t border-border pt-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="ghost"
              size="xs"
              iconName="Settings"
              iconPosition="left"
              iconSize={14}
              className="justify-start text-xs"
            >
              Settings
            </Button>
            <Button
              variant="ghost"
              size="xs"
              iconName="HelpCircle"
              iconPosition="left"
              iconSize={14}
              className="justify-start text-xs"
            >
              Help
            </Button>
            <Button
              variant="ghost"
              size="xs"
              iconName="Download"
              iconPosition="left"
              iconSize={14}
              className="justify-start text-xs"
            >
              Download App
            </Button>
            <Button
              variant="ghost"
              size="xs"
              iconName="Share"
              iconPosition="left"
              iconSize={14}
              className="justify-start text-xs"
            >
              Share Link
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickActionsToolbar;