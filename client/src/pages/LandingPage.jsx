import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNasaData } from '../hooks/useNasaData';
import { proxiedImage } from '../utils/nasaApi';
import LoadingSpinner from '../components/ui/LoadingSpinner';

// Enhanced ImageWithFallback with mobile optimizations
const ImageWithFallback = ({ src, alt, className }) => {
  const [imgSrc, setImgSrc] = useState(src);
  const [triedProxy, setTriedProxy] = useState(false);
  const [loading, setLoading] = useState(true);

  // Last resort only. These are generic space photos, so falling back to them
  // leaves the caption describing something the picture does not show.
  const unsplashFallbacks = [
    "https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
  ];

  // Reset when the source changes, otherwise a new APOD keeps the old fallback.
  useEffect(() => {
    setImgSrc(src);
    setTriedProxy(false);
    setLoading(true);
  }, [src]);

  const handleError = () => {
    // Try the backend proxy before giving up on showing the real picture.
    if (!triedProxy && src) {
      setTriedProxy(true);
      setImgSrc(proxiedImage(src));
      return;
    }
    setImgSrc(unsplashFallbacks[0]);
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
        onLoad={handleLoad}
        onError={handleError}
        loading="lazy" // Lazy loading for mobile
      />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-cosmic-primary/80 rounded-xl">
          <div className="text-cosmic-accent text-center">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-cosmic-accent mx-auto mb-2"></div>
            <span className="text-sm">Loading Image...</span>
          </div>
        </div>
      )}
    </div>
  );
};

