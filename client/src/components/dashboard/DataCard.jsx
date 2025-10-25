import React from 'react';
import LoadingSpinner from '../ui/LoadingSpinner';

const DataCard = ({ title, subtitle, children, loading, error, className = '' }) => {
  return (
    <div className={`bg-cosmic-secondary/50 rounded-2xl p-6 backdrop-blur-md border border-cosmic-accent/20 ${className}`}>
      <div className="mb-4">
        <h3 className="text-xl font-bold text-white font-orbitron">{title}</h3>
        {subtitle && <p className="text-gray-400 text-sm">{subtitle}</p>}
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center py-8">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <div className="text-center py-4 text-red-400">
          <div className="text-2xl mb-2">⚠️</div>
          <p>Data temporarily unavailable</p>
          <p className="text-sm text-gray-400 mt-1">Please try again later</p>
        </div>
      ) : (
        children
      )}
    </div>
  );
};

export default DataCard;