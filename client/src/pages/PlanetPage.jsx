import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useNasaData } from '../hooks/useNasaData';
import LoadingSpinner from '../components/ui/LoadingSpinner';

const PlanetPage = () => {
  const { name } = useParams();
  const { data: planetData, loading, error } = useNasaData('planet', { name });

  // Planet color mapping - ADDED PLUTO!
  const planetColors = {
    mercury: '#8C7853',
    venus: '#FFC649', 
    earth: '#6B93D6',
    mars: '#CD5C5C',
    jupiter: '#F0C78D',
    saturn: '#E3B04B',
    uranus: '#4FD0E7',
    neptune: '#4B70DD',
    pluto: '#C4A484' // ADDED PLUTO COLOR
  };

  if (loading) {
    return (
      <div className="min-h-screen cosmic-bg pt-20">
        <div className="container mx-auto px-6 py-12">
          <LoadingSpinner />
          <p className="text-cosmic-accent text-center mt-4 text-xl">
            Loading {name} data from NASA...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen cosmic-bg pt-20">
        <div className="container mx-auto px-6 py-12">
          <div className="text-center bg-red-900/20 border border-red-500/50 rounded-2xl p-8 max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-red-400 mb-4 font-orbitron">
              Mission Control Error
            </h2>
            <p className="text-gray-300 mb-6">{error}</p>
            <Link 
              to="/solar-system"
              className="bg-cosmic-accent hover:bg-blue-500 text-white px-6 py-3 rounded-lg transition-colors font-semibold"
            >
              ← Back to Solar System
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen cosmic-bg pt-20">
      {/* Header */}
      <div className="container mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <Link 
            to="/solar-system"
            className="bg-cosmic-primary/50 hover:bg-cosmic-primary/80 text-white px-6 py-3 rounded-lg border border-cosmic-accent/30 transition-all backdrop-blur-md font-semibold"
          >
            ← Back to Solar System
          </Link>
          
          <h1 className="text-5xl md:text-6xl font-bold text-center text-white font-orbitron capitalize">
            {planetData?.name}
          </h1>
          
          <div className="w-32"></div>
        </div>

        {/* Planet Color Indicator */}
        <div 
          className="w-20 h-20 rounded-full mx-auto mb-8 border-4 border-white/20 shadow-2xl"
          style={{ backgroundColor: planetColors[name] }}
        ></div>
      </div>

      {/* Special Pluto Banner */}
      {name === 'pluto' && (
        <div className="container mx-auto px-6 mb-8">
          <div className="bg-purple-900/30 rounded-2xl p-6 backdrop-blur-md border border-purple-400/50 text-center">
            <div className="text-4xl mb-3">💫</div>
            <h3 className="text-2xl font-bold text-purple-300 mb-2 font-orbitron">
              Always a Planet in Our Hearts!
            </h3>
            <p className="text-gray-300">
              Though reclassified as a dwarf planet in 2006, Pluto remains one of the most fascinating 
              and complex worlds in our solar system with its blue skies, red snow, and giant heart-shaped glacier!
            </p>
          </div>
        </div>
      )}

      {/* Planet Data */}
      {planetData && (
        <div className="container mx-auto px-6 pb-12">
          {/* Quick Facts Banner */}
          <div className="grid md:grid-cols-4 gap-4 mb-8">
            <div className="bg-cosmic-secondary/50 rounded-xl p-4 text-center backdrop-blur-md border border-cosmic-accent/20">
              <div className="text-2xl font-bold text-cosmic-accent">{planetData.type}</div>
              <div className="text-gray-300 text-sm">Planet Type</div>
            </div>
            <div className="bg-cosmic-secondary/50 rounded-xl p-4 text-center backdrop-blur-md border border-cosmic-accent/20">
              <div className="text-2xl font-bold text-cosmic-accent">{planetData.diameter}</div>
              <div className="text-gray-300 text-sm">Diameter</div>
            </div>
            <div className="bg-cosmic-secondary/50 rounded-xl p-4 text-center backdrop-blur-md border border-cosmic-accent/20">
              <div className="text-2xl font-bold text-cosmic-accent">{planetData.moons}</div>
              <div className="text-gray-300 text-sm">Moons</div>
            </div>
            <div className="bg-cosmic-secondary/50 rounded-xl p-4 text-center backdrop-blur-md border border-cosmic-accent/20">
              <div className="text-2xl font-bold text-cosmic-accent">{planetData.averageTemperature}</div>
              <div className="text-gray-300 text-sm">Avg Temp</div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            
            {/* Physical Characteristics */}
            <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-cosmic-accent/20">
              <h2 className="text-3xl font-bold text-white mb-6 font-orbitron">
                🌍 Physical Characteristics
              </h2>
              
              <div className="space-y-4">
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Mass</span>
                  <span className="text-white font-semibold text-right">{planetData.mass}</span>
                </div>
                
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Radius</span>
                  <span className="text-white font-semibold">{planetData.radius}</span>
                </div>
                
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Density</span>
                  <span className="text-white font-semibold">{planetData.density}</span>
                </div>
                
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Surface Gravity</span>
                  <span className="text-white font-semibold">{planetData.gravity}</span>
                </div>
                
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Escape Velocity</span>
                  <span className="text-white font-semibold">{planetData.escapeVelocity}</span>
                </div>
              </div>
            </div>

            {/* Orbital Characteristics */}
            <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-cosmic-accent/20">
              <h2 className="text-3xl font-bold text-white mb-6 font-orbitron">
                🛰️ Orbital Characteristics
              </h2>
              
              <div className="space-y-4">
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Orbital Period</span>
                  <span className="text-white font-semibold">{planetData.orbitalPeriod}</span>
                </div>
                
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Rotation Period</span>
                  <span className="text-white font-semibold">{planetData.rotationPeriod}</span>
                </div>
                
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Axial Tilt</span>
                  <span className="text-white font-semibold">{planetData.axialTilt}</span>
                </div>
                
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Orbital Speed</span>
                  <span className="text-white font-semibold">{planetData.orbitalSpeed}</span>
                </div>
                
                <div className="flex justify-between py-3 border-b border-cosmic-accent/20">
                  <span className="text-gray-300">Distance from Sun</span>
                  <span className="text-white font-semibold">{planetData.distanceFromSun}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Atmosphere & Composition */}
          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto mt-8">
            <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-cosmic-accent/20">
              <h3 className="text-2xl font-bold text-white mb-4 font-orbitron">
                🌬️ Atmosphere
              </h3>
              <p className="text-gray-300 leading-relaxed">
                {planetData.atmosphere}
              </p>
            </div>

            <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-cosmic-accent/20">
              <h3 className="text-2xl font-bold text-white mb-4 font-orbitron">
                🪨 Composition
              </h3>
              <p className="text-gray-300 leading-relaxed">
                {planetData.composition}
              </p>
            </div>
          </div>

          {/* Fun Facts */}
          {planetData.funFacts && planetData.funFacts.length > 0 && (
            <div className="mt-8 max-w-6xl mx-auto">
              <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-cosmic-accent/20">
                <h3 className="text-2xl font-bold text-white mb-6 font-orbitron">
                  🌟 Amazing Facts
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {planetData.funFacts.map((fact, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 bg-cosmic-primary/30 rounded-lg">
                      <div className="w-2 h-2 bg-cosmic-accent rounded-full mt-2 flex-shrink-0"></div>
                      <p className="text-gray-300 text-sm leading-relaxed">{fact}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* NASA Missions */}
          {planetData.missions && planetData.missions.length > 0 && (
            <div className="mt-8 max-w-6xl mx-auto">
              <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-cosmic-accent/20">
                <h3 className="text-2xl font-bold text-white mb-6 font-orbitron">
                  🚀 NASA Missions
                </h3>
                <div className="space-y-4">
                  {planetData.missions.map((mission, index) => (
                    <div key={index} className="border-l-4 border-cosmic-accent pl-4 py-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-white font-semibold text-lg">{mission.name}</h4>
                          <p className="text-gray-400 text-sm">
                            {mission.year} • {mission.type}
                          </p>
                        </div>
                        <span className="bg-cosmic-accent/20 text-cosmic-accent px-2 py-1 rounded text-xs font-semibold">
                          {mission.year}
                        </span>
                      </div>
                      <p className="text-gray-300 text-sm mt-2">{mission.achievements}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Notable Features */}
          {planetData.notableFeatures && planetData.notableFeatures.length > 0 && (
            <div className="mt-8 max-w-6xl mx-auto">
              <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-cosmic-accent/20">
                <h3 className="text-2xl font-bold text-white mb-6 font-orbitron">
                  🏔️ Notable Features
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {planetData.notableFeatures.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-3 p-3 bg-cosmic-primary/30 rounded-lg">
                      <div className="w-2 h-2 bg-cosmic-accent rounded-full flex-shrink-0"></div>
                      <span className="text-gray-300">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* NASA Images Section */}
          {planetData.images && planetData.images.length > 0 && (
            <div className="mt-12">
              <h2 className="text-3xl font-bold text-white mb-8 text-center font-orbitron">
                📸 NASA Imagery
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {planetData.images.slice(0, 9).map((image, index) => (
                  <div key={index} className="bg-cosmic-secondary/50 rounded-2xl p-4 backdrop-blur-md border border-cosmic-accent/20 hover:border-cosmic-accent/50 transition-all duration-300">
                    <img 
                      src={image.links?.[0]?.href || 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06'} 
                      alt={image.data?.[0]?.title || `NASA ${name} image`}
                      className="w-full h-48 object-cover rounded-lg mb-3"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06';
                      }}
                    />
                    <p className="text-gray-300 text-sm font-semibold mb-1">
                      {image.data?.[0]?.title || `NASA ${name} Image`}
                    </p>
                    {image.data?.[0]?.date_created && (
                      <p className="text-gray-500 text-xs">
                        {new Date(image.data[0].date_created).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PlanetPage;