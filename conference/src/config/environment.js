// Environment configuration with validation and defaults
const requiredEnvVars = {
  VITE_SUPABASE_URL: 'Supabase project URL is required',
  VITE_SUPABASE_ANON_KEY: 'Supabase anonymous key is required'
};

const optionalEnvVars = {
  VITE_APP_NAME: 'Conference App',
  VITE_APP_VERSION: '1.0.0',
  VITE_APP_ENVIRONMENT: 'development',
  VITE_ENABLE_ANALYTICS: 'false',
  VITE_ENABLE_ERROR_REPORTING: 'false',
  // Development helpers
  VITE_USE_MOCK_AUTH: 'false'
};

// Validate required environment variables
const validateEnvironment = () => {
  const missingVars = [];
  
  Object.entries(requiredEnvVars).forEach(([key, description]) => {
    if (!import.meta.env[key]) {
      missingVars.push(`${key}: ${description}`);
    }
  });

  if (missingVars.length > 0) {
    const errorMessage = `Missing required environment variables:\n${missingVars.join('\n')}`;
    // Log an error in production and a warning in development. Avoid throwing here to
    // prevent import-time crashes which cause the dev server or app to render blank.
    if (import.meta.env.PROD) {
      console.error(errorMessage);
    } else {
      console.warn(errorMessage);
    }
  }
};

// Get environment variable with fallback
const getEnvVar = (key, fallback = '') => {
  return import.meta.env[key] || optionalEnvVars[key] || fallback;
};

// Initialize environment validation
validateEnvironment();

// Export configuration object
export const config = {
  // Supabase
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL,
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY,
  },
  
  // Application
  app: {
    name: getEnvVar('VITE_APP_NAME'),
    version: getEnvVar('VITE_APP_VERSION'),
    environment: getEnvVar('VITE_APP_ENVIRONMENT'),
    isDevelopment: import.meta.env.DEV,
    isProduction: import.meta.env.PROD,
  },
  
  // Features
  features: {
    analytics: getEnvVar('VITE_ENABLE_ANALYTICS') === 'true',
    errorReporting: getEnvVar('VITE_ENABLE_ERROR_REPORTING') === 'true',
    // When true the app will use an in-memory mock auth provider for local development
    mockAuth: getEnvVar('VITE_USE_MOCK_AUTH') === 'true'
  },
  
  // API Keys (only expose if configured)
  api: {
    openai: import.meta.env.VITE_OPENAI_API_KEY || null,
    gemini: import.meta.env.VITE_GEMINI_API_KEY || null,
    anthropic: import.meta.env.VITE_ANTHROPIC_API_KEY || null,
    perplexity: import.meta.env.VITE_PERPLEXITY_API_KEY || null,
  },
  
  // Analytics & Monetization
  analytics: {
    googleAnalyticsId: import.meta.env.VITE_GOOGLE_ANALYTICS_ID || null,
    adsenseId: import.meta.env.VITE_ADSENSE_ID || null,
  },
  
  // Payment
  stripe: {
    publishableKey: import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || null,
  },
};

// Helper functions
export const isFeatureEnabled = (feature) => {
  return config.features[feature] === true;
};

export const getApiKey = (service) => {
  return config.api[service];
};

export const isDevelopment = () => config.app.isDevelopment;
export const isProduction = () => config.app.isProduction;

export default config;
