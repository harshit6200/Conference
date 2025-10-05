import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import { supabase } from "../../../lib/supabase";
import { useNavigate } from 'react-router-dom';

const SecuritySettings = () => {
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showQRCode, setShowQRCode] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [trustedDevices, setTrustedDevices] = useState([]);
  const [loginHistory, setLoginHistory] = useState([]);
  const [user, setUser] = useState(null);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [twoFactorSecret, setTwoFactorSecret] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUserData();
    fetchTrustedDevices();
    fetchLoginHistory();
  }, []);

  const showAlert = (message, type = 'success') => {
    alert(message);
  };

  const fetchUserData = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      setUser(authUser);
      
      const { data: userProfile } = await supabase
        .from('user_profiles')
        .select('two_factor_enabled, two_factor_secret')
        .eq('id', authUser.id)
        .single();
      
      setTwoFactorEnabled(userProfile?.two_factor_enabled || false);
      setTwoFactorSecret(userProfile?.two_factor_secret || "");
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const getLocationFromIP = async (ip) => {
    try {
      // For development, use mock location
      if (ip === '127.0.0.1' || ip === '::1') {
        return 'Localhost, Development';
      }
      
      const response = await fetch(`https://ipapi.co/${ip}/json/`);
      const data = await response.json();
      return `${data.city || 'Unknown'}, ${data.region || 'Unknown'}, ${data.country_name || 'Unknown'}`;
    } catch (error) {
      return 'Unknown location';
    }
  };

  const fetchTrustedDevices = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) return;

      // Get current device info
      let currentLocation = 'Unknown location';
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json');
        const ipData = await ipResponse.json();
        currentLocation = await getLocationFromIP(ipData.ip);
      } catch (error) {
        console.log('Could not fetch IP location:', error);
      }

      const currentDevice = {
        id: 'current',
        name: navigator.platform || 'Current Device',
        browser: navigator.userAgent.match(/(Chrome|Firefox|Safari|Edge)\//)?.[0]?.replace('/', '') || 'Browser',
        location: currentLocation,
        lastActive: 'Now',
        current: true
      };

      // Get trusted devices from database
      const { data: devices, error } = await supabase
        .from('trusted_devices')
        .select('*')
        .eq('user_id', authUser.id)
        .order('last_used', { ascending: false });

      if (error) {
        console.log('No trusted devices found or table doesnt exist:', error);
        // Set only current device if no others exist
        setTrustedDevices([currentDevice]);
        return;
      }

      const formattedDevices = devices?.map(device => ({
        id: device.id,
        name: device.device_name,
        browser: device.browser,
        location: device.location,
        lastActive: formatTimeAgo(device.last_used),
        current: false
      })) || [];

      setTrustedDevices([currentDevice, ...formattedDevices]);
    } catch (error) {
      console.error('Error fetching trusted devices:', error);
      setTrustedDevices([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchLoginHistory = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) return;

      const { data: history, error } = await supabase
        .from('login_history')
        .select('*')
        .eq('user_id', authUser.id)
        .order('timestamp', { ascending: false })
        .limit(10);

      if (error) {
        console.log('No login history found or table doesnt exist:', error);
        // Create mock history for demonstration
        const mockHistory = [
          {
            id: '1',
            device: `${navigator.platform} - ${navigator.userAgent.match(/(Chrome|Firefox|Safari|Edge)\//)?.[0]?.replace('/', '') || 'Browser'}`,
            location: 'Current Location',
            timestamp: new Date().toLocaleString(),
            success: true,
            action: 'login'
          }
        ];
        setLoginHistory(mockHistory);
        return;
      }

      const formattedHistory = history?.map(login => ({
        id: login.id,
        device: login.device_info,
        location: login.location,
        timestamp: formatDateTime(login.timestamp),
        success: login.success,
        action: login.action
      })) || [];

      setLoginHistory(formattedHistory);
    } catch (error) {
      console.error('Error fetching login history:', error);
      setLoginHistory([]);
    }
  };

  const formatTimeAgo = (dateString) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins} minutes ago`;
      if (diffHours < 24) return `${diffHours} hours ago`;
      return `${diffDays} days ago`;
    } catch {
      return 'Unknown time';
    }
  };

  const formatDateTime = (dateString) => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return 'Unknown date';
    }
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }));
    
    if (passwordErrors[field]) {
      setPasswordErrors(prev => ({
        ...prev,
        [field]: ""
      }));
    }
  };

  const validatePassword = () => {
    const errors = {};
    
    if (!passwordData.currentPassword) {
      errors.currentPassword = "Current password is required";
    }
    
    if (!passwordData.newPassword) {
      errors.newPassword = "New password is required";
    } else if (passwordData.newPassword.length < 8) {
      errors.newPassword = "Password must be at least 8 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(passwordData.newPassword)) {
      errors.newPassword = "Password must contain uppercase, lowercase, and numbers";
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      errors.confirmPassword = "Passwords do not match";
    }
    
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePasswordSubmit = async () => {
    const errors = validatePassword();
    setPasswordErrors(errors);
    
    if (Object.keys(errors).length === 0) {
      setIsChangingPassword(true);
      
      try {
        const { error } = await supabase.auth.updateUser({
          password: passwordData.newPassword
        });

        if (error) throw error;

        showAlert('Password changed successfully!');
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        });

      } catch (error) {
        console.error('Error changing password:', error);
        showAlert('Failed to change password. Please try again.', 'error');
      } finally {
        setIsChangingPassword(false);
      }
    }
  };

  // ... rest of the functions remain the same

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-3 text-foreground">Loading security settings...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Password Change Section */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Lock" size={20} className="mr-2" />
            Change Password
          </h3>
          <p className="text-sm text-muted-foreground">Update your account password for better security</p>
        </div>

        <div className="space-y-4 max-w-md">
          <Input
            label="Current Password"
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
            error={passwordErrors.currentPassword}
            placeholder="Enter current password"
          />

          <Input
            label="New Password"
            type="password"
            value={passwordData.newPassword}
            onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
            error={passwordErrors.newPassword}
            placeholder="Enter new password"
            description="Must be at least 8 characters with uppercase, lowercase, and numbers"
          />

          <Input
            label="Confirm New Password"
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
            error={passwordErrors.confirmPassword}
            placeholder="Confirm new password"
          />

          <Button
            variant="default"
            onClick={handlePasswordSubmit}
            loading={isChangingPassword}
            iconName="Save"
            iconPosition="left"
            iconSize={16}
          >
            Change Password
          </Button>
        </div>
      </div>

      {/* Two-Factor Authentication Section */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Shield" size={20} className="mr-2" />
            Two-Factor Authentication
          </h3>
          <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
        </div>

        {!twoFactorEnabled ? (
          <div className="space-y-4">
            {!showQRCode ? (
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <h4 className="font-medium text-foreground">Enable 2FA</h4>
                  <p className="text-sm text-muted-foreground">Secure your account with authenticator app</p>
                </div>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleEnable2FA}
                  iconName="Plus"
                  iconPosition="left"
                  iconSize={16}
                >
                  Enable
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-48 h-48 bg-white rounded-lg mx-auto mb-4 flex items-center justify-center border">
                    <div className="text-center">
                      <Icon name="QrCode" size={48} className="mx-auto mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">QR Code Placeholder</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Scan this QR code with your authenticator app
                  </p>
                </div>

                <div className="max-w-xs mx-auto">
                  <Input
                    label="Verification Code"
                    type="text"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                  />
                </div>

                <div className="flex justify-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowQRCode(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handleVerify2FA}
                    disabled={verificationCode.length !== 6}
                    iconName="Check"
                    iconPosition="left"
                    iconSize={16}
                  >
                    Verify & Enable
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between p-4 bg-success/10 border border-success/20 rounded-lg">
            <div className="flex items-center space-x-3">
              <Icon name="CheckCircle" size={20} className="text-success" />
              <div>
                <h4 className="font-medium text-foreground">2FA Enabled</h4>
                <p className="text-sm text-muted-foreground">Your account is protected with 2FA</p>
              </div>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDisable2FA}
              iconName="X"
              iconPosition="left"
              iconSize={16}
            >
              Disable
            </Button>
          </div>
        )}
      </div>

      {/* Trusted Devices Section */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="Smartphone" size={20} className="mr-2" />
            Trusted Devices
          </h3>
          <p className="text-sm text-muted-foreground">Manage devices that can access your account</p>
        </div>

        {trustedDevices.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Icon name="Monitor" size={32} className="mx-auto mb-2 opacity-50" />
            <p>No trusted devices found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {trustedDevices.map((device) => (
              <div key={device.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div className="flex items-center space-x-3">
                  <Icon 
                    name={device.current ? "Monitor" : "Smartphone"} 
                    size={20} 
                    className="text-muted-foreground" 
                  />
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium text-foreground">{device.name}</h4>
                      {device.current && (
                        <span className="px-2 py-1 bg-primary text-primary-foreground text-xs rounded-full">
                          Current
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {device.browser} • {device.location} • {device.lastActive}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveDevice(device.id)}
                  iconName="X"
                  iconSize={16}
                  className="text-destructive hover:text-destructive"
                >
                  {device.current ? 'Sign Out' : 'Remove'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Login History Section */}
      <div className="bg-card rounded-lg border border-border p-6">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-foreground flex items-center">
            <Icon name="History" size={20} className="mr-2" />
            Login History
          </h3>
          <p className="text-sm text-muted-foreground">Recent login attempts to your account</p>
        </div>

        {loginHistory.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Icon name="Clock" size={32} className="mx-auto mb-2 opacity-50" />
            <p>No login history available</p>
          </div>
        ) : (
          <div className="space-y-3">
            {loginHistory.map((login) => (
              <div key={login.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div className="flex items-center space-x-3">
                  <Icon 
                    name={login.success ? "CheckCircle" : "XCircle"} 
                    size={20} 
                    className={login.success ? "text-success" : "text-destructive"} 
                  />
                  <div>
                    <h4 className="font-medium text-foreground">{login.device}</h4>
                    <p className="text-sm text-muted-foreground">
                      {login.location} • {login.timestamp}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  login.success 
                    ? 'bg-success/10 text-success' 
                    : 'bg-destructive/10 text-destructive'
                }`}>
                  {login.success ? 'Success' : 'Failed'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SecuritySettings;