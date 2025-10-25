import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNasaData } from '../hooks/useNasaData';
import LoadingSpinner from '../components/ui/LoadingSpinner';

// Enhanced ImageWithFallback with multiple fallbacks
const ImageWithFallback = ({ src, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [loading, setLoading] = useState(true);
  
  // Only use Unsplash as fallback - they never get removed
  const unsplashFallbacks = [
    "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
    "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
  ];

  const handleError = () => {
    console.log(`NASA image unavailable: ${imgSrc}`);
    
    // If NASA image fails, use Unsplash fallback
    const fallback = unsplashFallbacks[0];
    console.log(`Using Unsplash fallback: ${fallback}`);
    setImgSrc(fallback);
  };

  const handleLoad = () => {
    console.log(`Image loaded successfully: ${imgSrc}`);
    setLoading(false);
  };

  return (
    <div className="relative">
      <img 
        src={imgSrc}
        alt={alt}
        className={className}
        crossOrigin="anonymous"
        onLoad={handleLoad}
        onError={handleError}
      />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-cosmic-primary/80 rounded-xl">
          <div className="text-cosmic-accent text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cosmic-accent mx-auto mb-2"></div>
            Loading Today's Space Image...
          </div>
        </div>
      )}
    </div>
  );
};

const LandingPage = () => {
  const { data: apod, loading, error } = useNasaData('apod');

   console.log('=== STATE DEBUG ===');
  console.log('Loading:', loading);
  console.log('Error:', error); 
  console.log('Has Data:', !!apod);
  console.log('Data:', apod);
  
  return (
    <div className="min-h-screen cosmic-bg pt-20">
      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black/50 z-10"></div>
        
        {/* Animated stars background */}
        <div className="absolute inset-0">
          {[...Array(100)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                opacity: Math.random() * 0.7 + 0.3,
              }}
            />
          ))}
        </div>

        <div className="relative z-20 text-center text-white px-6">
          <h1 className="text-6xl md:text-8xl font-bold mb-6 font-orbitron bg-gradient-to-r from-cosmic-accent to-purple-500 bg-clip-text text-transparent">
            COSMIC EXPLORER
          </h1>

          <p className="text-xl md:text-2xl mb-8 max-w-3xl mx-auto text-gray-300">
            Journey through our solar system and beyond with real NASA data. 
            Explore planets, track asteroids, and discover the wonders of deep space.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/solar-system" 
              className="bg-cosmic-accent hover:bg-blue-500 text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all transform hover:scale-105"
            >
              Explore Solar System
            </Link>
            <Link 
              to="/dashboard" 
              className="border-2 border-cosmic-accent text-cosmic-accent hover:bg-cosmic-accent hover:text-white px-8 py-4 rounded-lg text-lg font-semibold transition-all"
            >
              Live Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* APOD Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold text-center mb-12 text-white font-orbitron">
            Astronomy Picture of the Day
          </h2>
          
          {loading && (
            <div className="text-center">
              <LoadingSpinner />
              <p className="text-cosmic-accent mt-4">Waking up backend... This may take 10-30 seconds</p>
              <p className="text-gray-400 text-sm mt-2">Free tier backends sleep after inactivity</p>
            </div>
          )}
          
          {error && (
            <div className="text-center bg-red-900/20 border border-red-500/50 rounded-xl p-8 max-w-2xl mx-auto">
              <p className="text-red-400 text-lg mb-3">🚀 Backend Connection Issue</p>
              <p className="text-gray-300 mb-4">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="bg-cosmic-accent hover:bg-blue-500 text-white px-6 py-3 rounded-lg transition-colors font-semibold"
              >
                Retry Connection
              </button>
            </div>
          )}
          
          {apod && (
            <div className="bg-cosmic-secondary/50 rounded-2xl p-8 backdrop-blur-md border border-cosmic-accent/20">
              <div className="grid md:grid-cols-2 gap-8 items-center">
                <div>
                  {/* SIMPLIFIED USAGE - no fallbackSrc needed */}
                  <ImageWithFallback
                    src={apod.url}
                    alt={apod.title}
                    className="w-full h-80 object-cover rounded-xl shadow-2xl"
                  />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white mb-4">{apod.title}</h3>
                  <p className="text-gray-300 mb-4">{apod.explanation}</p>
                  <p className="text-cosmic-accent font-semibold">
                    Date: {apod.date}
                  </p>
                  {apod.copyright && (
                    <p className="text-gray-400 text-sm mt-2">
                      Credit: {apod.copyright}
                    </p>
                  )}
                  {/* Show note if using fallback */}
                  {apod.note && (
                    <p className="text-yellow-400 text-sm mt-2">
                      ⚠️ {apod.note}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-6 bg-cosmic-secondary/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-4xl font-bold text-center mb-16 text-white font-orbitron">
            Explore the Cosmos
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: '3D Solar System',
                description: 'Navigate through our solar system in immersive 3D',
                icon: '🪐',
                link: '/solar-system'
              },
              {
                title: 'Live Dashboard', 
                description: 'Real-time space weather, asteroids, and mission data',
                icon: '📊',
                link: '/dashboard'
              },
              {
                title: 'Deep Space',
                description: 'Discover exoplanets, nebulae, and distant galaxies',
                icon: '🔭',
                link: '/deep-space'
              }
            ].map((feature, index) => (
              <Link 
                key={index}
                to={feature.link}
                className="bg-cosmic-primary/50 p-8 rounded-2xl border border-cosmic-accent/20 hover:border-cosmic-accent/50 transition-all group hover:transform hover:scale-105"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-gray-300">{feature.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;