const LandingPage = () => {
  const { data: apod, loading, error } = useNasaData('apod');
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile on component mount
  React.useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  console.log('=== STATE DEBUG ===');
  console.log('Loading:', loading);
  console.log('Error:', error); 
  console.log('Has Data:', !!apod);
  console.log('Data:', apod);
  
  return (
    <div className="min-h-screen cosmic-bg pt-16 md:pt-20">
      {/* Mobile-optimized styles */}
      <style>
        {`
          .touch-button {
            min-height: 44px;
            min-width: 44px;
          }
          .mobile-text-shadow {
            text-shadow: 0 2px 4px rgba(0,0,0,0.5);
          }
        `}
      </style>

      {/* Hero Section - Mobile Optimized */}
      <section className="relative h-[70vh] md:h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black/50 z-10"></div>
        
        {/* Optimized stars background for mobile */}
        <div className="absolute inset-0">
          {[...Array(isMobile ? 50 : 100)].map((_, i) => (
            <div
              key={i}
              className="absolute bg-white rounded-full animate-pulse"
              style={{
                width: isMobile ? '2px' : '3px',
                height: isMobile ? '2px' : '3px',
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                opacity: Math.random() * 0.7 + 0.3,
              }}
            />
          ))}
        </div>

        <div className="relative z-20 text-center text-white px-4 md:px-6 w-full max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl lg:text-8xl font-bold mb-4 md:mb-6 font-orbitron bg-gradient-to-r from-cosmic-accent to-purple-500 bg-clip-text text-transparent mobile-text-shadow">
            {isMobile ? 'COSMIC' : 'COSMIC EXPLORER'}
          </h1>

          <p className="text-lg md:text-xl lg:text-2xl mb-6 md:mb-8 mx-auto text-gray-300 px-2 mobile-text-shadow leading-relaxed">
            {isMobile 
              ? 'Explore our solar system with real NASA data' 
              : 'Journey through our solar system and beyond with real NASA data. Explore planets, track asteroids, and discover space wonders.'
            }
          </p>
          
          <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center px-4">
            <Link 
              to="/solar-system" 
              className="bg-cosmic-accent hover:bg-blue-500 text-white px-6 md:px-8 py-3 md:py-4 rounded-lg text-base md:text-lg font-semibold transition-all transform hover:scale-105 touch-button text-center"
            >
              {isMobile ? 'Explore 3D' : 'Explore Solar System'}
            </Link>
            <Link 
              to="/dashboard" 
              className="border-2 border-cosmic-accent text-cosmic-accent hover:bg-cosmic-accent hover:text-white px-6 md:px-8 py-3 md:py-4 rounded-lg text-base md:text-lg font-semibold transition-all touch-button text-center"
            >
              {isMobile ? 'Live Data' : 'Live Dashboard'}
            </Link>
          </div>
        </div>
      </section>

      {/* APOD Section - Mobile Optimized */}
      <section className="py-12 md:py-20 px-4 md:px-6">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-2xl md:text-4xl font-bold text-center mb-8 md:mb-12 text-white font-orbitron mobile-text-shadow">
            Astronomy Picture of the Day
          </h2>
          
          {loading && (
            <div className="text-center bg-cosmic-secondary/30 rounded-2xl p-6 md:p-8">
              <LoadingSpinner size={isMobile ? 'medium' : 'large'} />
              <p className="text-cosmic-accent mt-3 md:mt-4 text-sm md:text-base">
                Waking up backend... This may take 10-30 seconds
              </p>
              <p className="text-gray-400 text-xs md:text-sm mt-1 md:mt-2">
                Free tier backends sleep after inactivity
              </p>
            </div>
          )}
          
          {error && (
            <div className="text-center bg-red-900/20 border border-red-500/50 rounded-xl p-6 md:p-8 max-w-2xl mx-auto">
              <p className="text-red-400 text-base md:text-lg mb-3">🚀 Backend Connection Issue</p>
              <p className="text-gray-300 mb-4 text-sm md:text-base">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="bg-cosmic-accent hover:bg-blue-500 text-white px-6 py-3 rounded-lg transition-colors font-semibold touch-button"
              >
                Retry Connection
              </button>
            </div>
          )}
          
          {apod && (
            <div className="bg-cosmic-secondary/50 rounded-2xl p-4 md:p-8 backdrop-blur-md border border-cosmic-accent/20">
              <div className="flex flex-col md:grid md:grid-cols-2 gap-6 md:gap-8 items-center">
                <div className="w-full">
                  <ImageWithFallback
                    src={apod.url}
                    alt={apod.title}
                    className="w-full h-48 md:h-80 object-cover rounded-xl shadow-2xl"
                    isMobile={isMobile}
                  />
                </div>
                <div className="w-full">
                  <h3 className="text-xl md:text-2xl font-bold text-white mb-3 md:mb-4 leading-tight">
                    {apod.title}
                  </h3>
                  <p className="text-gray-300 mb-3 md:mb-4 text-sm md:text-base leading-relaxed line-clamp-5 md:line-clamp-none">
                    {isMobile && apod.explanation.length > 200 
                      ? `${apod.explanation.substring(0, 200)}...` 
                      : apod.explanation
                    }
                  </p>
                  <div className="space-y-2">
                    <p className="text-cosmic-accent font-semibold text-sm md:text-base">
                      Date: {apod.date}
                    </p>
                    {apod.copyright && (
                      <p className="text-gray-400 text-xs md:text-sm">
                        Credit: {apod.copyright}
                      </p>
                    )}
                    {/* Show note if using fallback */}
                    {apod.note && (
                      <p className="text-yellow-400 text-xs md:text-sm">
                        ⚠️ {apod.note}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section - Mobile Optimized */}
      <section className="py-12 md:py-20 px-4 md:px-6 bg-cosmic-secondary/30">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-2xl md:text-4xl font-bold text-center mb-8 md:mb-16 text-white font-orbitron mobile-text-shadow">
            Explore the Cosmos
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8">
            {[
              {
                title: isMobile ? '3D Solar System' : '3D Solar System',
                description: isMobile ? 'Navigate our solar system in 3D' : 'Navigate through our solar system in immersive 3D',

                link: '/solar-system'
              },
              {
                title: isMobile ? 'Live Dashboard' : 'Live Dashboard', 
                description: isMobile ? 'Real-time space data' : 'Real-time space weather, asteroids, and mission data',
  
                link: '/dashboard'
              },
              {
                title: isMobile ? 'Deep Space' : 'Deep Space',
                description: isMobile ? 'Discover distant galaxies' : 'Discover exoplanets, nebulae, and distant galaxies',

                link: '/deep-space'
              }
            ].map((feature, index) => (
              <Link 
                key={index}
                to={feature.link}
                className="bg-cosmic-primary/50 p-4 md:p-8 rounded-2xl border border-cosmic-accent/20 hover:border-cosmic-accent/50 transition-all group hover:transform hover:scale-105 touch-button min-h-[140px] md:min-h-0 flex flex-col justify-center"
              >
                <div className="text-3xl md:text-4xl mb-3 md:mb-4 text-center">{feature.icon}</div>
                <h3 className="text-lg md:text-xl font-bold text-white mb-2 md:mb-3 text-center">{feature.title}</h3>
                <p className="text-gray-300 text-sm md:text-base text-center">{feature.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;