import React, { Suspense } from 'react';
import LoadingSpinner from '../ui/LoadingSpinner';

const LazyWrapper = ({ 
  children, 
  fallback = <LoadingFallback />,
  errorFallback = <ErrorFallback />
}) => {
  return (
    <Suspense fallback={fallback}>
      {children}
    </Suspense>
  );
};

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-[200px]">
    <div className="text-center">
      <LoadingSpinner size="lg" />
      <p className="mt-4 text-gray-600">Loading...</p>
    </div>
  </div>
);

const ErrorFallback = () => (
  <div className="flex items-center justify-center min-h-[200px]">
    <div className="text-center text-red-600">
      <p>Failed to load component</p>
      <button 
        onClick={() => window.location.reload()} 
        className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
      >
        Retry
      </button>
    </div>
  </div>
);

export default LazyWrapper;
