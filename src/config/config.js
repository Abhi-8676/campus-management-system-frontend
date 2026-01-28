/**
 * Frontend Configuration
 * Central configuration for all frontend settings
 */

export const config = {
  // API Configuration
  api: {
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
    timeout: 10000, // 10 seconds
    retryAttempts: 3,
    retryDelay: 1000, // 1 second
  },

  // App Configuration
  app: {
    name: import.meta.env.VITE_APP_NAME || 'HackOverFlow',
    version: '1.0.0',
    environment: import.meta.env.MODE, // 'development', 'production', etc.
  },

  // Toast Configuration
  toast: {
    position: 'top-right',
    autoClose: 3000,
    pauseOnHover: true,
    draggable: false,
  },

  // Pagination Configuration
  pagination: {
    itemsPerPage: 10,
    maxPages: 5,
  },

  // Date Format Configuration
  dateFormat: {
    short: 'MMM DD, YYYY',
    long: 'MMMM DD, YYYY HH:mm',
    time: 'HH:mm:ss',
  },

  // Feature Flags
  features: {
    enableAnalytics: true,
    enableNotifications: true,
    enableMessaging: true,
    enableCollaboration: true,
  },

  // Validation Rules
  validation: {
    passwordMinLength: 8,
    passwordRegex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
    emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    phoneRegex: /^[\d\s\-\+\(\)]{10,}$/,
    nameMinLength: 2,
    nameMaxLength: 50,
  },

  // HTTP Status Messages
  httpMessages: {
    200: 'Success',
    201: 'Created successfully',
    204: 'No content',
    400: 'Invalid request',
    401: 'Unauthorized - Please login',
    403: 'Forbidden - No permission',
    404: 'Not found',
    500: 'Server error',
    503: 'Service unavailable',
  },

  // Error Messages
  errors: {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    TIMEOUT_ERROR: 'Request timeout. Please try again.',
    UNAUTHORIZED: 'Session expired. Please login again.',
    FORBIDDEN: 'You do not have permission to perform this action.',
    NOT_FOUND: 'Resource not found.',
    SERVER_ERROR: 'Server error. Please try again later.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    FORM_INCOMPLETE: 'Please fill all required fields.',
    PASSWORD_WEAK: 'Password must contain uppercase, lowercase, numbers, and special characters.',
    EMAIL_INVALID: 'Please enter a valid email address.',
    FILE_TOO_LARGE: 'File size exceeds maximum limit.',
    UNSUPPORTED_FORMAT: 'File format is not supported.',
  },

  // Success Messages
  success: {
    SAVED: 'Saved successfully',
    CREATED: 'Created successfully',
    UPDATED: 'Updated successfully',
    DELETED: 'Deleted successfully',
    APPROVED: 'Approved successfully',
    REJECTED: 'Rejected successfully',
    REGISTERED: 'Registered successfully',
    LOGGED_IN: 'Logged in successfully',
    LOGGED_OUT: 'Logged out successfully',
    PASSWORD_CHANGED: 'Password changed successfully',
  },

  // Local Storage Keys
  storage: {
    TOKEN: 'token',
    USER: 'user',
    THEME: 'theme',
    LANGUAGE: 'language',
    PREFERENCES: 'preferences',
  },

  // Event Types
  eventTypes: [
    'Workshop',
    'Seminar',
    'Hackathon',
    'Competition',
    'Conference',
    'Social',
    'Sports',
    'Cultural',
    'Academic',
    'Other'
  ],

  // Resource Types
  resourceTypes: [
    'room',
    'equipment',
    'hall',
    'lab',
    'facility'
  ],

  // Booking Status
  bookingStatuses: [
    'pending',
    'approved',
    'rejected',
    'cancelled',
    'completed'
  ],

  // Event Status
  eventStatuses: [
    'draft',
    'pending',
    'approved',
    'rejected',
    'completed',
    'cancelled'
  ],

  // User Roles
  userRoles: [
    'admin',
    'organizer',
    'participant'
  ],
};

export default config;
