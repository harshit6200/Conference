import React from 'react';
import { toast } from 'react-hot-toast';
import { cn } from '../../utils/cn';
import Icon from '../AppIcon';

// Custom toast components
export const SuccessToast = ({ message, description }) => (
  <div className="flex items-start gap-3 p-4 bg-white rounded-lg shadow-lg border border-green-200">
    <div className="flex-shrink-0">
      <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
        <Icon name="Check" size={14} className="text-green-600" />
      </div>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900">{message}</p>
      {description && (
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      )}
    </div>
  </div>
);

export const ErrorToast = ({ message, description }) => (
  <div className="flex items-start gap-3 p-4 bg-white rounded-lg shadow-lg border border-red-200">
    <div className="flex-shrink-0">
      <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center">
        <Icon name="X" size={14} className="text-red-600" />
      </div>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900">{message}</p>
      {description && (
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      )}
    </div>
  </div>
);

export const InfoToast = ({ message, description }) => (
  <div className="flex items-start gap-3 p-4 bg-white rounded-lg shadow-lg border border-blue-200">
    <div className="flex-shrink-0">
      <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
        <Icon name="Info" size={14} className="text-blue-600" />
      </div>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900">{message}</p>
      {description && (
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      )}
    </div>
  </div>
);

export const WarningToast = ({ message, description }) => (
  <div className="flex items-start gap-3 p-4 bg-white rounded-lg shadow-lg border border-amber-200">
    <div className="flex-shrink-0">
      <div className="w-6 h-6 bg-amber-100 rounded-full flex items-center justify-center">
        <Icon name="AlertTriangle" size={14} className="text-amber-600" />
      </div>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-900">{message}</p>
      {description && (
        <p className="text-sm text-gray-500 mt-1">{description}</p>
      )}
    </div>
  </div>
);

// Toast utility functions
export const showSuccess = (message, description) => {
  toast.custom((t) => (
    <SuccessToast message={message} description={description} />
  ), {
    duration: 4000,
    position: 'top-right',
  });
};

export const showError = (message, description) => {
  toast.custom((t) => (
    <ErrorToast message={message} description={description} />
  ), {
    duration: 6000,
    position: 'top-right',
  });
};

export const showInfo = (message, description) => {
  toast.custom((t) => (
    <InfoToast message={message} description={description} />
  ), {
    duration: 4000,
    position: 'top-right',
  });
};

export const showWarning = (message, description) => {
  toast.custom((t) => (
    <WarningToast message={message} description={description} />
  ), {
    duration: 5000,
    position: 'top-right',
  });
};

export default {
  success: showSuccess,
  error: showError,
  info: showInfo,
  warning: showWarning,
};
