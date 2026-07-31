import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNasaData } from '../hooks/useNasaData';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import DeepSpace3D from '../components/deepspace/DeepSpace3D';
import { Canvas } from '@react-three/fiber';

const DeepSpace = () => {
  const [activeCategory, setActiveCategory] = useState('exoplanets');
  const [viewMode, setViewMode] = useState('3d'); // '3d' or '2d'
  const [selectedObject, setSelectedObject] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  
  // Use specific endpoints for each category instead of generic 'deep-space'
  const { data: exoplanets, loading: exoplanetsLoading } = useNasaData('exoplanets');
  const { data: nebulaData, loading: nebulaLoading } = useNasaData('nebula'); // CHANGED
  const { data: galaxyData, loading: galaxyLoading } = useNasaData('galaxy'); // CHANGED
  const { data: blackHoleData, loading: blackHoleLoading } = useNasaData('black-hole'); // CHANGED

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const categories = {
    exoplanets: { 
      name: "Exoplanets", 
      data: exoplanets, 
      loading: exoplanetsLoading,
      description: isMobile ? "Worlds beyond our system" : "Worlds beyond our solar system",
    },
    nebula: { 
      name: "Nebulae", 
      data: nebulaData, 
      loading: nebulaLoading,
      description: isMobile ? "Cosmic gas clouds" : "Cosmic clouds of gas and dust",
    },
    galaxy: { 
      name: "Galaxies", 
      data: galaxyData, 
      loading: galaxyLoading,
      description: isMobile ? "Island universes" : "Island universes of billions of stars",
    },
    'black-hole': { 
      name: "Black Holes", 
      data: blackHoleData, 
      loading: blackHoleLoading,
      description: isMobile ? "Gravity monsters" : "Gravitational monsters of spacetime",
    }
  };

  const handleObjectClick = (object) => {
    setSelectedObject(object);
  };

  const renderContent = () => {
    const category = categories[activeCategory];
    
    if (viewMode === '3d') {
      return (
        <div className="h-64 md:h-96 lg:h-[500px] rounded-xl md:rounded-2xl overflow-hidden border border-purple-500/30 bg-black/50">
          <Canvas 
            camera={{ position: [0, 10, 25], fov: isMobile ? 60 : 50 }}
            gl={{ antialias: !isMobile }}
          >
            <DeepSpace3D 
              onObjectClick={handleObjectClick}
              activeCategory={activeCategory}
              isMobile={isMobile}
            />
          </Canvas>
        </div>
      );
    }

    // Original 2D view
    if (category.loading) {
      return (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size={isMobile ? "medium" : "large"} />
        </div>
      );
    }

    switch (activeCategory) {
      case 'exoplanets':
        return renderExoplanets(category.data);
      case 'nebula':
      case 'galaxy':
      case 'black-hole':
        return renderNASAImages(category.data);
      default:
        return null;
    }
  };

  const renderExoplanets = (data) => {
    if (!data || !data.length) return (
      <div className="text-gray-400 text-center py-8 text-sm md:text-base">
        No exoplanet data available
      </div>
    );
    
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {data.slice(0, isMobile ? 6 : 12).map((planet, index) => (
          <div key={index} className="bg-cosmic-secondary/50 rounded-xl md:rounded-2xl p-4 md:p-6 backdrop-blur-md border border-cosmic-accent/20 hover:border-cosmic-accent/50 transition-all duration-300 touch-button">
            <div className="text-2xl md:text-3xl mb-2 md:mb-3">🪐</div>
            <h3 className="text-white font-semibold text-base md:text-lg mb-2 leading-tight">
              {planet.pl_name || `Exoplanet ${index + 1}`}
            </h3>
            <div className="space-y-1 md:space-y-2 text-xs md:text-sm text-gray-300">
              {planet.pl_rade && (
                <div className="flex justify-between">
                  <span>Radius:</span>
                  <span className="text-white">{parseFloat(planet.pl_rade).toFixed(2)} Earths</span>
                </div>
              )}
              {planet.pl_orbper && (
                <div className="flex justify-between">
                  <span>Orbit:</span>
                  <span className="text-white">{parseFloat(planet.pl_orbper).toFixed(2)} days</span>
                </div>
              )}
              {planet.pl_bmasse && (
                <div className="flex justify-between">
                  <span>Mass:</span>
                  <span className="text-white">{parseFloat(planet.pl_bmasse).toFixed(2)} Earths</span>
                </div>
              )}
              {planet.pl_eqt && (
                <div className="flex justify-between">
                  <span>Temp:</span>
                  {/* The archive reports equilibrium temperature in Kelvin. */}
                  <span className="text-white">{Math.round(planet.pl_eqt - 273.15)}&deg;C</span>
                </div>
              )}
              {planet.st_dist && (
                <div className="flex justify-between">
                  <span>Distance:</span>
                  <span className="text-white">{parseFloat(planet.st_dist).toFixed(2)} ly</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderNASAImages = (data) => {
    if (!data || !data.collection || !data.collection.items.length) {
      return (
        <div className="text-gray-400 text-center py-8 text-sm md:text-base">
          No imagery data available for {activeCategory}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {data.collection.items.slice(0, isMobile ? 6 : 12).map((item, index) => (
          <div key={index} className="bg-cosmic-secondary/50 rounded-xl md:rounded-2xl p-3 md:p-4 backdrop-blur-md border border-cosmic-accent/20 hover:border-cosmic-accent/50 transition-all duration-300 touch-button">
            <img 
              src={item.links?.[0]?.href} 
              alt={item.data?.[0]?.title || `${activeCategory} image`}
              className="w-full h-32 md:h-48 object-cover rounded-lg mb-2 md:mb-3"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
              }}
              loading="lazy"
            />
            <h4 className="text-white font-semibold text-sm mb-1 leading-tight">
              {item.data?.[0]?.title || `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Image`}
            </h4>
            <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed">
              {item.data?.[0]?.description || 'NASA space imagery'}
            </p>
            {item.data?.[0]?.date_created && (
              <p className="text-gray-500 text-xs mt-1 md:mt-2">
                {new Date(item.data[0].date_created).toLocaleDateString()}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen cosmic-bg pt-16 md:pt-20 pb-20 md:pb-0">
      {/* Mobile-optimized styles */}
      <style>
        {`
          .touch-button {
            min-height: 44px;
            min-width: 44px;
          }
          .mobile-scroll {
            -webkit-overflow-scrolling: touch;
          }
        `}
      </style>

      {/* Deep Space Header - Mobile Optimized */}
      <div className="container mx-auto px-4 md:px-6 py-4 md:py-8">
        <div className="text-center mb-6 md:mb-8">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white font-orbitron mb-3 md:mb-4">
            {isMobile ? '🔭 DEEP SPACE' : '🔭 DEEP SPACE OBSERVATORY'}
          </h1>
          <p className="text-gray-300 text-base md:text-xl">
            {isMobile ? 'Beyond Our Solar System' : 'Beyond Our Solar System • Cosmic Wonders'}
          </p>
        </div>

        {/* View Mode Toggle - Mobile Optimized */}
        <div className="flex justify-center mb-4 md:mb-6">
          <div className="bg-cosmic-primary/50 rounded-lg md:rounded-xl p-1 flex w-full max-w-xs md:max-w-none">
            <button
              onClick={() => setViewMode('3d')}
              className={`px-3 md:px-6 py-2 rounded-lg font-semibold transition-all flex-1 text-sm md:text-base touch-button ${
                viewMode === '3d'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-cosmic-primary/80'
              }`}
            >
              {'Explorer'}
            </button>
            <button
              onClick={() => setViewMode('2d')}
              className={`px-3 md:px-6 py-2 rounded-lg font-semibold transition-all flex-1 text-sm md:text-base touch-button ${
                viewMode === '2d'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-cosmic-primary/80'
              }`}
            >
              {'Image Gallery'}
            </button>
          </div>
        </div>

        {/* Category Navigation - Mobile Optimized */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-6 md:mb-8">
          {Object.entries(categories).map(([key, category]) => (
            <button
              key={key}
              onClick={() => {
                setActiveCategory(key);
                setSelectedObject(null);
              }}
              className={`px-3 md:px-6 py-2 md:py-3 rounded-lg font-semibold transition-all flex items-center gap-1 md:gap-2 text-sm md:text-base touch-button ${
                activeCategory === key
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-cosmic-primary/50 text-gray-300 hover:bg-cosmic-primary/80'
              }`}
            >
              <span className="text-lg md:text-xl">{category.icon}</span>
              {isMobile ? category.name.split(' ')[0] : category.name}
            </button>
          ))}
        </div>

        {/* Selected Object Details - Mobile Optimized */}
        {selectedObject && (
          <div className="max-w-2xl mx-auto mb-6 md:mb-8">
            <div className="bg-purple-900/30 rounded-xl md:rounded-2xl p-4 md:p-6 backdrop-blur-md border border-purple-500/50">
              <div className="flex justify-between items-start mb-3 md:mb-4">
                <h3 className="text-xl md:text-2xl font-bold text-white font-orbitron leading-tight">
                  {selectedObject.name}
                </h3>
                <button 
                  onClick={() => setSelectedObject(null)}
                  className="text-gray-400 hover:text-white text-lg md:text-xl p-1 touch-button"
                >
                  ✕
                </button>
              </div>
              <p className="text-purple-300 mb-3 md:mb-4 text-sm md:text-base">{selectedObject.type}</p>
              <div className="grid grid-cols-2 gap-3 md:gap-4 text-xs md:text-sm text-gray-300">
                <div>
                  <span className="text-gray-400">Position:</span>
                  <div className="text-white font-mono text-xs">
                    [{selectedObject.position.join(', ')}]
                  </div>
                </div>
                <div>
                  <span className="text-gray-400">Size:</span>
                  <div className="text-white">{selectedObject.size} units</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Category Description */}
        <div className="text-center mb-6 md:mb-8">
          <p className="text-cosmic-accent text-base md:text-lg font-orbitron">
            {categories[activeCategory].description}
            {viewMode === '3d' && (isMobile ? ' • Navigate in 3D' : ' • Navigate in 3D Space')}
          </p>
        </div>

        {/* Content Area */}
        <div className="max-w-7xl mx-auto mobile-scroll">
          {renderContent()}
        </div>

        {/* Cosmic Facts Section - Mobile Optimized */}
        <div className="mt-8 md:mt-12 max-w-4xl mx-auto">
          <div className="bg-cosmic-secondary/50 rounded-xl md:rounded-2xl p-4 md:p-8 backdrop-blur-md border border-purple-500/30">
            <h2 className="text-xl md:text-2xl font-bold text-white mb-4 md:mb-6 text-center font-orbitron">
              {isMobile ? 'Cosmic Facts' : 'Cosmic Scale Facts'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 text-gray-300">
              <div className="space-y-3 md:space-y-4">
                <div className="flex items-center space-x-2 md:space-x-3">
                  <div className="text-xl md:text-2xl">🪐</div>
                  <div>
                    <div className="font-semibold text-sm md:text-base">5,000+ Exoplanets</div>
                    <div className="text-xs md:text-sm">Worlds beyond our solar system</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 md:space-x-3">
                  <div className="text-xl md:text-2xl">🌀</div>
                  <div>
                    <div className="font-semibold text-sm md:text-base">2 Trillion Galaxies</div>
                    <div className="text-xs md:text-sm">In the observable universe</div>
                  </div>
                </div>
              </div>
              <div className="space-y-3 md:space-y-4">
                <div className="flex items-center space-x-2 md:space-x-3">
                  <div className="text-xl md:text-2xl">🌠</div>
                  <div>
                    <div className="font-semibold text-sm md:text-base">13.8 Billion Years</div>
                    <div className="text-xs md:text-sm">Age of the universe</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 md:space-x-3">
                  <div className="text-xl md:text-2xl">⚡</div>
                  <div>
                    <div className="font-semibold text-sm md:text-base">46.5 Billion LY</div>
                    <div className="text-xs md:text-sm">Observable universe radius</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeepSpace;