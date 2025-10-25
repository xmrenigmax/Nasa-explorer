import React, { Suspense, useState, useRef, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars, Float, Sparkles, useProgress, Html } from '@react-three/drei';
import SolarSystem3D from '../components/solar-system/SolarSystem3D';

const SolarSystemExplorer = () => {
  // Load settings from localStorage with defaults
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [showInstructions, setShowInstructions] = useState(() => {
    const saved = localStorage.getItem('solarSystem-showInstructions');
    return saved ? JSON.parse(saved) : true;
  });
  const [cameraMoving, setCameraMoving] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(() => {
    const saved = localStorage.getItem('solarSystem-musicEnabled');
    return saved ? JSON.parse(saved) : false;
  });
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('solarSystem-soundEnabled');
    return saved ? JSON.parse(saved) : true;
  });
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [audioError, setAudioError] = useState(false);
  const [timePaused, setTimePaused] = useState(() => {
    const saved = localStorage.getItem('solarSystem-timePaused');
    return saved ? JSON.parse(saved) : false;
  });
  const [showOrbits, setShowOrbits] = useState(() => {
    const saved = localStorage.getItem('solarSystem-showOrbits');
    return saved ? JSON.parse(saved) : true;
  });
  const [showSidebar, setShowSidebar] = useState(false);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [isHoveringPanel, setIsHoveringPanel] = useState(false);
  const controlsRef = useRef();
  const audioContextRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('solarSystem-showInstructions', JSON.stringify(showInstructions));
  }, [showInstructions]);

  useEffect(() => {
    localStorage.setItem('solarSystem-musicEnabled', JSON.stringify(musicEnabled));
  }, [musicEnabled]);

  useEffect(() => {
    localStorage.setItem('solarSystem-soundEnabled', JSON.stringify(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('solarSystem-timePaused', JSON.stringify(timePaused));
  }, [timePaused]);

  useEffect(() => {
    localStorage.setItem('solarSystem-showOrbits', JSON.stringify(showOrbits));
  }, [showOrbits]);

  // Safe audio initialization
  const initializeAudio = async () => {
    try {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      
      return true;
    } catch (error) {
      console.warn('Audio initialization failed:', error);
      setAudioError(true);
      return false;
    }
  };

  const enableAudio = async () => {
    const success = await initializeAudio();
    if (success) {
      setMusicEnabled(true);
      setAudioError(false);
    }
  };

  const playSound = (type) => {
    if (!soundEnabled || !audioContextRef.current) return;

    try {
      const context = audioContextRef.current;
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      switch (type) {
        case 'planet-select':
          oscillator.frequency.setValueAtTime(440, context.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(880, context.currentTime + 0.3);
          break;
        case 'hover':
          oscillator.frequency.setValueAtTime(220, context.currentTime);
          oscillator.frequency.exponentialRampToValueAtTime(330, context.currentTime + 0.1);
          break;
        default:
          oscillator.frequency.setValueAtTime(330, context.currentTime);
      }

      gainNode.gain.setValueAtTime(0.1, context.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);

      oscillator.start(context.currentTime);
      oscillator.stop(context.currentTime + 0.3);
    } catch (error) {
      console.warn('Sound effect failed:', error);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handlePlanetClick = async (planetName) => {
    setSelectedPlanet(planetName);
    playSound('planet-select');
    setCameraMoving(true);
    
    setTimeout(() => {
      window.location.href = `/planet/${planetName}`;
    }, 2000);
  };

  const handlePlanetHover = (planetName, isHovered) => {
    // Clear any existing timeout
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    if (isHovered) {
      // Set hover immediately for planet feedback
      setHoveredPlanet(planetName);
      playSound('hover');
    } else {
      // Delay hiding the panel to allow moving to it
      hoverTimeoutRef.current = setTimeout(() => {
        if (!isHoveringPanel) {
          setHoveredPlanet(null);
        }
      }, 300);
    }
  };

  const handlePanelHover = (isHovering) => {
    setIsHoveringPanel(isHovering);
    if (!isHovering && !hoveredPlanet) {
      setHoveredPlanet(null);
    }
  };

  const handleSidebarPlanetSelect = (planetName) => {
    setSelectedPlanet(planetName);
    setShowSidebar(false);
    playSound('planet-select');
    setCameraMoving(true);
    
    setTimeout(() => {
      window.location.href = `/planet/${planetName}`;
    }, 2000);
  };

  const handleTimePauseToggle = () => {
    const newTimePaused = !timePaused;
    setTimePaused(newTimePaused);
    
    // Freeze camera rotation when pausing time
    if (controlsRef.current) {
      controlsRef.current.autoRotate = !newTimePaused && !cameraMoving;
    }
  };

  const LoadingScreen = () => {
    const { progress } = useProgress();
    return (
      <Html center>
        <div className="flex flex-col items-center justify-center bg-black/80 backdrop-blur-lg rounded-2xl p-8 border border-cosmic-accent/40">
          <div className="text-4xl mb-4">🌌</div>
          <h2 className="text-2xl font-bold text-white font-orbitron mb-4">
            INITIALIZING SOLAR SYSTEM
          </h2>
          <div className="w-64 h-2 bg-gray-700 rounded-full mb-2">
            <div 
              className="h-full bg-gradient-to-r from-cosmic-accent to-purple-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-cosmic-accent text-sm">
            Loading cosmic data... {Math.round(progress)}%
          </p>
        </div>
      </Html>
    );
  };

  const CosmicBackground = () => (
    <>
      <Stars
        radius={800}
        depth={150}
        count={15000}
        factor={8}
        saturation={0.1}
        fade
        speed={0.5}
      />
      <Sparkles
        count={500}
        scale={[800, 400, 800]}
        size={2}
        speed={0.3}
        color="#4FD0E7"
        opacity={0.3}
      />
      
      {/* Floating asteroids or space debris for immersion */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
        <mesh position={[60, 20, -40]}>
          <sphereGeometry args={[0.3, 8, 6]} />
          <meshBasicMaterial color="#888888" />
        </mesh>
      </Float>
      <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.8}>
        <mesh position={[-70, -15, 50]}>
          <sphereGeometry args={[0.2, 6, 4]} />
          <meshBasicMaterial color="#666666" />
        </mesh>
      </Float>
    </>
  );

  // Planet data for sidebar and hover info
  const planetData = {
    mercury: { name: 'Mercury', description: 'The smallest and innermost planet', facts: ['Closest to the Sun', 'No atmosphere', 'Extreme temperatures'] },
    venus: { name: 'Venus', description: 'Earth\'s sister planet with a toxic atmosphere', facts: ['Hottest planet', 'Thick CO2 atmosphere', 'Volcanoes everywhere'] },
    earth: { name: 'Earth', description: 'Our home planet with perfect conditions for life', facts: ['Only known life', '71% water coverage', 'Protective atmosphere'] },
    mars: { name: 'Mars', description: 'The red planet with potential for life', facts: ['Red iron oxide dust', 'Two small moons', 'Largest volcano'] },
    jupiter: { name: 'Jupiter', description: 'The gas giant with a great red spot', facts: ['Largest planet', '79 known moons', 'Great Red Spot storm'] },
    saturn: { name: 'Saturn', description: 'The ringed beauty of our solar system', facts: ['Spectacular rings', '62 moons', 'Less dense than water'] },
    uranus: { name: 'Uranus', description: 'The ice giant that rotates on its side', facts: ['Tilted 98 degrees', '27 known moons', 'Ice giant'] },
    neptune: { name: 'Neptune', description: 'The windiest planet with supersonic storms', facts: ['Strongest winds', '14 moons', 'Discovered mathematically'] },
    pluto: { name: 'Pluto', description: 'The dwarf planet in the Kuiper Belt', facts: ['Dwarf planet', 'Five moons', 'Icy surface'] }
  };

  return (
    <div className="fixed inset-0 cosmic-bg" style={{ height: '100vh', width: '100vw' }}>
      {/* Global styles */}
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&display=swap');
          
          @keyframes pulse-slow {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.8; }
          }
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          @keyframes slideIn {
            from { transform: translateX(-100%); }
            to { transform: translateX(0); }
          }
          .animate-pulse-slow {
            animation: pulse-slow 3s ease-in-out infinite;
          }
          .animate-float {
            animation: float 6s ease-in-out infinite;
          }
          .animate-slide-in {
            animation: slideIn 0.3s ease-out;
          }
          .cosmic-bg {
            background: radial-gradient(ellipse at center, #0a0a1f 0%, #000000 70%, #1a0f2e 100%);
          }
          .font-orbitron {
            font-family: 'Orbitron', monospace;
          }
          .text-glow {
            text-shadow: 0 0 10px currentColor, 0 0 20px currentColor;
          }
        `}
      </style>

      <Canvas
        camera={{ 
          position: [0, 25, 45], 
          fov: 45,
          near: 0.1,
          far: 2000
        }}
        style={{ 
          background: 'radial-gradient(ellipse at center, #0a0a1f 0%, #000000 70%, #1a0f2e 100%)',
          height: '100vh',
          width: '100vw',
          marginTop: '64px' /* Space for navbar */
        }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance"
        }}
      >
        <Suspense fallback={<LoadingScreen />}>
          {/* Enhanced Lighting */}
          <ambientLight intensity={0.6} color="#4FD0E7" />
          <pointLight position={[0, 0, 0]} intensity={5} color="#ffd700" distance={400} />
          <directionalLight
            position={[50, 50, 25]}
            intensity={0.8}
            color="#4B70DD"
          />
          
          {/* Fog for depth */}
          <fog attach="fog" args={['#000000', 50, 500]} />

          {/* Solar System */}
          <SolarSystem3D 
            onPlanetClick={handlePlanetClick}
            onPlanetHover={handlePlanetHover}
            selectedPlanet={selectedPlanet}
            timePaused={timePaused}
            showOrbits={showOrbits}
          />
          
          {/* Enhanced Controls */}
          <OrbitControls 
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={8}
            maxDistance={300}
            autoRotate={!cameraMoving && !timePaused} // Don't auto-rotate when time is paused
            autoRotateSpeed={0.5}
            rotateSpeed={0.8}
            zoomSpeed={1.2}
            panSpeed={2}
            target={[0, 0, 0]}
            makeDefault
          />
          
          {/* Enhanced Background */}
          <CosmicBackground />
        </Suspense>
      </Canvas>

      {/* Enhanced UI Overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{ marginTop: '64px' }}>
        {/* Animated Top Bar - Adjusted for navbar */}
        <div className="absolute top-0 left-0 right-0 p-6 bg-gradient-to-b from-black/80 via-black/40 to-transparent backdrop-blur-lg">
          <h1 className="text-4xl md:text-6xl font-bold text-center text-white font-orbitron bg-gradient-to-r from-cosmic-accent via-purple-500 to-blue-400 bg-clip-text text-transparent animate-pulse-slow text-glow">
            SOLAR SYSTEM EXPLORER
          </h1>
          <p className="text-lg text-center text-gray-300 mt-3 font-light tracking-wider font-orbitron">
            Navigate our cosmic neighborhood in breathtaking 3D
          </p>
        </div>

        {/* 3D Title Replacement - HTML based */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="text-center animate-float">
            <div className="text-8xl mb-4 opacity-20">🌌</div>
          </div>
        </div>

        {/* Planet Hover Info Panel */}
        {hoveredPlanet && planetData[hoveredPlanet] && (
          <div 
            className="absolute top-32 left-6 bg-black/80 backdrop-blur-xl rounded-2xl p-6 border border-cosmic-accent/30 pointer-events-auto shadow-2xl max-w-sm animate-slide-in"
            onMouseEnter={() => handlePanelHover(true)}
            onMouseLeave={() => handlePanelHover(false)}
          >
            <h3 className="text-2xl font-bold text-white font-orbitron capitalize mb-2">
              {planetData[hoveredPlanet].name}
            </h3>
            <p className="text-gray-300 mb-3">{planetData[hoveredPlanet].description}</p>
            <div className="space-y-1">
              {planetData[hoveredPlanet].facts.map((fact, index) => (
                <div key={index} className="flex items-center text-sm text-cosmic-accent">
                  <span className="w-2 h-2 bg-cosmic-accent rounded-full mr-2"></span>
                  {fact}
                </div>
              ))}
            </div>
            <button 
              onClick={() => handlePlanetClick(hoveredPlanet)}
              className="mt-4 w-full bg-cosmic-accent hover:bg-cosmic-accent/80 text-white py-2 rounded-lg transition-all duration-300 font-semibold font-orbitron"
            >
              Explore {planetData[hoveredPlanet].name}
            </button>
          </div>
        )}

        {/* Enhanced Instructions Panel */}
        {showInstructions && (
          <div className="absolute bottom-6 left-6 right-6 bg-black/80 backdrop-blur-xl rounded-3xl p-8 border border-cosmic-accent/30 pointer-events-auto shadow-2xl transform transition-all duration-500">
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-3xl font-bold text-white font-orbitron bg-gradient-to-r from-cosmic-accent to-purple-500 bg-clip-text text-transparent">
                🚀 Navigation Guide
              </h3>
              <button 
                onClick={() => setShowInstructions(false)}
                className="text-cosmic-accent hover:text-white transition-all duration-300 text-2xl p-2 hover:bg-white/10 rounded-lg"
              >
                ✕
              </button>
            </div>
            <div className="grid md:grid-cols-4 gap-6 text-gray-300">
              {[
                { icon: '🖱️', title: 'Drag to Rotate', desc: 'Move mouse while holding click' },
                { icon: '🔍', title: 'Scroll to Zoom', desc: 'Use mouse wheel or pinch' },
                { icon: '🪐', title: 'Click Planets', desc: 'Explore detailed information' },
                { icon: '⌨️', title: 'WASD to Fly', desc: 'Free movement in space' }
              ].map((item, index) => (
                <div key={index} className="text-center p-6 bg-gradient-to-br from-cosmic-primary/20 to-cosmic-secondary/10 rounded-xl border border-cosmic-accent/20 hover:border-cosmic-accent/40 transition-all duration-300 group hover:scale-105">
                  <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{item.icon}</div>
                  <p className="font-bold text-white text-lg mb-2 font-orbitron">{item.title}</p>
                  <p className="text-sm text-gray-400 group-hover:text-gray-300">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Audio Enable Button */}
            {!musicEnabled && !audioError && (
              <div className="mt-6 p-4 bg-cosmic-accent/20 rounded-xl border border-cosmic-accent/30">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-semibold font-orbitron">🎵 Enable Cosmic Audio</p>
                    <p className="text-gray-300 text-sm">Click to enable immersive sound experience</p>
                  </div>
                  <button 
                    onClick={enableAudio}
                    className="bg-cosmic-accent hover:bg-cosmic-accent/80 text-white px-6 py-3 rounded-lg transition-all duration-300 font-semibold font-orbitron"
                  >
                    Enable Sound
                  </button>
                </div>
              </div>
            )}

            {audioError && (
              <div className="mt-4 p-3 bg-red-500/20 rounded-lg border border-red-400/30">
                <p className="text-red-300 text-sm font-orbitron">⚠️ Audio not supported in this browser</p>
              </div>
            )}
          </div>
        )}

        {/* Enhanced Control Bar */}
        {!showInstructions && (
          <div className="absolute bottom-6 right-6 flex gap-3">
            {/* Sidebar Toggle */}
            <button 
              onClick={() => setShowSidebar(!showSidebar)}
              className="bg-purple-500/40 hover:bg-purple-500/60 text-white px-6 py-4 rounded-xl border border-purple-400/40 transition-all pointer-events-auto backdrop-blur-md font-semibold font-orbitron hover:scale-105 shadow-lg"
            >
              📋 Planets
            </button>

            {/* Time Control */}
            <button 
              onClick={handleTimePauseToggle}
              className={`px-6 py-4 rounded-xl border transition-all pointer-events-auto backdrop-blur-md font-semibold font-orbitron hover:scale-105 shadow-lg ${
                timePaused 
                  ? 'bg-yellow-500/30 border-yellow-400/40 text-white' 
                  : 'bg-blue-500/30 border-blue-400/40 text-white'
              }`}
            >
              {timePaused ? '⏸️ Paused' : '⏵️ Playing'}
            </button>

            {/* Orbit Toggle */}
            <button 
              onClick={() => setShowOrbits(!showOrbits)}
              className={`px-6 py-4 rounded-xl border transition-all pointer-events-auto backdrop-blur-md font-semibold font-orbitron hover:scale-105 shadow-lg ${
                showOrbits 
                  ? 'bg-green-500/30 border-green-400/40 text-white' 
                  : 'bg-gray-500/30 border-gray-400/40 text-white'
              }`}
            >
              {showOrbits ? '🔄 Orbits On' : '⭕ Orbits Off'}
            </button>

            {/* Controls Toggle */}
            <button 
              onClick={() => setShowInstructions(true)}
              className="bg-cosmic-accent/40 hover:bg-cosmic-accent/60 text-white px-6 py-4 rounded-xl border border-cosmic-accent/40 transition-all pointer-events-auto backdrop-blur-md font-semibold font-orbitron hover:scale-105 shadow-lg"
            >
              🎮 Controls
            </button>
            
            {/* Audio Controls */}
            {musicEnabled && (
              <button 
                onClick={() => setMusicEnabled(!musicEnabled)}
                className="bg-green-500/30 hover:bg-green-500/50 text-white px-6 py-4 rounded-xl border border-green-400/40 transition-all pointer-events-auto backdrop-blur-md font-semibold font-orbitron hover:scale-105 shadow-lg"
              >
                🔊 Music
              </button>
            )}
            
            <button 
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-6 py-4 rounded-xl border transition-all pointer-events-auto backdrop-blur-md font-semibold font-orbitron hover:scale-105 shadow-lg ${
                soundEnabled 
                  ? 'bg-blue-500/30 border-blue-400/40 text-white' 
                  : 'bg-gray-500/30 border-gray-400/40 text-white'
              }`}
            >
              {soundEnabled ? '🔊 Sounds' : '🔇 Sounds'}
            </button>
          </div>
        )}

        {/* Enhanced Planet Selection Animation */}
        {selectedPlanet && (
          <div className="absolute inset-0 flex items-center justify-center z-50">
            <div className="bg-black/90 backdrop-blur-2xl rounded-3xl p-12 border-2 border-cosmic-accent/50 animate-pulse shadow-2xl transform scale-95 hover:scale-100 transition-transform duration-500">
              <div className="text-center">
                <div className="text-6xl mb-6 animate-bounce">🚀</div>
                <h3 className="text-4xl font-bold text-white font-orbitron capitalize mb-4 bg-gradient-to-r from-cosmic-accent to-purple-500 bg-clip-text text-transparent">
                  Launching to {selectedPlanet.toUpperCase()}
                </h3>
                <div className="flex justify-center space-x-2 mb-4">
                  {[1, 2, 3].map((dot) => (
                    <div 
                      key={dot}
                      className="w-3 h-3 bg-cosmic-accent rounded-full animate-pulse"
                      style={{ animationDelay: `${dot * 0.2}s` }}
                    />
                  ))}
                </div>
                <p className="text-cosmic-accent text-xl font-light font-orbitron">
                  Preparing mission data...
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Stats */}
        <div className="absolute top-6 right-6 bg-black/50 backdrop-blur-md rounded-xl p-4 border border-cosmic-accent/20">
          <div className="text-xs text-gray-400 space-y-1 font-orbitron">
            <div>🕒 {new Date(currentTime).toLocaleTimeString()}</div>
            <div>📍 Camera: {cameraMoving ? 'Moving' : 'Free'}</div>
            <div>⏱️ Time: {timePaused ? 'Paused' : 'Playing'}</div>
            <div>🔄 Orbits: {showOrbits ? 'On' : 'Off'}</div>
            <div>🎵 Audio: {musicEnabled ? 'On' : 'Off'}</div>
            <div>🔊 Sounds: {soundEnabled ? 'On' : 'Off'}</div>
          </div>
        </div>
      </div>

      {/* Sidebar for Planet Selection */}
      {showSidebar && (
        <div className="absolute top-0 left-0 h-full w-80 bg-black/90 backdrop-blur-xl border-r border-cosmic-accent/30 pointer-events-auto z-40 animate-slide-in">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white font-orbitron">🌌 Planet Selector</h2>
              <button 
                onClick={() => setShowSidebar(false)}
                className="text-cosmic-accent hover:text-white transition-all duration-300 text-xl p-2"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-3">
              {Object.entries(planetData).map(([key, planet]) => (
                <button
                  key={key}
                  onClick={() => handleSidebarPlanetSelect(key)}
                  className="w-full p-4 bg-cosmic-primary/20 hover:bg-cosmic-primary/40 rounded-xl border border-cosmic-accent/20 hover:border-cosmic-accent/40 transition-all duration-300 text-left group"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-white font-orbitron group-hover:text-cosmic-accent transition-colors">
                        {planet.name}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">{planet.description}</p>
                    </div>
                    <div className="text-2xl opacity-60 group-hover:opacity-100 transition-opacity">
                      {key === 'earth' ? '🌍' : 
                       key === 'mars' ? '♂️' : 
                       key === 'jupiter' ? '♃' : 
                       key === 'saturn' ? '♄' : '🪐'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SolarSystemExplorer;