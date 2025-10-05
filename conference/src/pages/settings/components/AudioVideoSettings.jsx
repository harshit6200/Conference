import React, { useState, useRef, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';
import { saveRecordingToDevice, sendRecordingNotification } from '../../../utils/recordingUtils';


const AudioVideoSettings = () => {
  const [devices, setDevices] = useState({
    cameras: [],
    microphones: [],
    speakers: []
  });

  const [selectedDevices, setSelectedDevices] = useState({
    camera: "",
    microphone: "",
    speaker: ""
  });

  const [settings, setSettings] = useState({
    autoMute: true,
    cameraOnStart: false,
    hdVideo: true,
    noiseCancellation: true,
    echoCancellation: true,
    lowBandwidthMode: false
  });

  const [isTestingCamera, setIsTestingCamera] = useState(false);
  const [isTestingMicrophone, setIsTestingMicrophone] = useState(false);
  const [microphoneLevel, setMicrophoneLevel] = useState(0);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [recordedChunks, setRecordedChunks] = useState([]);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);

  // Request permissions and get devices
  const requestPermissions = async () => {
    try {
      setPermissionError(false);
      
      // Request camera and microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      });
      
      // Stop the stream immediately after getting permission
      stream.getTracks().forEach(track => track.stop());
      
      setPermissionGranted(true);
      await enumerateDevices();
      
    } catch (error) {
      console.error('Permission error:', error);
      setPermissionError(true);
      setPermissionGranted(false);
    }
  };

  // Get available devices
  const enumerateDevices = async () => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      
      const cameras = devices.filter(device => device.kind === 'videoinput');
      const microphones = devices.filter(device => device.kind === 'audioinput');
      const speakers = devices.filter(device => device.kind === 'audiooutput');
      
      setDevices({
        cameras: cameras.map(cam => ({ 
          value: cam.deviceId, 
          label: cam.label || `Camera ${cameras.indexOf(cam) + 1}` 
        })),
        microphones: microphones.map(mic => ({ 
          value: mic.deviceId, 
          label: mic.label || `Microphone ${microphones.indexOf(mic) + 1}` 
        })),
        speakers: speakers.map(spk => ({ 
          value: spk.deviceId, 
          label: spk.label || `Speaker ${speakers.indexOf(spk) + 1}` 
        }))
      });
      
      // Set default devices if available
      if (cameras.length > 0) {
        setSelectedDevices(prev => ({ ...prev, camera: cameras[0].deviceId }));
      }
      if (microphones.length > 0) {
        setSelectedDevices(prev => ({ ...prev, microphone: microphones[0].deviceId }));
      }
      if (speakers.length > 0) {
        setSelectedDevices(prev => ({ ...prev, speaker: speakers[0].deviceId }));
      }
    } catch (error) {
      console.error('Error enumerating devices:', error);
    }
  };

  // Check if we already have permissions on component mount
  useEffect(() => {
    const checkExistingPermissions = async () => {
      try {
        // Check if we can enumerate devices without requesting permission
        const devices = await navigator.mediaDevices.enumerateDevices();
        const hasCamera = devices.some(device => device.kind === 'videoinput' && device.deviceId !== '');
        const hasMicrophone = devices.some(device => device.kind === 'audioinput' && device.deviceId !== '');
        
        if (hasCamera || hasMicrophone) {
          setPermissionGranted(true);
          await enumerateDevices();
        }
      } catch (error) {
        console.error('Error checking existing permissions:', error);
      }
    };

    checkExistingPermissions();
  }, []);

  const handleDeviceChange = (deviceType, value) => {
    setSelectedDevices(prev => ({
      ...prev,
      [deviceType]: value
    }));
  };

  const handleSettingChange = (setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  const startCameraTest = async () => {
    try {
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      setIsTestingCamera(true);
      
      const constraints = {
        video: { 
          deviceId: selectedDevices.camera ? { exact: selectedDevices.camera } : undefined,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Unable to access the camera. Please check your permissions.');
      setIsTestingCamera(false);
    }
  };

  const stopCameraTest = () => {
    setIsTestingCamera(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const startMicrophoneTest = async () => {
    try {
      setIsTestingMicrophone(true);
      
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      const constraints = {
        audio: { 
          deviceId: selectedDevices.microphone ? { exact: selectedDevices.microphone } : undefined 
        },
        video: false
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      // Set up audio analysis
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      
      analyserRef.current.fftSize = 256;
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      const updateMicrophoneLevel = () => {
        if (!isTestingMicrophone) return;
        
        analyserRef.current.getByteFrequencyData(dataArray);
        
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        
        const average = sum / bufferLength;
        // Convert to percentage (0-100)
        const level = Math.min(100, Math.max(0, (average / 128) * 100));
        setMicrophoneLevel(level);
        
        requestAnimationFrame(updateMicrophoneLevel);
      };
      
      updateMicrophoneLevel();
      
      // Auto-stop after 10 seconds
      setTimeout(() => {
        if (isTestingMicrophone) {
          stopMicrophoneTest();
        }
      }, 10000);
      
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Unable to access the microphone. Please check your permissions.');
      setIsTestingMicrophone(false);
    }
  };

  const stopMicrophoneTest = () => {
    setIsTestingMicrophone(false);
    setMicrophoneLevel(0);
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const testSpeakers = () => {
    // Create a simple test tone
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 440; // A4 note
    gainNode.gain.value = 0.1; // Low volume to avoid startling users
    
    oscillator.start();
    
    // Stop after 500ms
    setTimeout(() => {
      oscillator.stop();
      audioContext.close();
    }, 500);
  };

  const startRecording = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: selectedDevices.camera ? { deviceId: { exact: selectedDevices.camera } } : true,
      audio: selectedDevices.microphone ? { deviceId: { exact: selectedDevices.microphone } } : true
    });
    
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunks.push(e.data);
      }
    };
    
    recorder.onstop = async () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const result = await saveRecordingToDevice(blob, 'Meeting Recording');
      sendRecordingNotification(result.filename, result.success);
      
      // Stop all tracks
      stream.getTracks().forEach(track => track.stop());
    };
    
    recorder.start();
    setMediaRecorder(recorder);
    setIsRecording(true);
    setRecordedChunks(chunks);
    
  } catch (error) {
    console.error('Error starting recording:', error);
    alert('Failed to start recording. Please check your permissions.');
  }
};

