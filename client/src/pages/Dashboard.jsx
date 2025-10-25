import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNasaData } from '../hooks/useNasaData';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import DataCard from '../components/dashboard/DataCard';

const Dashboard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [apiStatus, setApiStatus] = useState({});
  const [isMobile, setIsMobile] = useState(false);
  
  // Real-time data hooks
  const { data: neoData, loading: neoLoading, error: neoError } = useNasaData('neo');
  const { data: spaceWeather, loading: weatherLoading, error: weatherError } = useNasaData('space-weather');
  const { data: earthData, loading: earthLoading, error: earthError } = useNasaData('earth');
  const { data: apodData, loading: apodLoading, error: apodError } = useNasaData('apod');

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

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Monitor API status
  useEffect(() => {
    setApiStatus({
      earth: !earthError && earthData,
      apod: !apodError && apodData,
      neo: !neoError && neoData,
      spaceWeather: !weatherError && spaceWeather
    });
  }, [earthError, apodError, neoError, weatherError, earthData, apodData, neoData, spaceWeather]);

  const activeAlerts = spaceWeather?.filter(event => {
    const eventTime = new Date(event.startTime);
    const daysAgo = (currentTime - eventTime) / (1000 * 60 * 60 * 24);
    return daysAgo < 7;
  }) || [];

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

      {/* Mission Control Header - Mobile Optimized */}
      <div className="container mx-auto px-4 md:px-6 py-4 md:py-8">
        <div className="text-center mb-6 md:mb-8">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white font-orbitron mb-3 md:mb-4">
            {'MISSION CONTROL'}
          </h1>
          <p className="text-gray-300 text-base md:text-xl">
            {isMobile ? 'Live Space Data' : 'Live Space Data & NASA Operations'}
          </p>
          <div className="text-cosmic-accent font-mono mt-2 text-sm md:text-base">
            {isMobile 
              ? currentTime.toLocaleTimeString() 
              : currentTime.toUTCString()
            }
          </div>
          
          {/* API Status Indicator - Mobile Compact */}
          <div className="flex justify-center gap-2 md:gap-4 mt-3 md:mt-4 flex-wrap">
            <div className={`text-xs md:text-sm px-2 md:px-3 py-1 rounded-full ${
              apiStatus.earth ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
            }`}>
              Earth: {isMobile ? (apiStatus.earth ? 'Live' : 'FB') : (apiStatus.earth ? 'Live' : 'Fallback')}
            </div>
            <div className={`text-xs md:text-sm px-2 md:px-3 py-1 rounded-full ${
              apiStatus.apod ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
            }`}>
              Photo: {isMobile ? (apiStatus.apod ? 'Live' : 'FB') : (apiStatus.apod ? 'Live' : 'Fallback')}
            </div>
            <div className={`text-xs md:text-sm px-2 md:px-3 py-1 rounded-full ${
              apiStatus.neo ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              Object: {isMobile ? (apiStatus.neo ? 'Live' : 'Off') : (apiStatus.neo ? 'Live' : 'Offline')}
            </div>
            <div className={`text-xs md:text-sm px-2 md:px-3 py-1 rounded-full ${
              apiStatus.spaceWeather ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              Weather: {isMobile ? (apiStatus.spaceWeather ? 'Live' : 'Off') : (apiStatus.spaceWeather ? 'Live' : 'Offline')}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 max-w-7xl mx-auto mobile-scroll">
          
          {/* Live Earth Imagery - Mobile Optimized */}
          <DataCard
            title="Live Earth View"
            subtitle={apiStatus.earth 
              ? (isMobile ? "DSCOVR • Live" : "DSCOVR EPIC Camera • Live") 
              : (isMobile ? "DSCOVR • Enhanced" : "DSCOVR EPIC Camera • Enhanced Fallback")
            }
            loading={earthLoading}
            error={earthError}
            className="xl:col-span-2"
          >
            <div className="text-center">
              {earthData && earthData[0] ? (
                <>
                  <div className="relative">
                    <img 
                      src={earthData[0].imageUrl || earthData[0].thumbnailUrl} 
                      alt={earthData[0].caption}
                      className="w-full h-48 md:h-64 object-cover rounded-lg mb-3 md:mb-4"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                      }}
                      loading="lazy"
                    />
                    {!apiStatus.earth && (
                      <div className="absolute top-2 right-2 bg-yellow-500/90 text-yellow-900 text-xs px-2 py-1 rounded">
                        {isMobile ? 'FB' : 'Fallback'}
                      </div>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">
                    {isMobile && earthData[0].caption.length > 100 
                      ? `${earthData[0].caption.substring(0, 100)}...` 
                      : earthData[0].caption
                    }
                    {earthData[0].service_note && (
                      <span className="text-yellow-400 ml-1">• {earthData[0].service_note}</span>
                    )}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(earthData[0].date).toLocaleDateString()}
                  </p>
                </>
              ) : (
                <div className="py-6 md:py-8">
                  <div className="text-3xl md:text-4xl mb-3 md:mb-4">🌍</div>
                  <p className="text-gray-400 text-sm md:text-base">Earth imagery unavailable</p>
                  <p className="text-gray-500 text-xs md:text-sm mt-1 md:mt-2">EPIC API experiencing issues</p>
                </div>
              )}
            </div>
          </DataCard>

          {/* Space Weather Alerts - Mobile Optimized */}
          <DataCard
            title="Space Weather"
            subtitle={isMobile ? "Solar Activity" : "Solar Flares & Activity"}
            loading={weatherLoading}
            error={weatherError}
          >
            <div className="space-y-2 md:space-y-3">
              {weatherError ? (
                <div className="text-center py-3 md:py-4">
                  <div className="text-xl md:text-2xl mb-2">🔧</div>
                  <p className="text-gray-400 text-sm md:text-base">Weather data unavailable</p>
                  <p className="text-gray-500 text-xs md:text-sm mt-1 md:mt-2">Check back later for updates</p>
                </div>
              ) : activeAlerts.length > 0 ? (
                activeAlerts.slice(0, isMobile ? 3 : 4).map((alert, index) => (
                  <div key={index} className="p-2 md:p-3 bg-red-900/20 rounded-lg border border-red-500/30 hover:bg-red-900/30 transition-colors touch-button">
                    <div className="flex justify-between items-start mb-1 md:mb-2">
                      <span className="text-red-300 font-semibold text-xs md:text-sm">
                        {alert.flrID || `Solar ${index + 1}`}
                      </span>
                      <span className="text-gray-400 text-xs">
                        {new Date(alert.startTime).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-yellow-300 text-xs md:text-sm font-mono">
                        Class {alert.classType || 'M'}
                      </span>
                      <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded">
                        ⚡ Active
                      </span>
                    </div>
                    {alert.activeRegion && (
                      <p className="text-gray-400 text-xs mt-1 md:mt-2">
                        Region: {alert.activeRegion}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-4 md:py-6">
                  <div className="text-3xl md:text-4xl mb-2 md:mb-3">🌤️</div>
                  <p className="text-gray-400 text-sm md:text-base">Quiet space weather</p>
                  <p className="text-gray-500 text-xs md:text-sm mt-1 md:mt-2">No significant solar activity</p>
                  <div className="mt-3 md:mt-4 p-2 md:p-3 bg-green-900/20 rounded-lg border border-green-500/30">
                    <p className="text-green-300 text-xs md:text-sm">All systems nominal</p>
                    <p className="text-green-400 text-xs mt-1">Solar conditions stable</p>
                  </div>
                </div>
              )}
            </div>
          </DataCard>

          {/* Near Earth Objects - Mobile Optimized */}
          <DataCard
            title="Close Approaches"
            subtitle={isMobile ? "Near Earth Objects" : "Near Earth Objects Tracking"}
            loading={neoLoading}
            error={neoError}
          >
            {neoError ? (
              <div className="text-center py-3 md:py-4">
                <div className="text-xl md:text-2xl mb-2">📡</div>
                <p className="text-gray-400 text-sm md:text-base">Asteroid data unavailable</p>
                <p className="text-gray-500 text-xs md:text-sm mt-1 md:mt-2">Using cached information</p>
              </div>
            ) : neoData && neoData.near_earth_objects ? (
              <div className="space-y-2 md:space-y-3">
                {Object.values(neoData.near_earth_objects)
                  .flat()
                  .slice(0, isMobile ? 3 : 5)
                  .map((neo, index) => (
                    <div key={index} className="p-2 md:p-3 bg-yellow-900/20 rounded-lg border border-yellow-500/30 hover:bg-yellow-900/30 transition-colors touch-button">
                      <div className="flex justify-between items-start mb-1 md:mb-2">
                        <span className="text-yellow-300 font-semibold text-xs md:text-sm">
                          {isMobile && neo.name?.length > 15 
                            ? neo.name.substring(0, 15) + '...' 
                            : neo.name?.length > 20 
                              ? neo.name.substring(0, 20) + '...' 
                              : neo.name
                          }
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          neo.is_potentially_hazardous_asteroid 
                            ? 'bg-red-500/20 text-red-300' 
                            : 'bg-green-500/20 text-green-300'
                        }`}>
                          {neo.is_potentially_hazardous_asteroid ? '⚠️' : '✅'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-1 md:gap-2 text-xs">
                        <div className="text-gray-400">Size:</div>
                        <div className="text-gray-300 text-right">
                          ~{Math.round(neo.estimated_diameter?.meters?.estimated_diameter_max || 0)}m
                        </div>
                        
                        <div className="text-gray-400">Speed:</div>
                        <div className="text-gray-300 text-right">
                          {parseFloat(neo.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0).toFixed(1)} km/s
                        </div>
                        
                        <div className="text-gray-400">Distance:</div>
                        <div className="text-gray-300 text-right">
                          {parseFloat(neo.close_approach_data?.[0]?.miss_distance?.lunar || 0).toFixed(1)} LD
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-4 md:py-6">
                <div className="text-2xl md:text-3xl mb-2 md:mb-3">🛰️</div>
                <p className="text-gray-400 text-sm md:text-base">Monitoring NEOs</p>
                <p className="text-gray-500 text-xs md:text-sm mt-1 md:mt-2">Tracking celestial bodies</p>
              </div>
            )}
          </DataCard>

          {/* Astronomy Picture of the Day - Mobile Optimized */}
          <DataCard
            title="Cosmic Photo"
            subtitle={apiStatus.apod 
              ? (isMobile ? "NASA APOD • Live" : "NASA Astronomy Picture • Live") 
              : (isMobile ? "NASA APOD • Enhanced" : "NASA Astronomy Picture • Enhanced Fallback")
            } 
            loading={apodLoading}
            error={apodError}
            className="xl:col-span-2"
          >
            {apodData ? (
              <div className="flex flex-col md:flex-row gap-3 md:gap-4">
                <div className="relative flex-shrink-0">
                  <img 
                    src={apodData.url} 
                    alt={apodData.title}
                    className="w-full md:w-64 h-40 md:h-48 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
                    }}
                    loading="lazy"
                  />
                  {!apiStatus.apod && (
                    <div className="absolute top-2 right-2 bg-yellow-500/90 text-yellow-900 text-xs px-2 py-1 rounded">
                      {isMobile ? 'FB' : 'Fallback'}
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-white font-semibold mb-2 text-sm md:text-base leading-tight">
                    {apodData.title}
                  </h4>
                  <p className="text-gray-300 text-xs md:text-sm line-clamp-4 md:line-clamp-5 leading-relaxed">
                    {isMobile && apodData.explanation.length > 200 
                      ? `${apodData.explanation.substring(0, 200)}...` 
                      : apodData.explanation
                    }
                  </p>
                  <div className="flex justify-between items-center mt-2 md:mt-3">
                    {apodData.copyright && (
                      <p className="text-gray-400 text-xs">© {apodData.copyright}</p>
                    )}
                    <p className="text-gray-500 text-xs">{apodData.date}</p>
                  </div>
                  {apodData.service_note && (
                    <p className="text-yellow-400 text-xs mt-1 md:mt-2">{apodData.service_note}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-6 md:py-8">
                <div className="text-3xl md:text-4xl mb-3 md:mb-4">🌌</div>
                <p className="text-gray-400 text-sm md:text-base">Cosmic photo loading...</p>
              </div>
            )}
          </DataCard>

          {/* Active Missions Status - Mobile Optimized */}
          <DataCard
            title="Active Missions"
            subtitle={isMobile ? "NASA Operations" : "NASA Current Operations"}
          >
            <div className="space-y-2 md:space-y-3">
              {[
                { 
                  name: isMobile ? "Perseverance" : "Perseverance Rover", 
                  status: "🔴 Active", 
                  location: "Mars", 
                  lastUpdate: "2h ago",
                  details: isMobile ? "Jezero Crater" : "Collecting samples in Jezero Crater"
                },
                { 
                  name: isMobile ? "Webb Telescope" : "James Webb Telescope", 
                  status: "🟢 Nominal", 
                  location: "L2 Point", 
                  lastUpdate: "1d ago",
                  details: isMobile ? "Exoplanet study" : "Studying exoplanet atmospheres"
                },
                { 
                  name: isMobile ? "ISS" : "International Space Station", 
                  status: "🟢 Crewed", 
                  location: "LEO", 
                  lastUpdate: "Live",
                  details: isMobile ? "7 crew members" : "7 crew members onboard"
                },
                { 
                  name: isMobile ? "Juno" : "Juno Orbiter", 
                  status: "🟡 Extended", 
                  location: "Jupiter", 
                  lastUpdate: "1w ago",
                  details: isMobile ? "Magnetosphere" : "Studying Jupiter's magnetosphere"
                },
                ...(isMobile ? [] : [{
                  name: "Psyche Mission", 
                  status: "🟢 En Route", 
                  location: "Asteroid", 
                  lastUpdate: "2 days ago",
                  details: "Journey to metal asteroid Psyche"
                }])
              ].map((mission, index) => (
                <div key={index} className="p-2 md:p-3 bg-blue-900/20 rounded-lg border border-blue-500/30 hover:bg-blue-900/30 transition-colors touch-button">
                  <div className="flex justify-between items-start mb-1 md:mb-2">
                    <div>
                      <div className="text-white text-sm font-semibold">{mission.name}</div>
                      <div className="text-gray-400 text-xs">{mission.location}</div>
                    </div>
                    <span className="text-xs bg-gray-700/50 px-2 py-1 rounded">
                      {mission.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300 text-xs">{mission.details}</span>
                    <span className="text-gray-500 text-xs">{mission.lastUpdate}</span>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>

          {/* Space Stats - Mobile Optimized */}
          <DataCard
            title="Cosmic Stats"
            subtitle={isMobile ? "Space Data" : "Real-time Space Data"}
          >
            <div className="space-y-3 md:space-y-4">
              <div className="flex justify-between items-center p-2 md:p-3 bg-purple-900/20 rounded-lg border border-purple-500/30">
                <div className="text-purple-300 text-sm">🌠 Exoplanets</div>
                <div className="text-white font-bold text-sm md:text-base">5,612</div>
              </div>
              <div className="flex justify-between items-center p-2 md:p-3 bg-indigo-900/20 rounded-lg border border-indigo-500/30">
                <div className="text-indigo-300 text-sm">🛰️ Satellites</div>
                <div className="text-white font-bold text-sm md:text-base">8,261</div>
              </div>
              <div className="flex justify-between items-center p-2 md:p-3 bg-pink-900/20 rounded-lg border border-pink-500/30">
                <div className="text-pink-300 text-sm">☄️ NEOs</div>
                <div className="text-white font-bold text-sm md:text-base">{neoData?.element_count || '35,182'}</div>
              </div>
              <div className="flex justify-between items-center p-2 md:p-3 bg-teal-900/20 rounded-lg border border-teal-500/30">
                <div className="text-teal-300 text-sm">⭐ Galaxies</div>
                <div className="text-white font-bold text-sm md:text-base">2T+</div>
              </div>
            </div>
          </DataCard>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;