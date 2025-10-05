import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Icon from '../../components/AppIcon';
import { showSuccess, showError, showWarning } from '../../components/ui/Toast';

const SignIn = () => {
  const navigate = useNavigate();
  const { signIn, signInWithGoogle, resetPassword, authError, clearError, signInMock, getFailedAttempts } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [debugResult, setDebugResult] = useState(null);

  const validateForm = () => {
    const errors = {};
    
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!formData.password) {
      errors.password = 'Password is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const getClientInfo = () => {
    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      screen: `${screen.width}x${screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    };
  };

  const getLocationInfo = async () => {
    try {
      const response = await fetch('https://ipapi.co/json/');
      const data = await response.json();
      return {
        ip: data.ip,
        city: data.city,
        region: data.region,
        country: data.country_name,
        location: `${data.city || 'Unknown'}, ${data.region || 'Unknown'}, ${data.country_name || 'Unknown'}`
      };
    } catch (error) {
      return {
        ip: 'unknown',
        location: 'Unknown location'
      };
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    clearError();
    
    try {
      // Get client and location info before signing in
      const clientInfo = getClientInfo();
      const locationInfo = await getLocationInfo();
      
      const result = await signIn(formData.email, formData.password, {
        ...clientInfo,
        ...locationInfo
      });
      
      if (result.success) {
        setDebugResult(null);
        showSuccess('Login successful!', 'Welcome back to your conference dashboard.');
        navigate('/dashboard');
      } else {
        // Save debug result for dev inspection and show user-friendly messages
        console.debug('Sign-in result:', result);
        if (import.meta.env.DEV) {
          setDebugResult(result);
        }

        if (result.error?.includes('Invalid login credentials')) {
          showError('Invalid credentials', 'Please check your email and password.');
        } else if (result.error?.includes('Email not confirmed')) {
          showWarning('Email verification required', 'Please verify your email address before signing in.');
          navigate('/email-verification', { state: { email: formData.email } });
        } else {
          showError('Login failed', result.error || 'Please try again.');
        }
      }
    } catch (error) {
      console.log('Sign in error:', error);
      showError('Unexpected error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    clearError();
    
    try {
      const clientInfo = getClientInfo();
      const locationInfo = await getLocationInfo();
      
      const result = await signInWithGoogle({
        ...clientInfo,
        ...locationInfo
      });
      
      if (result.success) {
        showSuccess('Google login successful!', 'Welcome to your conference dashboard.');
        navigate('/dashboard');
      } else {
        showError('Google login failed', result.error || 'Please try again.');
      }
    } catch (error) {
      console.log('Google sign in error:', error);
      showError('Google sign-in failed', 'Unable to authenticate with Google. Please try again.');
    } finally {
      setGoogleLoading(false);
    }
  };

  // const handleDemoLogin = async (role = 'participant') => {
  //   setLoading(true);
  //   clearError();
    
  //   try {
  //     const clientInfo = getClientInfo();
  //     const locationInfo = await getLocationInfo();
      
      // Demo accounts (you can create these in your Supabase)
  //     const demoAccounts = {
  //       participant: { email: 'demo@conference.com', password: 'Demo123!' },
  //       host: { email: 'host@conference.com', password: 'Host123!' },
  //       admin: { email: 'admin@conference.com', password: 'Admin123!' }
  //     };
      
  //     const demoAccount = demoAccounts[role];
      
  //     const result = await signIn(demoAccount.email, demoAccount.password, {
  //       ...clientInfo,
  //       ...locationInfo,
  //       isDemo: true
  //     });
      
  //     if (result.success) {
  //       alert(`Demo login successful! Welcome as ${role}.`);
  //       navigate('/dashboard');
  //     } else {
  //       alert('Demo login failed. Please contact support.');
  //     }
  //   } catch (error) {
  //     console.log('Demo login error:', error);
  //     alert('Demo login failed. Please try again.');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  useEffect(() => {
    try {
      const attempts = getFailedAttempts ? getFailedAttempts() : [];
      if (attempts && attempts.length > 0) {
        setDebugResult(attempts[0]);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const handleForgotPassword = async () => {
    if (!formData.email) {
      showWarning('Email required', 'Please enter your email address first.');
      return;
    }
    
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      showError('Invalid email', 'Please enter a valid email address.');
      return;
    }
    
    try {
      const { success, error } = await resetPassword(formData.email);
      if (success) {
        showSuccess('Reset email sent', `Password reset instructions sent to ${formData.email}`);
      } else {
        showError('Reset failed', error || 'Failed to send reset instructions.');
      }
    } catch (error) {
      showError('Reset failed', 'Failed to process password reset. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <div className="w-20 h-20 rounded-md flex items-center justify-center">
                  <img src="/favicon.png" alt="Logo" className="w-15 h-15" />
               </div>
              </div>
            <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
            <p className="text-gray-600 mt-2">
              Sign in to your Conference account
            </p>
          </div>

          {/* Error Display */}
          {authError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{authError}</p>
            </div>
          )}

          {/* Google Sign In Button */}
          <Button
            type="button"
            onClick={handleGoogleSignIn}
            loading={googleLoading}
            variant="outline"
            className="w-full mb-4 py-3 border-gray-300 hover:border-gray-400 transition-all"
            iconName="Chrome"
            iconPosition="left"
          >
            Continue with Google
          </Button>

          {/* Demo Login Buttons (visible when mock auth is enabled) */}
          {(import.meta.env.DEV || import.meta.env.VITE_USE_MOCK_AUTH === 'true' || import.meta.env.VITE_USE_MOCK_AUTH === true) && (
            <div className="grid grid-cols-2 gap-2 mb-6">
              <Button
                type="button"
                onClick={async () => {
                  setLoading(true); clearError();
                  try {
                    const res = await signInMock({ email: 'demo@conference.com', full_name: 'Demo User' });
                    if (res?.success) { showSuccess('Demo login', 'Signed in as demo user'); navigate('/dashboard'); }
                    else { showError('Demo login failed', res?.error || 'Unable to sign in as demo user'); }
                  } catch (err) { showError('Demo login failed', err?.message || ''); }
                  setLoading(false);
                }}
                variant="outline"
                size="sm"
                className="text-sm"
              >
                Use Demo Account
              </Button>

              <Button
                type="button"
                onClick={() => { navigator.clipboard?.writeText('demo@conference.com'); showSuccess('Copied', 'Demo email copied to clipboard'); }}
                variant="ghost"
                size="sm"
                className="text-sm"
              >
                Copy Demo Email
              </Button>
            </div>
          )}

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Or sign in with email</span>
            </div>
          </div>

          {/* Sign In Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) => handleChange('email', e.target.value)}
                error={formErrors.email}
                disabled={loading}
                className="w-full"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => handleChange('password', e.target.value)}
                  error={formErrors.password}
                  disabled={loading}
                  className="w-full pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  disabled={loading}
                >
                  <Icon name={showPassword ? 'EyeOff' : 'Eye'} size={18} />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 focus:ring-2"
                  disabled={loading}
                />
                <span className="ml-2 text-sm text-gray-600">Remember me</span>
              </label>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm text-blue-600 hover:text-blue-800 transition-colors font-medium"
                disabled={loading}
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              loading={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
              iconName="LogIn"
              iconPosition="left"
            >
              Sign In
            </Button>
          </form>

          {/* Sign Up Link */}
          <div className="text-center mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
              >
                Sign up for free
              </Link>
            </p>
          </div>
          {/* Failed sign-in output (visible for debugging) */}
          {debugResult && (
            <div className="mt-4 p-3 bg-gray-50 border rounded text-sm text-gray-700">
              <strong>Last failed sign-in (summary):</strong>
              <div className="text-xs text-gray-600 mt-2">When: {debugResult.timestamp || 'n/a'}</div>
              <div className="text-xs text-gray-600">Email (masked): {debugResult.email || 'n/a'}</div>
              <div className="text-xs text-gray-600">Status: {debugResult.status || 'n/a'}</div>
              <div className="text-xs text-gray-600 mt-2">Message: {debugResult.message || 'n/a'}</div>
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-blue-600">Show full body</summary>
                <pre style={{ maxHeight: 260, overflow: 'auto', marginTop: 8 }}>{JSON.stringify(debugResult.body || debugResult, null, 2)}</pre>
              </details>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignIn;