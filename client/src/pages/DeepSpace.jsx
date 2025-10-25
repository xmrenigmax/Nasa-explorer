import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNasaData } from '../hooks/useNasaData';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import DeepSpace3D from '../components/deepspace/DeepSpace3D';
import { Canvas } from '@react-three/fiber';

const DeepSpace = () => {
  const [activeCategory, setActiveCategory] = useState('exoplanets');
  const [viewMode, setViewMode] = useState('3d'); // '3d' or '2d'
  const [selectedObject, setSelectedObject] = useState(null);
  
  const { data: exoplanets, loading: exoplanetsLoading } = useNasaData('exoplanets');
  const { data: nebulaData, loading: nebulaLoading } = useNasaData('deep-space', { category: 'nebula' });
  const { data: galaxyData, loading: galaxyLoading } = useNasaData('deep-space', { category: 'galaxy' });
  const { data: blackHoleData, loading: blackHoleLoading } = useNasaData('deep-space', { category: 'black-hole' });

  const categories = {
    exoplanets: { 
      name: "🪐 Exoplanets", 
      data: exoplanets, 
      loading: exoplanetsLoading,
      description: "Worlds beyond our solar system",
      icon: "🪐"
    },
    nebula: { 
      name: "🌌 Nebulae", 
      data: nebulaData, 
      loading: nebulaLoading,
      description: "Cosmic clouds of gas and dust",
      icon: "🌌"
    },
    galaxy: { 
      name: "🌀 Galaxies", 
      data: galaxyData, 
      loading: galaxyLoading,
      description: "Island universes of billions of stars",
      icon: "🌀"
    },
    'black-hole': { 
      name: "🕳️ Black Holes", 
      data: blackHoleData, 
      loading: blackHoleLoading,
      description: "Gravitational monsters of spacetime",
      icon: "🕳️"
    }
  };

  const handleObjectClick = (object) => {
    setSelectedObject(object);
  };

  const renderContent = () => {
    const category = categories[activeCategory];
    
    if (viewMode === '3d') {
      return (
        <div className="h-96 md:h-[500px] rounded-2xl overflow-hidden border border-purple-500/30 bg-black/50">
          <Canvas camera={{ position: [0, 10, 25], fov: 50 }}>
            <DeepSpace3D 
              onObjectClick={handleObjectClick}
              activeCategory={activeCategory}
            />
          </Canvas>
          
          {/* 3D Controls Help */}
          <div className="absolute bottom-4 left-4 bg-black/70 text-white text-xs p-2 rounded">
            🖱️ Drag to rotate • Scroll to zoom • Click objects
          </div>
        </div>
      );
    }

    // Original 2D view
    if (category.loading) {
      return <LoadingSpinner />;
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
    if (!data || !data.length) return <div className="text-gray-400 text-center py-8">No exoplanet data available</div>;
    
    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.slice(0, 12).map((planet, index) => (
          <div key={index} className="bg-cosmic-secondary/50 rounded-2xl p-6 backdrop-blur-md border border-cosmic-accent/20 hover:border-cosmic-accent/50 transition-all duration-300">
            <div className="text-3xl mb-3">🪐</div>
            <h3 className="text-white font-semibold text-lg mb-2">
              {planet.pl_name || `Exoplanet ${index + 1}`}
            </h3>
            <div className="space-y-2 text-sm text-gray-300">
              {planet.pl_rade && (
                <div className="flex justify-between">
                  <span>Radius:</span>
                  <span>{parseFloat(planet.pl_rade).toFixed(2)} Earths</span>
                </div>
              )}
              {planet.pl_orbper && (
                <div className="flex justify-between">
                  <span>Orbital Period:</span>
                  <span>{parseFloat(planet.pl_orbper).toFixed(2)} days</span>
                </div>
              )}
              {planet.pl_bmasse && (
                <div className="flex justify-between">
                  <span>Mass:</span>
                  <span>{parseFloat(planet.pl_bmasse).toFixed(2)} Earths</span>
                </div>
              )}
              {planet.pl_eqt && (
                <div className="flex justify-between">
                  <span>Temperature:</span>
                  <span>{parseInt(planet.pl_eqt)}°C</span>
                </div>
              )}
              {planet.st_dist && (
                <div className="flex justify-between">
                  <span>Distance:</span>
                  <span>{parseFloat(planet.st_dist).toFixed(2)} ly</span>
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
      return <div className="text-gray-400 text-center py-8">No imagery data available</div>;
    }

    return (
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.collection.items.slice(0, 12).map((item, index) => (
          <div key={index} className="bg-cosmic-secondary/50 rounded-2xl p-4 backdrop-blur-md border border-cosmic-accent/20 hover:border-cosmic-accent/50 transition-all duration-300">
            <img 
              src={item.links?.[0]?.href} 
              alt={item.data?.[0]?.title || `${activeCategory} image`}
              className="w-full h-48 object-cover rounded-lg mb-3"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06';
              }}
            />
            <h4 className="text-white font-semibold text-sm mb-1">
              {item.data?.[0]?.title || `${activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)} Image`}
            </h4>
            <p className="text-gray-400 text-xs line-clamp-2">
              {item.data?.[0]?.description || 'NASA space imagery'}
            </p>
            {item.data?.[0]?.date_created && (
              <p className="text-gray-500 text-xs mt-2">
                {new Date(item.data[0].date_created).toLocaleDateString()}
              </p>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen cosmic-bg pt-20">
      {/* Deep Space Header */}
      <div className="container mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold text-white font-orbitron mb-4">
            🔭 DEEP SPACE OBSERVATORY
          </h1>
          <p className="text-gray-300 text-xl">
            Beyond Our Solar System • Cosmic Wonders
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex justify-center mb-6">
          <div className="bg-cosmic-primary/50 rounded-xl p-1 flex">
            <button
              onClick={() => setViewMode('3d')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                viewMode === '3d'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-cosmic-primary/80'
              }`}
            >
              🎮 3D Explorer
            </button>
            <button
              onClick={() => setViewMode('2d')}
              className={`px-6 py-2 rounded-lg font-semibold transition-all ${
                viewMode === '2d'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-gray-300 hover:bg-cosmic-primary/80'
              }`}
            >
              📷 Image Gallery
            </button>
          </div>
        </div>

        {/* Category Navigation */}
        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {Object.entries(categories).map(([key, category]) => (
            <button
              key={key}
              onClick={() => {
                setActiveCategory(key);
                setSelectedObject(null);
              }}
              className={`px-6 py-3 rounded-lg font-semibold transition-all flex items-center gap-2 ${
                activeCategory === key
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'bg-cosmic-primary/50 text-gray-300 hover:bg-cosmic-primary/80'
              }`}
            >
              <span className="text-xl">{category.icon}</span>
              {category.name}
            </button>
          ))}
        </div>

        {/* Selected Object Details */}
        {selectedObject && (
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-purple-900/30 rounded-2xl p-6 backdrop-blur-md border border-purple-500/50">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-2xl font-bold text-white font-orbitron">
                  {selectedObject.name}
                </h3>
                <button 
                  onClick={() => setSelectedObject(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              <p className="text-purple-300 mb-4">{selectedObject.type}</p>
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-300">
                <div>
                  <span className="text-gray-400">Position:</span>
                  <div className="text-white font-mono">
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
        <div className="text-center mb-8">
          <p className="text-cosmic-accent text-lg font-orbitron">
            {categories[activeCategory].description}
            {viewMode === '3d' && ' • Navigate in 3D Space'}
          </p>
        </div>

        {/* Content Area */}
        <div className="max-w-7xl mx-auto">
          {renderContent()}
        </div>

        {/* Cosmic Facts Section */}
        <div className="mt-12 max-w-4xl mx-auto">
          <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-purple-500/30">
            <h2 className="text-2xl font-bold text-white mb-6 text-center font-orbitron">
              🌌 Cosmic Scale Facts
            </h2>
            <div className="grid md:grid-cols-2 gap-6 text-gray-300">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🪐</div>
                  <div>
                    <div className="font-semibold">5,000+ Exoplanets</div>
                    <div className="text-sm">Confirmed worlds beyond our solar system</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🌀</div>
                  <div>
                    <div className="font-semibold">2 Trillion Galaxies</div>
                    <div className="text-sm">Estimated in the observable universe</div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">🌠</div>
                  <div>
                    <div className="font-semibold">13.8 Billion Years</div>
                    <div className="text-sm">Age of the universe since the Big Bang</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="text-2xl">⚡</div>
                  <div>
                    <div className="font-semibold">46.5 Billion Light Years</div>
                    <div className="text-sm">Radius of the observable universe</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-center gap-4 mt-12">
          <Link 
            to="/dashboard"
            className="bg-cosmic-accent hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors font-semibold"
          >
            📊 Back to Mission Control
          </Link>
          <Link 
            to="/solar-system"
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors font-semibold"
          >
            🪐 Explore Our Solar System
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DeepSpace;