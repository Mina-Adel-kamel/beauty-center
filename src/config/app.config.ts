// Application Configuration

// Check if backend is available
// Set to false to force offline mode with mock data
export const USE_BACKEND = true;

// Backend API URL
export const BACKEND_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Enable offline mode automatically if backend fails
export const AUTO_FALLBACK_TO_MOCK = true;

// Show offline mode notification
export const SHOW_OFFLINE_NOTIFICATION = true;

// App version
export const APP_VERSION = '3.0.0';

// App name
export const APP_NAME = 'Hi Salon';

export default {
  USE_BACKEND,
  BACKEND_URL,
  AUTO_FALLBACK_TO_MOCK,
  SHOW_OFFLINE_NOTIFICATION,
  APP_VERSION,
  APP_NAME,
};
