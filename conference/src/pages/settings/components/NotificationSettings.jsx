import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import { Checkbox } from '../../../components/ui/Checkbox';
import Select from '../../../components/ui/Select';

const NotificationSettings = () => {
  const [emailNotifications, setEmailNotifications] = useState({
    meetingInvites: true,
    meetingReminders: true,
    meetingStarted: false,
    meetingRecordings: true,
    weeklyDigest: true,
    securityAlerts: true,
    productUpdates: false,
    marketingEmails: false
  });

  const [desktopNotifications, setDesktopNotifications] = useState({
    enabled: true,
    meetingStarting: true,
    participantJoined: false,
    chatMessages: true,
    screenShare: true,
    recordingStarted: true
  });

  const [mobileNotifications, setMobileNotifications] = useState({
    pushEnabled: true,
    meetingInvites: true,
    meetingReminders: true,
    chatMessages: true,
    missedCalls: true,
    voicemails: false
  });

  const [notificationTiming, setNotificationTiming] = useState({
    reminderTime: "15",
    quietHoursEnabled: true,
    quietStart: "22:00",
    quietEnd: "08:00",
    timezone: "America/New_York"
  });

  const reminderOptions = [
    { value: "5", label: "5 minutes before" },
    { value: "10", label: "10 minutes before" },
    { value: "15", label: "15 minutes before" },
    { value: "30", label: "30 minutes before" },
    { value: "60", label: "1 hour before" },
    { value: "120", label: "2 hours before" }
  ];

  const timezoneOptions = [
    { value: "America/New_York", label: "Eastern Time (ET)" },
    { value: "America/Chicago", label: "Central Time (CT)" },
    { value: "America/Denver", label: "Mountain Time (MT)" },
    { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
    { value: "Europe/London", label: "Greenwich Mean Time (GMT)" },
    { value: "Europe/Paris", label: "Central European Time (CET)" }
  ];

  const handleEmailNotificationChange = (key, value) => {
    setEmailNotifications(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleDesktopNotificationChange = (key, value) => {
    setDesktopNotifications(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleMobileNotificationChange = (key, value) => {
    setMobileNotifications(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleTimingChange = (key, value) => {
    setNotificationTiming(prev => ({
      ...prev,
      [key]: value
    }));
  };

  return (
    <div className="space-y-6">
      {/* Email Notifications */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Mail" size={20} className="mr-2" />
            Email Notifications
          </h3>
          <p className="text-sm text-muted-foreground">Choose which email notifications you'd like to receive</p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Checkbox
              label="Meeting Invitations"
              description="Get notified when you're invited to meetings"
              checked={emailNotifications?.meetingInvites}
              onChange={(e) => handleEmailNotificationChange('meetingInvites', e?.target?.checked)}
            />

            <Checkbox
              label="Meeting Reminders"
              description="Receive reminders before scheduled meetings"
              checked={emailNotifications?.meetingReminders}
              onChange={(e) => handleEmailNotificationChange('meetingReminders', e?.target?.checked)}
            />

            <Checkbox
              label="Meeting Started"
              description="Know when meetings you're invited to begin"
              checked={emailNotifications?.meetingStarted}
              onChange={(e) => handleEmailNotificationChange('meetingStarted', e?.target?.checked)}
            />

            <Checkbox
              label="Recording Available"
              description="Get notified when meeting recordings are ready"
              checked={emailNotifications?.meetingRecordings}
              onChange={(e) => handleEmailNotificationChange('meetingRecordings', e?.target?.checked)}
            />

            <Checkbox
              label="Weekly Digest"
              description="Summary of your meeting activity each week"
              checked={emailNotifications?.weeklyDigest}
              onChange={(e) => handleEmailNotificationChange('weeklyDigest', e?.target?.checked)}
            />

            <Checkbox
              label="Security Alerts"
              description="Important security and account notifications"
              checked={emailNotifications?.securityAlerts}
              onChange={(e) => handleEmailNotificationChange('securityAlerts', e?.target?.checked)}
            />

            <Checkbox
              label="Product Updates"
              description="Learn about new features and improvements"
              checked={emailNotifications?.productUpdates}
              onChange={(e) => handleEmailNotificationChange('productUpdates', e?.target?.checked)}
            />

            <Checkbox
              label="Marketing Emails"
              description="Tips, best practices, and promotional content"
              checked={emailNotifications?.marketingEmails}
              onChange={(e) => handleEmailNotificationChange('marketingEmails', e?.target?.checked)}
            />
          </div>
        </div>
      </div>
      {/* Desktop Notifications */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Monitor" size={20} className="mr-2" />
            Desktop Notifications
          </h3>
          <p className="text-sm text-muted-foreground">Configure browser and desktop notifications</p>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-muted rounded-lg">
            <Checkbox
              label="Enable Desktop Notifications"
              description="Allow the application to show desktop notifications"
              checked={desktopNotifications?.enabled}
              onChange={(e) => handleDesktopNotificationChange('enabled', e?.target?.checked)}
            />
          </div>

          {desktopNotifications?.enabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4">
              <Checkbox
                label="Meeting Starting Soon"
                description="Alert when your meeting is about to begin"
                checked={desktopNotifications?.meetingStarting}
                onChange={(e) => handleDesktopNotificationChange('meetingStarting', e?.target?.checked)}
              />

              <Checkbox
                label="Participant Joined"
                description="Notify when someone joins your meeting"
                checked={desktopNotifications?.participantJoined}
                onChange={(e) => handleDesktopNotificationChange('participantJoined', e?.target?.checked)}
              />

              <Checkbox
                label="Chat Messages"
                description="Show notifications for new chat messages"
                checked={desktopNotifications?.chatMessages}
                onChange={(e) => handleDesktopNotificationChange('chatMessages', e?.target?.checked)}
              />

              <Checkbox
                label="Screen Sharing"
                description="Alert when screen sharing starts or stops"
                checked={desktopNotifications?.screenShare}
                onChange={(e) => handleDesktopNotificationChange('screenShare', e?.target?.checked)}
              />

              <Checkbox
                label="Recording Started"
                description="Notify when meeting recording begins"
                checked={desktopNotifications?.recordingStarted}
                onChange={(e) => handleDesktopNotificationChange('recordingStarted', e?.target?.checked)}
              />
            </div>
          )}
        </div>
      </div>
      {/* Mobile Notifications */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Smartphone" size={20} className="mr-2" />
            Mobile Notifications
          </h3>
          <p className="text-sm text-muted-foreground">Manage push notifications on your mobile devices</p>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-muted rounded-lg">
            <Checkbox
              label="Enable Push Notifications"
              description="Allow push notifications on mobile devices"
              checked={mobileNotifications?.pushEnabled}
              onChange={(e) => handleMobileNotificationChange('pushEnabled', e?.target?.checked)}
            />
          </div>

          {mobileNotifications?.pushEnabled && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4">
              <Checkbox
                label="Meeting Invitations"
                description="Push notifications for meeting invites"
                checked={mobileNotifications?.meetingInvites}
                onChange={(e) => handleMobileNotificationChange('meetingInvites', e?.target?.checked)}
              />

              <Checkbox
                label="Meeting Reminders"
                description="Reminders before scheduled meetings"
                checked={mobileNotifications?.meetingReminders}
                onChange={(e) => handleMobileNotificationChange('meetingReminders', e?.target?.checked)}
              />

              <Checkbox
                label="Chat Messages"
                description="New messages in meeting chats"
                checked={mobileNotifications?.chatMessages}
                onChange={(e) => handleMobileNotificationChange('chatMessages', e?.target?.checked)}
              />

              <Checkbox
                label="Missed Calls"
                description="Notifications for missed meeting calls"
                checked={mobileNotifications?.missedCalls}
                onChange={(e) => handleMobileNotificationChange('missedCalls', e?.target?.checked)}
              />

              <Checkbox
                label="Voicemails"
                description="New voicemail notifications"
                checked={mobileNotifications?.voicemails}
                onChange={(e) => handleMobileNotificationChange('voicemails', e?.target?.checked)}
              />
            </div>
          )}
        </div>
      </div>
      {/* Notification Timing */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Clock" size={20} className="mr-2" />
            Notification Timing
          </h3>
          <p className="text-sm text-muted-foreground">Configure when and how often you receive notifications</p>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select
              label="Meeting Reminder Time"
              options={reminderOptions}
              value={notificationTiming?.reminderTime}
              onChange={(value) => handleTimingChange('reminderTime', value)}
              description="How early to remind you before meetings"
            />

            <Select
              label="Timezone"
              options={timezoneOptions}
              value={notificationTiming?.timezone}
              onChange={(value) => handleTimingChange('timezone', value)}
              description="Timezone for notification scheduling"
              searchable
            />
          </div>

          <div className="space-y-4">
            <Checkbox
              label="Enable Quiet Hours"
              description="Pause non-urgent notifications during specified hours"
              checked={notificationTiming?.quietHoursEnabled}
              onChange={(e) => handleTimingChange('quietHoursEnabled', e?.target?.checked)}
            />

            {notificationTiming?.quietHoursEnabled && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Quiet Hours Start
                  </label>
                  <input
                    type="time"
                    value={notificationTiming?.quietStart}
                    onChange={(e) => handleTimingChange('quietStart', e?.target?.value)}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Quiet Hours End
                  </label>
                  <input
                    type="time"
                    value={notificationTiming?.quietEnd}
                    onChange={(e) => handleTimingChange('quietEnd', e?.target?.value)}
                    className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;