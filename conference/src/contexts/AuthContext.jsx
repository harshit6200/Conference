import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import config from '../config/environment';

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  // Memoized function to fetch user profile
  const fetchUserProfile = useCallback(async (userId) => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', userId)
        .single();
      
      if (error) {
        if (error.code !== 'PGRST116') { // Ignore "not found" errors
          console.error('Error fetching user profile:', error);
        }
        return null;
      }
      
      return data;
    } catch (error) {
      console.error('Error in fetchUserProfile:', error);
      return null;
    }
  }, []);

  // Memoized function to ensure user profile exists
  const ensureUserProfileExists = useCallback(async (userData) => {
    try {
      // Check if profile already exists
      const { data: existingProfile, error: fetchError } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('id', userData.id)
        .single();

      if (fetchError && fetchError.code === 'PGRST116') {
        // Profile doesn't exist, but don't create it automatically
        // The trigger in the database should handle this
        console.log('User profile will be created by database trigger');
        return null;
      }
      
      return existingProfile;
    } catch (error) {
      console.error('Error ensuring user profile exists:', error);
      return null;
    }
  }, []);

  // Handle auth state changes
  useEffect(() => {
    let isMounted = true;
    let authSubscription;

    const initializeAuth = async () => {
      try {
        // Get initial session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (!isMounted) return;

        if (sessionError) {
          console.warn('Session error:', sessionError);
          // Don't block app loading for session errors
        }

        if (session?.user) {
          setUser(session.user);
          // Try to fetch profile, but don't fail if it doesn't exist yet
          try {
            const profile = await fetchUserProfile(session.user.id);
            if (isMounted && profile) {
              setUserProfile(profile);
            }
          } catch (profileError) {
            console.log('Profile not found yet, will be created by trigger');
          }
        }
        
        setLoading(false);
      } catch (error) {
        if (isMounted) {
          console.warn('Auth initialization error:', error);
          setLoading(false);
        }
      }
    };

    // Set up auth state change listener
    const setupAuthListener = () => {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          if (!isMounted) return;

          if (session?.user) {
            setUser(session.user);
            const profile = await fetchUserProfile(session.user.id);
            if (profile) {
              setUserProfile(profile);
            }

            // Create user profile if it doesn't exist (for OAuth users)
            if (event === 'SIGNED_IN') {
              const newProfile = await ensureUserProfileExists(session.user);
              if (newProfile) {
                setUserProfile(newProfile);
              }
            }
          } else {
            setUser(null);
            setUserProfile(null);
          }
          
          setLoading(false);
        }
      );

      return subscription;
    };

    initializeAuth();
    authSubscription = setupAuthListener();

    // Cleanup function
    return () => {
      isMounted = false;
      if (authSubscription) {
        authSubscription.unsubscribe();
      }
    };
  }, [fetchUserProfile, ensureUserProfileExists]);

  // Centralized error handling
  const handleAuthError = (error) => {
    console.error('Auth error:', error);
    
    if (error?.message?.includes('Failed to fetch')) {
      setAuthError('Cannot connect to authentication service. Your Supabase project may be paused or inactive. Please check your Supabase dashboard.');
    } else if (error?.message) {
      setAuthError(error.message);
    } else {
      setAuthError('An unexpected error occurred. Please try again.');
    }
  };

  const clearError = () => setAuthError('');

  // Persist failed auth attempts to localStorage to help debugging across sessions
  const AUTH_FAILED_KEY = 'auth_failed_attempts';

  const maskEmail = (e) => {
    try {
      if (!e) return '';
      const [user, domain] = e.split('@');
      return user?.slice(0, 2) + '...' + (domain ? ('@' + domain) : '');
    } catch (err) {
      return '';
    }
  };

  const logFailedAttempt = (entry) => {
    try {
      const raw = localStorage.getItem(AUTH_FAILED_KEY);
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({
        id: Date.now() + '-' + Math.random().toString(36).slice(2,6),
        timestamp: new Date().toISOString(),
        email: entry.email ? maskEmail(entry.email) : undefined,
        message: entry.message || null,
        status: entry.status || null,
        body: entry.body || null
      });
      // keep only last 50
      const trimmed = list.slice(0, 50);
      localStorage.setItem(AUTH_FAILED_KEY, JSON.stringify(trimmed));
    } catch (error) {
      console.warn('Failed to persist auth attempt', error);
    }
  };

  const [mockBannerDismissed, setMockBannerDismissed] = useState(false);

  const signIn = async (email, password) => {
    try {
      clearError();
      // Try real Supabase auth first
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          // Log full error object for debugging (only in dev)
          if (import.meta.env.DEV) console.error('Supabase signIn error object:', error);
          throw error;
        }
        return { success: true, user: data.user };
      } catch (err) {
        // Surface error details for callers: message and raw error when in dev
        // Do NOT auto-fallback to mock auth here. Use `signInMock` explicitly
        // when a developer wants to sign in with a demo account.
        handleAuthError(err);
        // Try to capture status/body if Supabase returns structured error
        const status = err?.status || (err?.response?.status) || null;
        const body = err?.response?.data || err?.response || null;
        logFailedAttempt({ email, message: err?.message, status, body });
        return { success: false, error: err?.message || 'Authentication failed', details: import.meta.env.DEV ? err : undefined };
      }
    } catch (error) {
      handleAuthError(error);
      return { success: false, error: authError };
    }
  };

  // Provide helper to read stored failed attempts
  const getFailedAttempts = () => {
    try {
      const raw = localStorage.getItem(AUTH_FAILED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (err) {
      return [];
    }
  };

  const signInWithGoogle = async () => {
    try {
      clearError();
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent'
          }
        }
      });
      
      if (error) {
        handleAuthError(error);
        return { success: false, error: error.message };
      }
      
      return { success: true, data };
    } catch (error) {
      handleAuthError(error);
      return { success: false, error: authError };
    }
  };

  const signUp = async (email, password, fullName, role = 'participant') => {
    try {
      clearError();
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role: role
          },
          emailRedirectTo: `${window.location.origin}/dashboard`
        }
      });
      
      if (error) {
        handleAuthError(error);
        return { success: false, error: error.message };
      }
      
      // Create user profile immediately for email signups
      if (data?.user) {
        await supabase
          .from('user_profiles')
          .insert([
            {
              id: data.user.id,
              email: email,
              full_name: fullName,
              role: role,
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
            }
          ]);
      }
      
      return { 
        success: true, 
        user: data?.user, 
        needsVerification: !data?.session 
      };
    } catch (error) {
      handleAuthError(error);
      return { success: false, error: authError };
    }
  };

  // Development-only: directly set a mock user for local testing when VITE_USE_MOCK_AUTH=true
  const signInMock = async (options = {}) => {
    if (!config.features.mockAuth && !import.meta.env.DEV) {
      throw new Error('Mock auth is not enabled');
    }

    const email = options.email || 'mock@local';
    const mockUser = { id: 'mock-user', email };
    setUser(mockUser);
    setUserProfile({ id: 'mock-user', email, full_name: options.full_name || 'Mock User' });
    setLoading(false);
    return { success: true, user: mockUser };
  };

  const signOut = async () => {
    try {
      clearError();
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        handleAuthError(error);
        return { success: false, error: error.message };
      }
      
      setUser(null);
      setUserProfile(null);
      return { success: true };
    } catch (error) {
      handleAuthError(error);
      return { success: false, error: authError };
    }
  };

  const updateProfile = async (profileData) => {
    try {
      clearError();
      
      if (!user) {
        throw new Error('No user logged in');
      }

      const { data, error } = await supabase
        .from('user_profiles')
        .update(profileData)
        .eq('id', user.id)
        .select()
        .single();
      
      if (error) {
        handleAuthError(error);
        return { success: false, error: error.message };
      }
      
      setUserProfile(data);
      return { success: true, profile: data };
    } catch (error) {
      handleAuthError(error);
      return { success: false, error: authError };
    }
  };

  const resetPassword = async (email) => {
    try {
      clearError();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      });
      
      if (error) {
        handleAuthError(error);
        return { success: false, error: error.message };
      }
      
      return { success: true };
    } catch (error) {
      handleAuthError(error);
      return { success: false, error: authError };
    }
  };

  const updatePassword = async (newPassword) => {
    try {
      clearError();
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });
      
      if (error) {
        handleAuthError(error);
        return { success: false, error: error.message };
      }
      
      return { success: true };
    } catch (error) {
      handleAuthError(error);
      return { success: false, error: authError };
    }
  };

  const refreshProfile = useCallback(async () => {
    if (user) {
      const profile = await fetchUserProfile(user.id);
      if (profile) {
        setUserProfile(profile);
      }
    }
  }, [user, fetchUserProfile]);

  const value = {
    user,
    userProfile,
    loading,
    authError,
    signIn,
    signInMock,
    signInWithGoogle,
    signUp,
    signOut,
    updateProfile,
    resetPassword,
    updatePassword,
    clearError,
    refreshProfile
  };

  // Render children immediately; components can use `loading` from context to
  // show their own placeholders. Hiding the whole app until auth completes
  // caused a completely blank page in some environments.
  return (
    <AuthContext.Provider value={value}>
      {/* Show a small banner when mock auth is enabled in development */}
      {config.features.mockAuth && import.meta.env.DEV && !mockBannerDismissed && (
        <div style={{position: 'fixed', right: 12, bottom: 12, zIndex: 9999}}>
          <div className="bg-yellow-100 text-yellow-900 px-3 py-2 rounded shadow">
            Running with mock auth (development only). <button className="underline ml-2" onClick={() => setMockBannerDismissed(true)}>Dismiss</button>
          </div>
        </div>
      )}
      {children}
    </AuthContext.Provider>
  );
};