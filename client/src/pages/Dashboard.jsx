import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useNasaData } from '../hooks/useNasaData';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import DataCard from '../components/dashboard/DataCard';

const Dashboard = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [apiStatus, setApiStatus] = useState({});
  
  // Real-time data hooks
  const { data: neoData, loading: neoLoading, error: neoError } = useNasaData('neo');
  const { data: spaceWeather, loading: weatherLoading, error: weatherError } = useNasaData('space-weather');
  const { data: earthData, loading: earthLoading, error: earthError } = useNasaData('earth');
  const { data: apodData, loading: apodLoading, error: apodError } = useNasaData('apod');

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
    <div className="min-h-screen cosmic-bg pt-20">
      {/* Mission Control Header */}
      <div className="container mx-auto px-6 py-8">
        <div className="text-center mb-8">
          <h1 className="text-5xl md:text-6xl font-bold text-white font-orbitron mb-4">
            🛰️ MISSION CONTROL
          </h1>
          <p className="text-gray-300 text-xl">
            Live Space Data & NASA Operations
          </p>
          <div className="text-cosmic-accent font-mono mt-2">
            {currentTime.toUTCString()}
          </div>
          
          {/* API Status Indicator */}
          <div className="flex justify-center gap-4 mt-4 flex-wrap">
            <div className={`text-sm px-3 py-1 rounded-full ${
              apiStatus.earth ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
            }`}>
              🌍 Earth: {apiStatus.earth ? 'Live' : 'Fallback'}
            </div>
            <div className={`text-sm px-3 py-1 rounded-full ${
              apiStatus.apod ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
            }`}>
              📸 APOD: {apiStatus.apod ? 'Live' : 'Fallback'}
            </div>
            <div className={`text-sm px-3 py-1 rounded-full ${
              apiStatus.neo ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              ☄️ NEO: {apiStatus.neo ? 'Live' : 'Offline'}
            </div>
            <div className={`text-sm px-3 py-1 rounded-full ${
              apiStatus.spaceWeather ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
            }`}>
              ⚡ Space Weather: {apiStatus.spaceWeather ? 'Live' : 'Offline'}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-6 max-w-7xl mx-auto">
          
          {/* Live Earth Imagery */}
          <DataCard
            title="🌍 Live Earth View"
            subtitle={apiStatus.earth ? "DSCOVR EPIC Camera • Live" : "DSCOVR EPIC Camera • Enhanced Fallback"}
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
                      className="w-full h-64 object-cover rounded-lg mb-4"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';
                      }}
                    />
                    {!apiStatus.earth && (
                      <div className="absolute top-2 right-2 bg-yellow-500/90 text-yellow-900 text-xs px-2 py-1 rounded">
                        Fallback Mode
                      </div>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm">
                    {earthData[0].caption}
                    {earthData[0].service_note && (
                      <span className="text-yellow-400 ml-2">• {earthData[0].service_note}</span>
                    )}
                  </p>
                  <p className="text-gray-500 text-xs mt-1">
                    {new Date(earthData[0].date).toLocaleDateString()}
                  </p>
                </>
              ) : (
                <div className="py-8">
                  <div className="text-4xl mb-4">🌍</div>
                  <p className="text-gray-400">Earth imagery currently unavailable</p>
                  <p className="text-gray-500 text-sm mt-2">NASA's EPIC API is experiencing issues</p>
                </div>
              )}
            </div>
          </DataCard>

          {/* Space Weather Alerts */}
          <DataCard
            title="⚠️ Space Weather"
            subtitle="Solar Flares & Activity"
            loading={weatherLoading}
            error={weatherError}
          >
            <div className="space-y-3">
              {weatherError ? (
                <div className="text-center py-4">
                  <div className="text-2xl mb-2">🔧</div>
                  <p className="text-gray-400">Space weather data temporarily unavailable</p>
                  <p className="text-gray-500 text-sm mt-2">Check back later for solar activity updates</p>
                </div>
              ) : activeAlerts.length > 0 ? (
                activeAlerts.slice(0, 4).map((alert, index) => (
                  <div key={index} className="p-3 bg-red-900/20 rounded-lg border border-red-500/30 hover:bg-red-900/30 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-red-300 font-semibold text-sm">{alert.flrID || `Solar Flare ${index + 1}`}</span>
                      <span className="text-gray-400 text-xs">
                        {new Date(alert.startTime).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-yellow-300 text-sm font-mono">
                        Class {alert.classType || 'M'}
                      </span>
                      <span className="text-xs bg-red-500/20 text-red-300 px-2 py-1 rounded">
                        ⚡ Active
                      </span>
                    </div>
                    {alert.activeRegion && (
                      <p className="text-gray-400 text-xs mt-2">
                        Region: {alert.activeRegion}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-6">
                  <div className="text-4xl mb-3">🌤️</div>
                  <p className="text-gray-400">Quiet space weather</p>
                  <p className="text-gray-500 text-sm mt-2">No significant solar activity detected</p>
                  <div className="mt-4 p-3 bg-green-900/20 rounded-lg border border-green-500/30">
                    <p className="text-green-300 text-sm">All systems nominal</p>
                    <p className="text-green-400 text-xs mt-1">Solar conditions stable</p>
                  </div>
                </div>
              )}
            </div>
          </DataCard>

          {/* Near Earth Objects */}
          <DataCard
            title="☄️ Close Approaches"
            subtitle="Near Earth Objects"
            loading={neoLoading}
            error={neoError}
          >
            {neoError ? (
              <div className="text-center py-4">
                <div className="text-2xl mb-2">📡</div>
                <p className="text-gray-400">Asteroid data temporarily unavailable</p>
                <p className="text-gray-500 text-sm mt-2">Using cached tracking information</p>
              </div>
            ) : neoData && neoData.near_earth_objects ? (
              <div className="space-y-3">
                {Object.values(neoData.near_earth_objects)
                  .flat()
                  .slice(0, 5)
                  .map((neo, index) => (
                    <div key={index} className="p-3 bg-yellow-900/20 rounded-lg border border-yellow-500/30 hover:bg-yellow-900/30 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-yellow-300 font-semibold text-sm">
                          {neo.name?.length > 20 ? neo.name.substring(0, 20) + '...' : neo.name}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          neo.is_potentially_hazardous_asteroid 
                            ? 'bg-red-500/20 text-red-300' 
                            : 'bg-green-500/20 text-green-300'
                        }`}>
                          {neo.is_potentially_hazardous_asteroid ? '⚠️ Hazardous' : '✅ Safe'}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="text-gray-400">Size:</div>
                        <div className="text-gray-300 text-right">
                          ~{Math.round(neo.estimated_diameter?.meters?.estimated_diameter_max || 0)}m
                        </div>
                        
                        <div className="text-gray-400">Speed:</div>
                        <div className="text-gray-300 text-right">
                          {parseFloat(neo.close_approach_data?.[0]?.relative_velocity?.kilometers_per_second || 0).toFixed(1)} km/s
                        </div>
                        
                        <div className="text-gray-400">Miss Distance:</div>
                        <div className="text-gray-300 text-right">
                          {parseFloat(neo.close_approach_data?.[0]?.miss_distance?.lunar || 0).toFixed(1)} LD
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <div className="text-3xl mb-3">🛰️</div>
                <p className="text-gray-400">Monitoring near-Earth objects</p>
                <p className="text-gray-500 text-sm mt-2">Tracking celestial bodies</p>
              </div>
            )}
          </DataCard>

          {/* Astronomy Picture of the Day */}
          <DataCard
            title="📸 Cosmic Photo of the Day"
            subtitle={apiStatus.apod ? "NASA Astronomy Picture • Live" : "NASA Astronomy Picture • Enhanced Fallback"} 
            loading={apodLoading}
            error={apodError}
            className="xl:col-span-2"
          >
            {apodData ? (
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-shrink-0">
                  <img 
                    src={apodData.url} 
                    alt={apodData.title}
                    className="w-full md:w-64 h-48 object-cover rounded-lg"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80';
                    }}
                  />
                  {!apiStatus.apod && (
                    <div className="absolute top-2 right-2 bg-yellow-500/90 text-yellow-900 text-xs px-2 py-1 rounded">
                      Fallback Mode
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-white font-semibold mb-2">{apodData.title}</h4>
                  <p className="text-gray-300 text-sm line-clamp-5">
                    {apodData.explanation}
                  </p>
                  <div className="flex justify-between items-center mt-3">
                    {apodData.copyright && (
                      <p className="text-gray-400 text-xs">© {apodData.copyright}</p>
                    )}
                    <p className="text-gray-500 text-xs">{apodData.date}</p>
                  </div>
                  {apodData.service_note && (
                    <p className="text-yellow-400 text-xs mt-2">{apodData.service_note}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">🌌</div>
                <p className="text-gray-400">Cosmic photo loading...</p>
              </div>
            )}
          </DataCard>

          {/* Active Missions Status */}
          <DataCard
            title="🚀 Active Missions"
            subtitle="NASA Current Operations"
          >
            <div className="space-y-3">
              {[
                { 
                  name: "Perseverance Rover", 
                  status: "🔴 Active", 
                  location: "Mars", 
                  lastUpdate: "2 hours ago",
                  details: "Collecting samples in Jezero Crater"
                },
                { 
                  name: "James Webb Telescope", 
                  status: "🟢 Nominal", 
                  location: "L2 Point", 
                  lastUpdate: "1 day ago",
                  details: "Studying exoplanet atmospheres"
                },
                { 
                  name: "International Space Station", 
                  status: "🟢 Crewed", 
                  location: "LEO", 
                  lastUpdate: "Live",
                  details: "7 crew members onboard"
                },
                { 
                  name: "Juno Orbiter", 
                  status: "🟡 Extended", 
                  location: "Jupiter", 
                  lastUpdate: "1 week ago",
                  details: "Studying Jupiter's magnetosphere"
                },
                { 
                  name: "Psyche Mission", 
                  status: "🟢 En Route", 
                  location: "Asteroid", 
                  lastUpdate: "2 days ago",
                  details: "Journey to metal asteroid Psyche"
                }
              ].map((mission, index) => (
                <div key={index} className="p-3 bg-blue-900/20 rounded-lg border border-blue-500/30 hover:bg-blue-900/30 transition-colors">
                  <div className="flex justify-between items-start mb-2">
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

          {/* Space Stats */}
          <DataCard
            title="📊 Cosmic Statistics"
            subtitle="Real-time Space Data"
          >
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-purple-900/20 rounded-lg border border-purple-500/30">
                <div className="text-purple-300">🌠 Exoplanets Found</div>
                <div className="text-white font-bold">5,612</div>
              </div>
              <div className="flex justify-between items-center p-3 bg-indigo-900/20 rounded-lg border border-indigo-500/30">
                <div className="text-indigo-300">🛰️ Active Satellites</div>
                <div className="text-white font-bold">8,261</div>
              </div>
              <div className="flex justify-between items-center p-3 bg-pink-900/20 rounded-lg border border-pink-500/30">
                <div className="text-pink-300">☄️ NEOs Tracked</div>
                <div className="text-white font-bold">{neoData?.element_count || '35,182'}</div>
              </div>
              <div className="flex justify-between items-center p-3 bg-teal-900/20 rounded-lg border border-teal-500/30">
                <div className="text-teal-300">⭐ Known Galaxies</div>
                <div className="text-white font-bold">2 Trillion+</div>
              </div>
            </div>
          </DataCard>
        </div>

        {/* Navigation */}
        <div className="flex justify-center gap-4 mt-12">
          <Link 
            to="/solar-system"
            className="bg-cosmic-accent hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors font-semibold"
          >
            🪐 Explore Solar System
          </Link>
          <Link 
            to="/deep-space"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-colors font-semibold"
          >
            🔭 Journey to Deep Space
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;