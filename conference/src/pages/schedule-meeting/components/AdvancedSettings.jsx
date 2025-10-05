import React from 'react';
import { Checkbox } from '../../../components/ui/Checkbox';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/AppIcon';

const AdvancedSettings = ({ formData, onChange }) => {
  const handleCheckboxChange = (field) => (e) => {
    onChange(field, e?.target?.checked);
  };

  const handleInputChange = (field) => (e) => {
    onChange(field, e?.target?.value);
  };

  const handleSelectChange = (field) => (value) => {
    onChange(field, value);
  };

  const recordingOptions = [
    { value: 'none', label: 'No recording' },
    { value: 'auto', label: 'Auto-record to cloud' },
    { value: 'manual', label: 'Manual recording only' },
    { value: 'local', label: 'Local recording allowed' },
  ];

  const dialInRegions = [
    { value: 'us', label: 'United States (+1)' },
    { value: 'uk', label: 'United Kingdom (+44)' },
    { value: 'ca', label: 'Canada (+1)' },
    { value: 'au', label: 'Australia (+61)' },
    { value: 'de', label: 'Germany (+49)' },
    { value: 'fr', label: 'France (+33)' },
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6 elevation-1">
      <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
        <Icon name="Settings" size={20} className="mr-2" />
        Advanced Settings
      </h3>
      <div className="space-y-6">
        {/* Security Settings */}
        <div>
          <h4 className="text-md font-medium text-foreground mb-3">Security</h4>
          <div className="space-y-3">
            <Checkbox
              label="Enable waiting room"
              description="Participants will wait for host approval before joining"
              checked={formData?.waitingRoom}
              onChange={handleCheckboxChange('waitingRoom')}
            />
            
            <Checkbox
              label="Require meeting password"
              description="Participants must enter a password to join"
              checked={formData?.requirePassword}
              onChange={handleCheckboxChange('requirePassword')}
            />

            {formData?.requirePassword && (
              <div className="ml-6">
                <Input
                  label="Meeting Password"
                  type="password"
                  placeholder="Enter meeting password"
                  value={formData?.password}
                  onChange={handleInputChange('password')}
                  description="Password must be at least 6 characters"
                />
              </div>
            )}
          </div>
        </div>

        {/* Recording Settings */}
        <div>
          <h4 className="text-md font-medium text-foreground mb-3">Recording</h4>
          <Select
            label="Recording Options"
            options={recordingOptions}
            value={formData?.recordingOption}
            onChange={handleSelectChange('recordingOption')}
            description="Choose how meeting recordings will be handled"
          />
        </div>

        {/* Audio Settings */}
        <div>
          <h4 className="text-md font-medium text-foreground mb-3">Audio Options</h4>
          <div className="space-y-3">
            <Checkbox
              label="Mute participants on entry"
              description="All participants will be muted when they join"
              checked={formData?.muteOnEntry}
              onChange={handleCheckboxChange('muteOnEntry')}
            />

            <Checkbox
              label="Enable dial-in numbers"
              description="Provide phone numbers for audio-only participation"
              checked={formData?.enableDialIn}
              onChange={handleCheckboxChange('enableDialIn')}
            />

            {formData?.enableDialIn && (
              <div className="ml-6">
                <Select
                  label="Dial-in Region"
                  options={dialInRegions}
                  value={formData?.dialInRegion}
                  onChange={handleSelectChange('dialInRegion')}
                  multiple
                  description="Select regions for dial-in numbers"
                />
              </div>
            )}
          </div>
        </div>

        {/* Participant Controls */}
        <div>
          <h4 className="text-md font-medium text-foreground mb-3">Participant Controls</h4>
          <div className="space-y-3">
            <Checkbox
              label="Allow screen sharing"
              description="Participants can share their screens"
              checked={formData?.allowScreenShare}
              onChange={handleCheckboxChange('allowScreenShare')}
            />

            <Checkbox
              label="Enable chat"
              description="Participants can send messages during the meeting"
              checked={formData?.enableChat}
              onChange={handleCheckboxChange('enableChat')}
            />

            <Checkbox
              label="Allow virtual backgrounds"
              description="Participants can use virtual backgrounds"
              checked={formData?.allowVirtualBg}
              onChange={handleCheckboxChange('allowVirtualBg')}
            />

            <Checkbox
              label="Enable breakout rooms"
              description="Host can create smaller discussion groups"
              checked={formData?.enableBreakoutRooms}
              onChange={handleCheckboxChange('enableBreakoutRooms')}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedSettings;