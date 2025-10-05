import { createClient } from '@supabase/supabase-js';
import { config } from '../config/environment';

// Use validated environment variables from config
const supabaseUrl = config.supabase.url;
const supabaseAnonKey = config.supabase.anonKey;
const supabaseMissing = !supabaseUrl || !supabaseAnonKey;

if (supabaseMissing) {
  console.warn('Supabase environment variables are missing. Supabase client will be a stub until configured.');
}

// Global singleton pattern using globalThis (works in both browser and Node.js)
const createSupabaseClient = () => {
  // If missing credentials, return a stub client that throws when used.
  if (supabaseMissing) {
    // Create a non-throwing stub that mirrors the async behavior of real client methods
    // so that callers receive rejected promises instead of causing immediate crashes.
    const handler = {
      get(target, prop) {
        // Return a function that logs and returns a rejected promise for async-like calls
        return (...args) => {
          const msg = `Supabase is not configured. Tried to call ${String(prop)} with args: ${JSON.stringify(args)}`;
          // Log once to avoid spamming
          if (!globalThis.__supabaseStubLogged) {
            console.warn(msg);
            globalThis.__supabaseStubLogged = true;
          }
          // Return a rejected promise for async methods
          return Promise.reject(new Error('Supabase not configured'));
        };
      }
    };
    const stub = new Proxy({}, handler);
    return stub;
  }

  // Check if we already have a client in the global scope
  if (globalThis.__supabaseClient) {
    return globalThis.__supabaseClient;
  }

  // Create new client with proper configuration
  const client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storageKey: 'supabase.auth.token',
      storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
    global: {
      headers: {
        'X-Client-Info': 'conference-app'
      }
    }
  });

  // Store in global scope for singleton behavior
  globalThis.__supabaseClient = client;

  // Development logging
  if (config.app.isDevelopment) {
    // Log the URL and a masked anon key so developers can confirm which project
    // the app is pointing to without revealing the full key in console.
    const maskedKey = supabaseAnonKey ? `${supabaseAnonKey.slice(0,4)}...${supabaseAnonKey.slice(-4)}` : 'not-set';
    console.log('Supabase client created (global singleton) - URL:', supabaseUrl, 'ANON_KEY(masked):', maskedKey);
    // Avoid adding an onAuthStateChange listener here; AuthContext registers
    // its own listener. Adding multiple listeners can result in duplicated
    // events and unexpected behavior.
  }

  return client;
};

// Create and export the singleton instance (or stub)
const supabase = createSupabaseClient();

export { supabase };

// Optional: Export a function to get the client for special cases
export const getSupabaseClient = () => supabase;

// Optional: Helper function to check if client is properly configured
export const isSupabaseConfigured = () => {
  return !supabaseMissing;
};

// Optional: Reset function for testing purposes (development only)
if (config.app.isDevelopment) {
  globalThis.__resetSupabaseClient = () => {
    delete globalThis.__supabaseClient;
  };
}