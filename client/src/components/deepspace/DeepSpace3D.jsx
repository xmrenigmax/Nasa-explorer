import React, { useRef, useState, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, OrbitControls, Stars, Sparkles, Float, Trail, Line } from '@react-three/drei';

const DeepSpace3D = ({ onObjectClick, activeCategory, isMobile = false }) => {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(null);
  const [selectedObject, setSelectedObject] = useState(null);

  // Enhanced 3D Objects with detailed information
  const spaceObjects = useMemo(() => ({
    exoplanets: [
      { 
        id: 1, 
        name: "Kepler-186f", 
        position: [10, 0, 0], 
        size: 0.8, 
        color: "#4FD0E7", 
        type: "Earth-like Exoplanet",
        details: {
          distance: "492 light years",
          discovery: "2014",
          temperature: "-85°C to -35°C",
          habitable: "Yes",
          star: "M-dwarf (Kepler-186)",
          facts: ["First Earth-sized planet in habitable zone", "Orbits a red dwarf star", "Receives 32% of Earth's sunlight"]
        }
      },
      { 
        id: 2, 
        name: "TRAPPIST-1e", 
        position: [-8, 3, -5], 
        size: 0.7, 
        color: "#FF6B6B", 
        type: "Rocky Super-Earth",
        details: {
          distance: "39.6 light years",
          discovery: "2017",
          temperature: "-53°C to 27°C",
          habitable: "Potentially",
          star: "Ultra-cool dwarf (TRAPPIST-1)",
          facts: ["Part of 7-planet system", "Tidal locking possible", "Similar size to Earth"]
        }
      },
      { 
        id: 3, 
        name: "HD 209458 b", 
        position: [5, -4, 8], 
        size: 1.4, 
        color: "#FFD93D", 
        type: "Hot Jupiter",
        details: {
          distance: "159 light years",
          discovery: "1999",
          temperature: "1139°C",
          habitable: "No",
          star: "Sun-like (HD 209458)",
          facts: ["First exoplanet discovered by transit", "Atmosphere contains water vapor", "Orbital period: 3.5 days"]
        }
      },
      { 
        id: 4, 
        name: "Proxima Centauri b", 
        position: [-12, -2, 3], 
        size: 0.9, 
        color: "#6BCF7F", 
        type: "Terrestrial Planet",
        details: {
          distance: "4.24 light years",
          discovery: "2016",
          temperature: "-39°C",
          habitable: "Potentially",
          star: "Red dwarf (Proxima Centauri)",
          facts: ["Closest known exoplanet to Earth", "Within habitable zone", "Subject to stellar flares"]
        }
      }
    ],
    nebula: [
      { 
        id: 1, 
        name: "Orion Nebula", 
        position: [0, 0, 0], 
        size: 8, 
        color: "#FF6B9D", 
        type: "Diffuse Nebula",
        details: {
          distance: "1,344 light years",
          size: "24 light years across",
          age: "3 million years",
          constellation: "Orion",
          facts: ["Visible to naked eye", "Star-forming region", "Contains Trapezium Cluster"]
        }
      },
      { 
        id: 2, 
        name: "Crab Nebula", 
        position: [20, 10, -5], 
        size: 6, 
        color: "#FFD166", 
        type: "Supernova Remnant",
        details: {
          distance: "6,500 light years",
          size: "11 light years across",
          age: "968 years",
          constellation: "Taurus",
          facts: ["Result of supernova observed in 1054", "Contains pulsar at center", "Expanding at 1,500 km/s"]
        }
      },
      { 
        id: 3, 
        name: "Helix Nebula", 
        position: [-15, 8, 12], 
        size: 7, 
        color: "#06D6A0", 
        type: "Planetary Nebula",
        details: {
          distance: "655 light years",
          size: "2.87 light years across",
          age: "10,600 years",
          constellation: "Aquarius",
          facts: ["One of closest planetary nebulae", "Called 'Eye of God'", "Central white dwarf temperature: 120,000K"]
        }
      }
    ],
    galaxy: [
      { 
        id: 1, 
        name: "Andromeda", 
        position: [0, 0, 0], 
        size: 12, 
        color: "#9D4EDD", 
        type: "Spiral Galaxy",
        details: {
          distance: "2.5 million light years",
          size: "220,000 light years across",
          stars: "1 trillion",
          constellation: "Andromeda",
          facts: ["Largest galaxy in Local Group", "On collision course with Milky Way", "Visible to naked eye"]
        }
      },
      { 
        id: 2, 
        name: "Whirlpool", 
        position: [25, 5, -10], 
        size: 8, 
        color: "#FF9E00", 
        type: "Grand Design Spiral",
        details: {
          distance: "23 million light years",
          size: "60,000 light years across",
          companion: "NGC 5195",
          constellation: "Canes Venatici",
          facts: ["One of brightest spiral galaxies", "Interacting with companion galaxy", "First 'spiral nebula' discovered"]
        }
      },
      { 
        id: 3, 
        name: "Sombrero", 
        position: [-20, -8, 15], 
        size: 10, 
        color: "#00BBF9", 
        type: "Unclassified Galaxy",
        details: {
          distance: "29 million light years",
          size: "50,000 light years across",
          features: "Prominent dust lane",
          constellation: "Virgo",
          facts: ["Massive central black hole", "Bright central bulge", "Edge-on view from Earth"]
        }
      }
    ],
    'black-hole': [
      { 
        id: 1, 
        name: "Sagittarius A*", 
        position: [0, 0, 0], 
        size: 4, 
        color: "#000000", 
        type: "Supermassive Black Hole",
        details: {
          distance: "26,000 light years",
          mass: "4.3 million solar masses",
          size: "44 million km diameter",
          location: "Milky Way center",
          facts: ["Our galaxy's central black hole", "First image captured in 2022", "Surrounded by orbiting stars"]
        }
      },
      { 
        id: 2, 
        name: "M87 Black Hole", 
        position: [15, 8, -12], 
        size: 6, 
        color: "#1A1A1A", 
        type: "Supermassive Black Hole",
        details: {
          distance: "53 million light years",
          mass: "6.5 billion solar masses",
          size: "Event horizon: 38 billion km",
          location: "Virgo A galaxy",
          facts: ["First black hole ever imaged", "Powerful relativistic jet", "One of largest known black holes"]
        }
      },
      { 
        id: 3, 
        name: "Cygnus X-1", 
        position: [-12, -6, 10], 
        size: 2, 
        color: "#2D2D2D", 
        type: "Stellar Black Hole",
        details: {
          distance: "6,070 light years",
          mass: "21 solar masses",
          companion: "Blue supergiant star",
          constellation: "Cygnus",
          facts: ["First confirmed black hole", "Discovered in 1964", "Strong X-ray source"]
        }
      }
    ]
  }), []);

  useFrame((state) => {
    if (groupRef.current) {
      // Smooth rotation with variation based on category
      const rotationSpeed = isMobile ? 0.0003 : 0.0006;
      groupRef.current.rotation.y += rotationSpeed;
      
      // Gentle floating animation with category-specific patterns
      const time = state.clock.getElapsedTime();
      const floatIntensity = activeCategory === 'nebula' ? 0.3 : 0.15;
      groupRef.current.position.y = Math.sin(time * 0.3) * floatIntensity;
    }
  });

  const handleObjectClick = (obj) => {
    setSelectedObject(obj);
    if (onObjectClick) {
      onObjectClick(obj);
    }
  };

  const renderParticleEffects = (obj) => {
    if (activeCategory === 'nebula') {
      return (
        <Sparkles
          count={isMobile ? 20 : 50}
          scale={[obj.size * 1.5, obj.size * 1.5, obj.size * 1.5]}
          size={isMobile ? 2 : 3}
          speed={0.3}
          color={obj.color}
          opacity={0.6}
        />
      );
    }
    
    if (activeCategory === 'black-hole' && hovered === obj.id) {
      return (
        <Trail
          width={2}
          color={obj.color}
          length={8}
          decay={1}
          local={false}
          stride={0}
          interval={1}
          target={undefined}
          attenuation={(width) => width}
        >
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.5, 8, 8]} />
            <meshBasicMaterial color={obj.color} transparent opacity={0} />
          </mesh>
        </Trail>
      );
    }
    
    return null;
  };

  const renderObjectGeometry = (obj) => {
    switch (activeCategory) {
      case 'black-hole':
        return (
          <group>
            {/* Event Horizon - Improved with gradient effect */}
            <mesh>
              <sphereGeometry args={[obj.size, isMobile ? 64 : 128, isMobile ? 64 : 128]} />
              <meshBasicMaterial 
                color={obj.color}
                transparent
                opacity={0.9}
              />
            </mesh>
            
            {/* Gravitational lensing effect */}
            <mesh scale={[1.2, 1.2, 1.2]}>
              <sphereGeometry args={[obj.size * 0.8, 32, 32]} />
              <meshBasicMaterial 
                color="#4FD0E7"
                transparent
                opacity={0.3}
                wireframe
              />
            </mesh>
            
            {/* Enhanced Accretion Disk with multiple layers */}
            <group>
              {/* Outer Accretion Disk */}
              <mesh rotation={[Math.PI / 3, 0, 0]}>
                <ringGeometry args={[obj.size * 1.8, obj.size * 4, isMobile ? 64 : 128]} />
                <meshBasicMaterial 
                  color="#FF6B00" 
                  side={2} 
                  transparent 
                  opacity={0.7}
                />
              </mesh>
              
              {/* Middle Accretion Disk */}
              <mesh rotation={[Math.PI / 3.2, Math.PI / 8, 0]}>
                <ringGeometry args={[obj.size * 1.3, obj.size * 1.9, isMobile ? 48 : 96]} />
                <meshBasicMaterial 
                  color="#FF9500" 
                  side={2} 
                  transparent 
                  opacity={0.8}
                />
              </mesh>
              
              {/* Inner Accretion Disk - Hotter and brighter */}
              <mesh rotation={[Math.PI / 3.5, Math.PI / 6, 0]}>
                <ringGeometry args={[obj.size * 1.1, obj.size * 1.4, isMobile ? 32 : 64]} />
                <meshBasicMaterial 
                  color="#FFD166" 
                  side={2} 
                  transparent 
                  opacity={0.9}
                />
              </mesh>
            </group>

            {/* Particle jets for supermassive black holes */}
            {obj.size > 3 && (
              <group>
                <mesh position={[0, obj.size * 3, 0]} rotation={[0, 0, 0]}>
                  <cylinderGeometry args={[0.3, 1, obj.size * 2, 8]} />
                  <meshBasicMaterial 
                    color="#4FD0E7"
                    transparent
                    opacity={0.6}
                  />
                </mesh>
                <mesh position={[0, -obj.size * 3, 0]} rotation={[0, 0, Math.PI]}>
                  <cylinderGeometry args={[0.3, 1, obj.size * 2, 8]} />
                  <meshBasicMaterial 
                    color="#4FD0E7"
                    transparent
                    opacity={0.6}
                  />
                </mesh>
              </group>
            )}
          </group>
        );

      case 'nebula':
        return (
          <group>
            {/* Main Nebula Cloud with improved transparency */}
            <mesh>
              <sphereGeometry args={[obj.size, isMobile ? 32 : 64, isMobile ? 32 : 64]} />
              <meshBasicMaterial 
                color={obj.color} 
                transparent 
                opacity={0.3}
              />
            </mesh>
            
            {/* Dense Core with glow */}
            <mesh scale={[0.6, 0.6, 0.6]}>
              <sphereGeometry args={[obj.size * 0.4, 24, 24]} />
              <meshBasicMaterial 
                color="#FFFFFF" 
                transparent 
                opacity={0.8}
              />
            </mesh>

            {/* Additional cloud layers for depth */}
            <mesh scale={[1.3, 1.3, 1.3]}>
              <sphereGeometry args={[obj.size * 0.8, 24, 24]} />
              <meshBasicMaterial 
                color={obj.color} 
                transparent 
                opacity={0.2}
                wireframe
              />
            </mesh>
          </group>
        );

      case 'galaxy':
        return (
          <group>
            {/* Enhanced Galactic Disk with spiral structure */}
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[obj.size, obj.size, obj.size * 0.15, isMobile ? 48 : 96]} />
              <meshBasicMaterial 
                color={obj.color}
                transparent
                opacity={0.8}
              />
            </mesh>
            
            {/* Spiral Arms - Multiple layers for depth */}
            <group rotation={[-Math.PI / 2, 0, 0]}>
              <mesh>
                <ringGeometry args={[obj.size * 0.7, obj.size * 1.1, isMobile ? 32 : 64]} />
                <meshBasicMaterial 
                  color="#FFFFFF" 
                  side={2} 
                  transparent 
                  opacity={0.4}
                />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 4]}>
                <ringGeometry args={[obj.size * 0.8, obj.size * 1.2, isMobile ? 32 : 64]} />
                <meshBasicMaterial 
                  color="#9D4EDD" 
                  side={2} 
                  transparent 
                  opacity={0.3}
                />
              </mesh>
            </group>
            
            {/* Bright Galactic Bulge - FIXED: Using meshStandardMaterial for emissive properties */}
            <mesh>
              <sphereGeometry args={[obj.size * 0.4, 32, 32]} />
              <meshStandardMaterial 
                color="#FFD93D"
                emissive="#FFD93D"
                emissiveIntensity={0.3}
              />
            </mesh>

            {/* Central supermassive black hole hint */}
            <mesh>
              <sphereGeometry args={[obj.size * 0.05, 16, 16]} />
              <meshBasicMaterial 
                color="#000000"
              />
            </mesh>

            {/* Halo of globular clusters */}
            <Sparkles
              count={isMobile ? 30 : 60}
              scale={[obj.size * 2, obj.size * 0.5, obj.size * 2]}
              size={isMobile ? 1.5 : 2.5}
              speed={0.1}
              color="#FFFFFF"
              opacity={0.6}
            />
          </group>
        );

      default: // Exoplanets
        return (
          <mesh>
            <sphereGeometry args={[obj.size, isMobile ? 32 : 64, isMobile ? 32 : 64]} />
            <meshStandardMaterial 
              color={obj.color} 
              emissive={hovered === obj.id ? obj.color : '#000000'}
              emissiveIntensity={hovered === obj.id ? 0.5 : 0}
              roughness={0.3}
              metalness={0.7}
            />
          </mesh>
        );
    }
  };

  const renderOrbitalPaths = (obj) => {
    if (activeCategory === 'exoplanets') {
      const radius = Math.sqrt(obj.position[0]**2 + obj.position[1]**2 + obj.position[2]**2);
      const points = [];
      const segments = 64;
      
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        points.push(
          Math.cos(theta) * radius,
          0,
          Math.sin(theta) * radius
        );
      }
      
      return (
        <Line
          points={points}
          color="#4FD0E7"
          transparent
          opacity={0.2}
          lineWidth={1}
        />
      );
    }
    return null;
  };

  const renderObjects = () => {
    const objects = spaceObjects[activeCategory] || [];
    
    return objects.map((obj) => (
      <Float
        key={obj.id}
        speed={2}
        rotationIntensity={0.5}
        floatIntensity={0.5}
        position={obj.position}
      >
        <group
          onPointerOver={() => setHovered(obj.id)}
          onPointerOut={() => setHovered(null)}
          onClick={() => handleObjectClick(obj)}
        >
          {/* Main Object with Hover Scale */}
          <group scale={hovered === obj.id ? 1.3 : 1}>
            {renderObjectGeometry(obj)}
          </group>

          {/* Particle Effects */}
          {renderParticleEffects(obj)}

          {/* Orbital Paths */}
          {renderOrbitalPaths(obj)}

          {/* Object Label */}
          <Text
            position={[0, obj.size + (isMobile ? 1.5 : 2), 0]}
            fontSize={isMobile ? 0.4 : 0.6}
            color={hovered === obj.id ? "#FFFFFF" : "#CCCCCC"}
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.02}
            outlineColor="#000000"
          >
            {hovered === obj.id ? obj.name : obj.name.split(' ')[0]}
          </Text>

          {/* Detailed Info on Hover */}
          {hovered === obj.id && (
            <group position={[0, obj.size + (isMobile ? 3 : 4), 0]}>
              <Text
                fontSize={isMobile ? 0.2 : 0.3}
                color="#4FD0E7"
                anchorX="center"
                anchorY="middle"
                maxWidth={isMobile ? 3 : 4}
                textAlign="center"
              >
                {obj.type}
              </Text>
              <Text
                position={[0, -0.4, 0]}
                fontSize={isMobile ? 0.15 : 0.2}
                color="#888888"
                anchorX="center"
                anchorY="middle"
                maxWidth={isMobile ? 3 : 4}
                textAlign="center"
              >
                {obj.details.distance}
              </Text>
            </group>
          )}
        </group>
      </Float>
    ));
  };

  return (
    <>
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={isMobile ? 5 : 8}
        maxDistance={isMobile ? 80 : 150}
        rotateSpeed={isMobile ? 0.4 : 0.6}
        zoomSpeed={isMobile ? 0.6 : 1.0}
        panSpeed={isMobile ? 0.8 : 1.5}
        makeDefault
      />
      
      {/* Enhanced Starfield */}
      <Stars 
        radius={isMobile ? 80 : 150}
        depth={isMobile ? 30 : 80}
        count={isMobile ? 3000 : 8000}
        factor={isMobile ? 3 : 6}
        saturation={0.2}
        fade
        speed={0.5}
      />

      {/* Additional Sparkles for depth */}
      <Sparkles
        count={isMobile ? 100 : 300}
        scale={[isMobile ? 100 : 200, isMobile ? 100 : 200, isMobile ? 100 : 200]}
        size={isMobile ? 1 : 2}
        speed={0.1}
        color="#4FD0E7"
        opacity={0.3}
      />

      {/* Lighting Setup */}
      <ambientLight intensity={0.4} color="#4FD0E7" />
      <pointLight position={[20, 20, 20]} intensity={1.5} color="#4FD0E7" />
      <pointLight position={[-20, -20, -20]} intensity={0.8} color="#FF6B9D" />
      <directionalLight
        position={[50, 50, 25]}
        intensity={0.6}
        color="#4B70DD"
        castShadow
      />

      {/* Fog for depth */}
      <fog attach="fog" args={['#000011', isMobile ? 30 : 50, isMobile ? 150 : 300]} />

      {/* Main Objects Group */}
      <group ref={groupRef}>
        {renderObjects()}
      </group>

      {/* Central Reference Point with Pulsing Effect */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshBasicMaterial 
          color="#4FD0E7" 
          transparent 
          opacity={0.8}
        />
      </mesh>

    </>
  );
};

export default DeepSpace3D;