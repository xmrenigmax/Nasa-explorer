import React from 'react';
import LoadingSpinner from '../ui/LoadingSpinner';

const DataCard = ({ title, subtitle, children, loading, error, className = '' }) => {
  return (
    <div className={`bg-cosmic-secondary/50 rounded-xl md:rounded-2xl p-4 md:p-6 backdrop-blur-md border border-cosmic-accent/20 ${className}`}>
      <div className="mb-3 md:mb-4">
        <h3 className="text-lg md:text-xl font-bold text-white font-orbitron">{title}</h3>
        {subtitle && <p className="text-gray-400 text-xs md:text-sm mt-1">{subtitle}</p>}
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center py-6 md:py-8">
          <LoadingSpinner size="small" />
        </div>
      ) : error ? (
        <div className="text-center py-3 md:py-4 text-red-400">
          <div className="text-xl md:text-2xl mb-2">⚠️</div>
          <p className="text-sm md:text-base">Data unavailable</p>
          <p className="text-gray-400 text-xs md:text-sm mt-1">Try again later</p>
        </div>
      ) : (
        children
      )}
    </div>
  );
};

export default DataCard;