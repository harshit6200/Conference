import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import { Checkbox } from '../../../components/ui/Checkbox';
import Select from '../../../components/ui/Select';
import Input from '../../../components/ui/Input';

const RecordingSettings = () => {
  const [recordingSettings, setRecordingSettings] = useState({
    autoSave: true,
    saveLocation: "",
    format: "mp4",
    quality: "high",
    includeAudio: true,
    includeVideo: true,
    maxFileSize: 500,
    notificationOnSave: true,
    autoRecord: false,
    recordScreen: true,
    recordCamera: true,
    recordMicrophone: true
  });

  const [availableSpace, setAvailableSpace] = useState(0);
  const [directoryHandle, setDirectoryHandle] = useState(null);

  useEffect(() => {
    // Load saved settings from localStorage
    const savedSettings = localStorage.getItem('recordingSettings');
    if (savedSettings) {
      setRecordingSettings(JSON.parse(savedSettings));
    }

    // Check available storage
    checkStorageAvailability();
  }, []);

  const checkStorageAvailability = async () => {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      try {
        const { usage, quota } = await navigator.storage.estimate();
        const available = Math.round((quota - usage) / (1024 * 1024));
        setAvailableSpace(available);
      } catch (error) {
        console.error('Error checking storage:', error);
      }
    }
  };

  const handleSaveLocation = async () => {
    try {
      if ('showDirectoryPicker' in window) {
        const handle = await window.showDirectoryPicker();
        const permissions = await handle.queryPermission();
        
        if (permissions !== 'granted') {
          const newPermission = await handle.requestPermission({ mode: 'readwrite' });
          if (newPermission !== 'granted') {
            throw new Error('Permission not granted');
          }
        }
        
        setDirectoryHandle(handle);
        setRecordingSettings(prev => ({
          ...prev,
          saveLocation: handle.name
        }));
        
        // Store directory handle for later use
        localStorage.setItem('recordingDirectory', JSON.stringify({
          name: handle.name
        }));
      } else {
        // Fallback for browsers without File System Access API
        alert('File System Access API not supported in your browser. Please update to a modern browser.');
      }
    } catch (error) {
      console.error('Error selecting directory:', error);
      alert('Failed to select directory. Please try again.');
    }
  };

  const handleSettingChange = (field, value) => {
    const newSettings = {
      ...recordingSettings,
      [field]: value
    };
    
    setRecordingSettings(newSettings);
    localStorage.setItem('recordingSettings', JSON.stringify(newSettings));
  };

  const testRecording = async () => {
    // Simulate a recording test
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      // Stop all tracks
      stream.getTracks().forEach(track => track.stop());
      
      alert('Recording test successful! Your camera and microphone are working properly.');
    } catch (error) {
      console.error('Error testing recording:', error);
      alert('Recording test failed. Please check your camera and microphone permissions.');
    }
  };

  const formatOptions = [
    { value: "mp4", label: "MP4 (Recommended)" },
    { value: "webm", label: "WebM" },
    { value: "mkv", label: "MKV" }
  ];

  const qualityOptions = [
    { value: "low", label: "Low (Smaller file size)" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High (Better quality)" }
  ];

  return (
    <div className="space-y-6">
      {/* Recording Settings */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Video" size={20} className="mr-2" />
            Recording Settings
          </h3>
          <p className="text-sm text-muted-foreground">
            Configure how recordings are saved and managed on your device
          </p>
        </div>

        <div className="space-y-6">
          <Checkbox
            label="Automatically Save Recordings"
            description="Save recordings to your device after meetings end"
            checked={recordingSettings.autoSave}
            onChange={(e) => handleSettingChange('autoSave', e.target.checked)}
          />

          <Checkbox
            label="Auto-Record Meetings"
            description="Start recording automatically when a meeting begins"
            checked={recordingSettings.autoRecord}
            onChange={(e) => handleSettingChange('autoRecord', e.target.checked)}
          />

          {recordingSettings.autoSave && (
            <>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Save Location
                </label>
                <div className="flex space-x-2">
                  <Input
                    type="text"
                    value={recordingSettings.saveLocation || "No folder selected"}
                    readOnly
                    className="flex-1"
                    placeholder="Select a folder to save recordings"
                  />
                  <Button
                    variant="outline"
                    onClick={handleSaveLocation}
                    iconName="FolderOpen"
                    iconSize={16}
                  >
                    Choose Folder
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Where recordings will be saved on your device
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="File Format"
                  options={formatOptions}
                  value={recordingSettings.format}
                  onChange={(value) => handleSettingChange('format', value)}
                />

                <Select
                  label="Quality"
                  options={qualityOptions}
                  value={recordingSettings.quality}
                  onChange={(value) => handleSettingChange('quality', value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Maximum File Size (MB)
                </label>
                <Input
                  type="number"
                  value={recordingSettings.maxFileSize}
                  onChange={(e) => handleSettingChange('maxFileSize', parseInt(e.target.value))}
                  min={100}
                  max={5000}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Larger files will be split into multiple parts
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Checkbox
                  label="Include Audio"
                  checked={recordingSettings.includeAudio}
                  onChange={(e) => handleSettingChange('includeAudio', e.target.checked)}
                />
                <Checkbox
                  label="Include Video"
                  checked={recordingSettings.includeVideo}
                  onChange={(e) => handleSettingChange('includeVideo', e.target.checked)}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Checkbox
                  label="Record Screen"
                  checked={recordingSettings.recordScreen}
                  onChange={(e) => handleSettingChange('recordScreen', e.target.checked)}
                />
                <Checkbox
                  label="Record Camera"
                  checked={recordingSettings.recordCamera}
                  onChange={(e) => handleSettingChange('recordCamera', e.target.checked)}
                />
                <Checkbox
                  label="Record Microphone"
                  checked={recordingSettings.recordMicrophone}
                  onChange={(e) => handleSettingChange('recordMicrophone', e.target.checked)}
                />
              </div>

              <Checkbox
                label="Notify When Saved"
                description="Send a notification when recording is successfully saved"
                checked={recordingSettings.notificationOnSave}
                onChange={(e) => handleSettingChange('notificationOnSave', e.target.checked)}
              />
            </>
          )}

          {/* Storage Information */}
          <div className="p-4 bg-muted rounded-lg">
            <h4 className="font-medium text-foreground mb-2 flex items-center">
              <Icon name="HardDrive" size={16} className="mr-2" />
              Storage Information
            </h4>
            {availableSpace > 0 ? (
              <p className="text-sm text-muted-foreground">
                Approximately {availableSpace} MB available for recordings
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Storage information not available
              </p>
            )}
          </div>

          {/* Test Button */}
          <div className="flex justify-end pt-4 border-t border-border">
            <Button
              variant="outline"
              onClick={testRecording}
              iconName="Video"
              iconPosition="left"
            >
              Test Recording
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Recordings */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="History" size={20} className="mr-2" />
            Recent Recordings
          </h3>
          <p className="text-sm text-muted-foreground">
            View and manage your recently saved recordings
          </p>
        </div>

        <div className="text-center py-8 text-muted-foreground">
          <Icon name="Folder" size={32} className="mx-auto mb-2 opacity-50" />
          <p>No recordings found</p>
          <p className="text-xs mt-1">
            Your recordings will appear here once you start saving them
          </p>
        </div>
      </div>
    </div>
  );
};

export default RecordingSettings;