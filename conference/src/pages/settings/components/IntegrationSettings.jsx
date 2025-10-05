import React, { useState } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { Checkbox } from '../../../components/ui/Checkbox';

const IntegrationSettings = () => {
  const [calendarIntegrations, setCalendarIntegrations] = useState([
    {
      id: 'google',
      name: 'Google Calendar',
      icon: 'Calendar',
      connected: true,
      email: 'john.doe@gmail.com',
      syncEnabled: true,
      autoJoin: true
    },
    {
      id: 'outlook',
      name: 'Microsoft Outlook',
      icon: 'Calendar',
      connected: false,
      email: '',
      syncEnabled: false,
      autoJoin: false
    },
    {
      id: 'apple',
      name: 'Apple Calendar',
      icon: 'Calendar',
      connected: false,
      email: '',
      syncEnabled: false,
      autoJoin: false
    }
  ]);

  const [thirdPartyApps, setThirdPartyApps] = useState([
    {
      id: 'slack',
      name: 'Slack',
      icon: 'MessageSquare',
      connected: true,
      workspace: 'Company Workspace',
      permissions: ['Send messages', 'Read channels', 'Create meetings']
    },
    {
      id: 'teams',
      name: 'Microsoft Teams',
      icon: 'Users',
      connected: false,
      workspace: '',
      permissions: []
    },
    {
      id: 'zoom',
      name: 'Zoom',
      icon: 'Video',
      connected: true,
      workspace: 'john.doe@company.com',
      permissions: ['Create meetings', 'Access recordings']
    },
    {
      id: 'dropbox',
      name: 'Dropbox',
      icon: 'Cloud',
      connected: false,
      workspace: '',
      permissions: []
    }
  ]);

  const [webhookSettings, setWebhookSettings] = useState({
    enabled: false,
    url: "",
    events: {
      meetingStarted: false,
      meetingEnded: false,
      participantJoined: false,
      participantLeft: false,
      recordingReady: false
    }
  });

  const [apiSettings, setApiSettings] = useState({
    enabled: false,
    apiKey: "conf_sk_1234567890abcdef",
    rateLimitEnabled: true,
    allowedOrigins: "https://myapp.com, https://staging.myapp.com"
  });

  const handleCalendarConnect = (integrationId) => {
    setCalendarIntegrations(prev =>
      prev?.map(integration =>
        integration?.id === integrationId
          ? { ...integration, connected: true, email: 'john.doe@example.com' }
          : integration
      )
    );
    console.log(`Connecting to ${integrationId} calendar...`);
  };

  const handleCalendarDisconnect = (integrationId) => {
    setCalendarIntegrations(prev =>
      prev?.map(integration =>
        integration?.id === integrationId
          ? { ...integration, connected: false, email: '', syncEnabled: false, autoJoin: false }
          : integration
      )
    );
    console.log(`Disconnecting from ${integrationId} calendar...`);
  };

  const handleCalendarSettingChange = (integrationId, setting, value) => {
    setCalendarIntegrations(prev =>
      prev?.map(integration =>
        integration?.id === integrationId
          ? { ...integration, [setting]: value }
          : integration
      )
    );
  };

  const handleAppConnect = (appId) => {
    setThirdPartyApps(prev =>
      prev?.map(app =>
        app?.id === appId
          ? { 
              ...app, 
              connected: true, 
              workspace: appId === 'teams' ? 'Company Team' : 'john.doe@company.com',
              permissions: ['Basic access', 'Create meetings']
            }
          : app
      )
    );
    console.log(`Connecting to ${appId}...`);
  };

  const handleAppDisconnect = (appId) => {
    setThirdPartyApps(prev =>
      prev?.map(app =>
        app?.id === appId
          ? { ...app, connected: false, workspace: '', permissions: [] }
          : app
      )
    );
    console.log(`Disconnecting from ${appId}...`);
  };

  const handleWebhookChange = (field, value) => {
    setWebhookSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleWebhookEventChange = (event, value) => {
    setWebhookSettings(prev => ({
      ...prev,
      events: {
        ...prev?.events,
        [event]: value
      }
    }));
  };

  const handleApiChange = (field, value) => {
    setApiSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateNewApiKey = () => {
    const newKey = `conf_sk_${Math.random()?.toString(36)?.substring(2, 15)}${Math.random()?.toString(36)?.substring(2, 15)}`;
    setApiSettings(prev => ({
      ...prev,
      apiKey: newKey
    }));
  };

  return (
    <div className="space-y-6">
      {/* Calendar Integrations */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Calendar" size={20} className="mr-2" />
            Calendar Integrations
          </h3>
          <p className="text-sm text-muted-foreground">Connect your calendars to sync meetings automatically</p>
        </div>

        <div className="space-y-4">
          {calendarIntegrations?.map((integration) => (
            <div key={integration?.id} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Icon name={integration?.icon} size={24} className="text-muted-foreground" />
                  <div>
                    <h4 className="font-medium text-foreground">{integration?.name}</h4>
                    {integration?.connected && (
                      <p className="text-sm text-muted-foreground">{integration?.email}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {integration?.connected ? (
                    <>
                      <span className="px-2 py-1 bg-success/10 text-success text-xs rounded-full">
                        Connected
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCalendarDisconnect(integration?.id)}
                      >
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleCalendarConnect(integration?.id)}
                      iconName="Plus"
                      iconPosition="left"
                      iconSize={16}
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </div>

              {integration?.connected && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-border">
                  <Checkbox
                    label="Sync meetings"
                    description="Automatically sync meeting events"
                    checked={integration?.syncEnabled}
                    onChange={(e) => handleCalendarSettingChange(integration?.id, 'syncEnabled', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Auto-join meetings"
                    description="Automatically join scheduled meetings"
                    checked={integration?.autoJoin}
                    onChange={(e) => handleCalendarSettingChange(integration?.id, 'autoJoin', e?.target?.checked)}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* Third-Party Apps */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Puzzle" size={20} className="mr-2" />
            Third-Party Applications
          </h3>
          <p className="text-sm text-muted-foreground">Manage connections to external applications and services</p>
        </div>

        <div className="space-y-4">
          {thirdPartyApps?.map((app) => (
            <div key={app?.id} className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <Icon name={app?.icon} size={24} className="text-muted-foreground" />
                  <div>
                    <h4 className="font-medium text-foreground">{app?.name}</h4>
                    {app?.connected && app?.workspace && (
                      <p className="text-sm text-muted-foreground">{app?.workspace}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {app?.connected ? (
                    <>
                      <span className="px-2 py-1 bg-success/10 text-success text-xs rounded-full">
                        Connected
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleAppDisconnect(app?.id)}
                      >
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleAppConnect(app?.id)}
                      iconName="Plus"
                      iconPosition="left"
                      iconSize={16}
                    >
                      Connect
                    </Button>
                  )}
                </div>
              </div>

              {app?.connected && app?.permissions?.length > 0 && (
                <div className="pt-4 border-t border-border">
                  <h5 className="text-sm font-medium text-foreground mb-2">Permissions:</h5>
                  <div className="flex flex-wrap gap-2">
                    {app?.permissions?.map((permission, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded-full"
                      >
                        {permission}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* Webhook Configuration */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Webhook" size={20} className="mr-2" />
            Webhook Configuration
          </h3>
          <p className="text-sm text-muted-foreground">Configure webhooks to receive real-time event notifications</p>
        </div>

        <div className="space-y-6">
          <Checkbox
            label="Enable Webhooks"
            description="Allow the application to send webhook notifications"
            checked={webhookSettings?.enabled}
            onChange={(e) => handleWebhookChange('enabled', e?.target?.checked)}
          />

          {webhookSettings?.enabled && (
            <div className="space-y-4">
              <Input
                label="Webhook URL"
                type="url"
                value={webhookSettings?.url}
                onChange={(e) => handleWebhookChange('url', e?.target?.value)}
                placeholder="https://your-app.com/webhooks/conference"
                description="The endpoint where webhook events will be sent"
              />

              <div>
                <h4 className="font-medium text-foreground mb-3">Event Types</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Checkbox
                    label="Meeting Started"
                    description="Triggered when a meeting begins"
                    checked={webhookSettings?.events?.meetingStarted}
                    onChange={(e) => handleWebhookEventChange('meetingStarted', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Meeting Ended"
                    description="Triggered when a meeting ends"
                    checked={webhookSettings?.events?.meetingEnded}
                    onChange={(e) => handleWebhookEventChange('meetingEnded', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Participant Joined"
                    description="Triggered when someone joins"
                    checked={webhookSettings?.events?.participantJoined}
                    onChange={(e) => handleWebhookEventChange('participantJoined', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Participant Left"
                    description="Triggered when someone leaves"
                    checked={webhookSettings?.events?.participantLeft}
                    onChange={(e) => handleWebhookEventChange('participantLeft', e?.target?.checked)}
                  />
                  <Checkbox
                    label="Recording Ready"
                    description="Triggered when recording is processed"
                    checked={webhookSettings?.events?.recordingReady}
                    onChange={(e) => handleWebhookEventChange('recordingReady', e?.target?.checked)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {/* API Access */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Code" size={20} className="mr-2" />
            API Access
          </h3>
          <p className="text-sm text-muted-foreground">Manage API keys and access permissions for developers</p>
        </div>

        <div className="space-y-6">
          <Checkbox
            label="Enable API Access"
            description="Allow programmatic access to your account via API"
            checked={apiSettings?.enabled}
            onChange={(e) => handleApiChange('enabled', e?.target?.checked)}
          />

          {apiSettings?.enabled && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  API Key
                </label>
                <div className="flex space-x-2">
                  <Input
                    type="text"
                    value={apiSettings?.apiKey}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={generateNewApiKey}
                    iconName="RefreshCw"
                    iconSize={16}
                  >
                    Regenerate
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Keep your API key secure and never share it publicly
                </p>
              </div>

              <Input
                label="Allowed Origins"
                type="text"
                value={apiSettings?.allowedOrigins}
                onChange={(e) => handleApiChange('allowedOrigins', e?.target?.value)}
                placeholder="https://myapp.com, https://staging.myapp.com"
                description="Comma-separated list of allowed origins for CORS"
              />

              <Checkbox
                label="Enable Rate Limiting"
                description="Limit API requests to prevent abuse"
                checked={apiSettings?.rateLimitEnabled}
                onChange={(e) => handleApiChange('rateLimitEnabled', e?.target?.checked)}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IntegrationSettings;