// Application constants
export const APP_CONSTANTS = {
  APP_NAME: 'Conference App',
  VERSION: '1.0.0',
  AUTHOR: 'Conference Team',
  
  // Routes
  ROUTES: {
    HOME: '/',
    SIGNIN: '/signin',
    SIGNUP: '/signup',
    DASHBOARD: '/dashboard',
    PROFILE: '/profile',
    SETTINGS: '/settings',
    SCHEDULE_MEETING: '/schedule-meeting',
    MEETING_ROOM: '/meeting-room',
    RECORDINGS: '/recordings-library'
  },
  
  // Storage keys
  STORAGE_KEYS: {
    AUTH_TOKEN: 'supabase.auth.token',
    USER_PREFERENCES: 'user_preferences',
    THEME: 'theme',
    LANGUAGE: 'language'
  },
  
  // API endpoints
  API_ENDPOINTS: {
    AUTH: '/auth',
    USERS: '/users',
    MEETINGS: '/meetings',
    RECORDINGS: '/recordings'
  },
  
  // File upload limits
  FILE_LIMITS: {
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
    AVATAR_MAX_SIZE: 2 * 1024 * 1024 // 2MB
  },
  
  // Meeting constants
  MEETING: {
    MAX_PARTICIPANTS: 100,
    DEFAULT_DURATION: 60, // minutes
    MAX_DURATION: 480, // 8 hours
    RECORDING_FORMATS: ['mp4', 'webm'],
    QUALITY_OPTIONS: ['720p', '1080p', '4K']
  },
  
  // Pagination
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100
  },
  
  // Toast messages duration
  TOAST_DURATION: {
    SUCCESS: 4000,
    ERROR: 6000,
    WARNING: 5000,
    INFO: 4000
  },
  
  // Theme options
  THEMES: {
    LIGHT: 'light',
    DARK: 'dark',
    SYSTEM: 'system'
  },
  
  // User roles
  USER_ROLES: {
    ADMIN: 'admin',
    HOST: 'host',
    PARTICIPANT: 'participant',
    GUEST: 'guest'
  },
  
  // Meeting status
  MEETING_STATUS: {
    SCHEDULED: 'scheduled',
    LIVE: 'live',
    ENDED: 'ended',
    CANCELLED: 'cancelled'
  },
  
  // Error codes
  ERROR_CODES: {
    NETWORK_ERROR: 'NETWORK_ERROR',
    AUTH_ERROR: 'AUTH_ERROR',
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    SERVER_ERROR: 'SERVER_ERROR',
    NOT_FOUND: 'NOT_FOUND',
    FORBIDDEN: 'FORBIDDEN'
  }
};

export const { ROUTES, STORAGE_KEYS, FILE_LIMITS, MEETING, USER_ROLES } = APP_CONSTANTS;

export default APP_CONSTANTS;
