// Performance optimization utilities
import { lazy } from 'react';

// Lazy loading wrapper with error boundary
export const createLazyComponent = (importFn, fallback = null) => {
  return lazy(() => 
    importFn().catch(error => {
      console.error('Error loading component:', error);
      // Return a fallback component
      return { 
        default: () => (
          <div className="p-4 text-center text-red-600">
            Failed to load component. Please refresh the page.
          </div>
        )
      };
    })
  );
};

// Debounce function for search inputs
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function for scroll events
export const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Image optimization helper
export const getOptimizedImageUrl = (url, width = 800, quality = 80) => {
  if (!url) return null;
  
  // If it's already optimized or a data URL, return as is
  if (url.includes('?') || url.startsWith('data:')) {
    return url;
  }
  
  // Add optimization parameters for supported services
  if (url.includes('supabase') || url.includes('cloudinary')) {
    return `${url}?w=${width}&q=${quality}&f=auto`;
  }
  
  return url;
};

// Preload critical resources
export const preloadResource = (href, as = 'script') => {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = href;
  link.as = as;
  document.head.appendChild(link);
};

// Memory usage monitoring (development only)
export const monitorMemoryUsage = () => {
  if (typeof performance !== 'undefined' && performance.memory) {
    const memory = performance.memory;
    console.log('Memory Usage:', {
      used: `${Math.round(memory.usedJSHeapSize / 1048576)} MB`,
      total: `${Math.round(memory.totalJSHeapSize / 1048576)} MB`,
      limit: `${Math.round(memory.jsHeapSizeLimit / 1048576)} MB`
    });
  }
};

// Bundle size analyzer helper
export const logBundleInfo = () => {
  if (process.env.NODE_ENV === 'development') {
    console.log('Bundle analysis available at build time with --analyze flag');
  }
};

export default {
  createLazyComponent,
  debounce,
  throttle,
  getOptimizedImageUrl,
  preloadResource,
  monitorMemoryUsage,
  logBundleInfo
};