const stopRecording = () => {
  if (mediaRecorder) {
    mediaRecorder.stop();
    setIsRecording(false);
    setMediaRecorder(null);
  }
};

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return (
    <div className="bg-card rounded-lg border border-border p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-foreground">Audio & Video Settings</h3>
        <p className="text-sm text-muted-foreground">Configure your camera, microphone, and audio preferences</p>
      </div>
      
      {!permissionGranted && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="Info" className="h-5 w-5 text-blue-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Permissions needed</h3>
              <div className="mt-2 text-sm text-blue-700">
                <p>To configure your audio and video devices, we need access to your camera and microphone.</p>
                <div className="mt-4">
                  <Button
                    onClick={requestPermissions}
                    variant="default"
                    size="sm"
                    iconName="Camera"
                    iconPosition="left"
                  >
                    Grant Permissions
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {permissionError && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="AlertTriangle" className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Permission denied</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>Please allow camera and microphone access in your browser settings.</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Check your browser's permission settings</li>
                  <li>Ensure your camera and microphone are connected</li>
                  <li>Refresh the page and try again</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {permissionGranted && devices.cameras.length === 0 && devices.microphones.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <Icon name="AlertTriangle" className="h-5 w-5 text-yellow-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">No devices detected</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>No cameras or microphones were found. Please check:</p>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Your camera and microphone are properly connected</li>
                  <li>Device drivers are installed and up to date</li>
                  <li>Other applications aren't using your camera/microphone</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="space-y-8">
        {/* Camera Settings */}
        {devices.cameras.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-4 flex items-center">
              <Icon name="Camera" size={20} className="mr-2" />
              Camera
            </h4>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Select
                  label="Camera Device"
                  options={devices.cameras}
                  value={selectedDevices.camera}
                  onChange={(value) => handleDeviceChange('camera', value)}
                  description="Select your preferred camera"
                />
                
                <div className="flex space-x-2">
                  <Button
                    variant={isTestingCamera ? "destructive" : "outline"}
                    size="sm"
                    onClick={isTestingCamera ? stopCameraTest : startCameraTest}
                    iconName={isTestingCamera ? "Square" : "Play"}
                    iconPosition="left"
                    iconSize={16}
                  >
                    {isTestingCamera ? "Stop Test" : "Test Camera"}
                  </Button>
                </div>
              </div>

              <div className="bg-muted rounded-lg overflow-hidden relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-48 bg-secondary object-cover"
                />
                {!isTestingCamera && (
                  <div className="absolute inset-0 flex items-center justify-center flex-col bg-black bg-opacity-50 text-white">
                    <Icon name="CameraOff" size={32} className="mb-2" />
                    <p className="text-sm">Click "Test Camera" to preview</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Microphone Settings */}
        {devices.microphones.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-4 flex items-center">
              <Icon name="Mic" size={20} className="mr-2" />
              Microphone
            </h4>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Select
                  label="Microphone Device"
                  options={devices.microphones}
                  value={selectedDevices.microphone}
                  onChange={(value) => handleDeviceChange('microphone', value)}
                  description="Select your preferred microphone"
                />
                
                <Button
                  variant={isTestingMicrophone ? "destructive" : "outline"}
                  size="sm"
                  onClick={isTestingMicrophone ? stopMicrophoneTest : startMicrophoneTest}
                  iconName="Mic"
                  iconPosition="left"
                  iconSize={16}
                >
                  {isTestingMicrophone ? "Stop Test" : "Test Microphone"}
                </Button>
              </div>

              <div className="bg-muted rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <Icon 
                    name={isTestingMicrophone ? "Volume2" : "VolumeX"} 
                    size={20} 
                    className={isTestingMicrophone ? "text-primary" : "text-muted-foreground"} 
                  />
                  <div className="flex-1 bg-background rounded-full h-2 overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-100"
                      style={{ width: `${microphoneLevel}%` }}
                    />
                  </div>
                  <span className="text-sm text-muted-foreground w-12">
                    {Math.round(microphoneLevel)}%
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {isTestingMicrophone ? "Speak to test your microphone" : "Microphone level indicator"}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Speaker Settings */}
        {devices.speakers.length > 0 && (
          <div>
            <h4 className="font-medium text-foreground mb-4 flex items-center">
              <Icon name="Volume2" size={20} className="mr-2" />
              Speakers
            </h4>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <Select
                  label="Speaker Device"
                  options={devices.speakers}
                  value={selectedDevices.speaker}
                  onChange={(value) => handleDeviceChange('speaker', value)}
                  description="Select your preferred audio output"
                />
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={testSpeakers}
                  iconName="Volume2"
                  iconPosition="left"
                  iconSize={16}
                >
                  Test Speakers
                </Button>
              </div>
              
              <div className="bg-muted rounded-lg p-4 flex items-center justify-center">
                <div className="text-center">
                  <Icon name="Headphones" size={32} className="text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Click "Test Speakers" to play a test tone</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Audio/Video Quality Settings */}
        <div>
          <h4 className="font-medium text-foreground mb-4 flex items-center">
            <Icon name="Settings" size={20} className="mr-2" />
            Quality & Performance
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Checkbox
              label="HD Video Quality"
              description="Enable high-definition video (uses more bandwidth)"
              checked={settings.hdVideo}
              onChange={(e) => handleSettingChange('hdVideo', e.target.checked)}
            />
            
            <Checkbox
              label="Noise Cancellation"
              description="Reduce background noise during calls"
              checked={settings.noiseCancellation}
              onChange={(e) => handleSettingChange('noiseCancellation', e.target.checked)}
            />
            
            <Checkbox
              label="Echo Cancellation"
              description="Prevent audio feedback and echo"
              checked={settings.echoCancellation}
              onChange={(e) => handleSettingChange('echoCancellation', e.target.checked)}
            />
            
            <Checkbox
              label="Low Bandwidth Mode"
              description="Optimize for slower internet connections"
              checked={settings.lowBandwidthMode}
              onChange={(e) => handleSettingChange('lowBandwidthMode', e.target.checked)}
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-4 border-t border-border mt-6">
  <div>
    <h4 className="font-medium text-foreground">Recording</h4>
    <p className="text-sm text-muted-foreground">
      {isRecording ? 'Recording in progress...' : 'Start recording your meetings'}
    </p>
  </div>
  <Button
    variant={isRecording ? "destructive" : "default"}
    onClick={isRecording ? stopRecording : startRecording}
    iconName={isRecording ? "Square" : "Circle"}
    iconPosition="left"
  >
    {isRecording ? "Stop Recording" : "Start Recording"}
  </Button>
</div>

        {/* Meeting Defaults */}
        <div>
          <h4 className="font-medium text-foreground mb-4 flex items-center">
            <Icon name="Users" size={20} className="mr-2" />
            Meeting Defaults
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Checkbox
              label="Auto-mute when joining"
              description="Automatically mute microphone when joining meetings"
              checked={settings.autoMute}
              onChange={(e) => handleSettingChange('autoMute', e.target.checked)}
            />
            
            <Checkbox
              label="Turn on camera when starting"
              description="Automatically enable camera when starting meetings"
              checked={settings.cameraOnStart}
              onChange={(e) => handleSettingChange('cameraOnStart', e.target.checked)}
            />
          </div>
        </div>
        
        {/* Save Settings Button */}
        {permissionGranted && (
          <div className="flex justify-end pt-4 border-t border-border">
            <Button
              variant="default"
              onClick={() => {
                // Save settings to localStorage or backend
                localStorage.setItem('avSettings', JSON.stringify({
                  devices: selectedDevices,
                  preferences: settings
                }));
                alert('Settings saved successfully!');
              }}
              iconName="Save"
              iconPosition="left"
            >
              Save Settings
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AudioVideoSettings;