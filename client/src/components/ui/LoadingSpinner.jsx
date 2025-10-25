import React from 'react';

const LoadingSpinner = () => {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-cosmic-accent/20 border-t-cosmic-accent rounded-full animate-spin"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-cosmic-accent text-sm">
          NASA
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;