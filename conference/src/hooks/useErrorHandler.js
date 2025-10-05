import { useCallback } from 'react';
import { showError, showWarning } from '../components/ui/Toast';
import { config } from '../config/environment';

export const useErrorHandler = () => {
  const handleError = useCallback((error, context = '') => {
    // Log error in development
    if (config.app.isDevelopment) {
      console.error(`Error in ${context}:`, error);
    }

    // Determine error message based on error type
    let message = 'An unexpected error occurred';
    let description = 'Please try again or contact support if the problem persists.';

    if (error?.message) {
      if (error.message.includes('Failed to fetch')) {
        message = 'Connection Error';
        description = 'Unable to connect to the server. Please check your internet connection.';
      } else if (error.message.includes('Network Error')) {
        message = 'Network Error';
        description = 'Please check your internet connection and try again.';
      } else if (error.message.includes('timeout')) {
        message = 'Request Timeout';
        description = 'The request took too long. Please try again.';
      } else if (error.message.includes('Unauthorized')) {
        message = 'Authentication Required';
        description = 'Please sign in to continue.';
      } else if (error.message.includes('Forbidden')) {
        message = 'Access Denied';
        description = 'You do not have permission to perform this action.';
      } else {
        message = 'Error';
        description = error.message;
      }
    }

    // Show appropriate toast
    if (error?.severity === 'warning') {
      showWarning(message, description);
    } else {
      showError(message, description);
    }

    // Report error if enabled
    if (config.features.errorReporting && config.app.isProduction) {
      // Add your error reporting service here (e.g., Sentry)
      console.log('Error reported:', { error, context });
    }

    return { message, description };
  }, []);

  const handleAsyncError = useCallback(async (asyncFn, context = '') => {
    try {
      return await asyncFn();
    } catch (error) {
      handleError(error, context);
      throw error;
    }
  }, [handleError]);

  return {
    handleError,
    handleAsyncError
  };
};

export default useErrorHandler;
