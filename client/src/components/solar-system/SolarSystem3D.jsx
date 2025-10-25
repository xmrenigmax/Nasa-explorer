import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import Planet from './Planet';

const SolarSystem3D = ({ onPlanetClick, onPlanetHover, onSystemLoaded, timePaused, showOrbits, isMobile = false }) => {
  const groupRef = useRef();
  const planetsLoadedRef = useRef(0);
  const totalPlanets = 9;

  // Realistic solar system data with proper orbital mechanics
  const planets = [
    { 
      name: 'mercury', 
      distance: 12, 
      size: 0.5, 
      color: '#8C7853', 
      speed: 0.04, 
      orbitOffset: 0,
      eccentricity: 0.2056,
      inclination: 7.0
    },
    { 
      name: 'venus', 
      distance: 18, 
      size: 0.9, 
      color: '#FFC649', 
      speed: 0.015, 
      orbitOffset: Math.PI / 2,
      eccentricity: 0.0067,
      inclination: 3.4
    },
    { 
      name: 'earth', 
      distance: 25, 
      size: 1.0, 
      color: '#6B93D6', 
      speed: 0.01, 
      orbitOffset: Math.PI,
      eccentricity: 0.0167,
      inclination: 0.0
    },
    { 
      name: 'mars', 
      distance: 32, 
      size: 0.7, 
      color: '#CD5C5C', 
      speed: 0.008, 
      orbitOffset: Math.PI * 1.5,
      eccentricity: 0.0935,
      inclination: 1.8
    },
    { 
      name: 'jupiter', 
      distance: 45, 
      size: 2.2, 
      color: '#F0C78D', 
      speed: 0.002, 
      orbitOffset: Math.PI / 4,
      eccentricity: 0.0489,
      inclination: 1.3
    },
    { 
      name: 'saturn', 
      distance: 60, 
      size: 1.9, 
      color: '#E3B04B', 
      speed: 0.0009, 
      orbitOffset: Math.PI / 3,
      eccentricity: 0.0565,
      inclination: 2.5,
      hasRings: true 
    },
    { 
      name: 'uranus', 
      distance: 75, 
      size: 1.4, 
      color: '#4FD0E7', 
      speed: 0.0004, 
      orbitOffset: Math.PI / 1.8,
      eccentricity: 0.0457,
      inclination: 0.8
    },
    { 
      name: 'neptune', 
      distance: 85, 
      size: 1.3, 
      color: '#4B70DD', 
      speed: 0.0001, 
      orbitOffset: Math.PI / 1.3,
      eccentricity: 0.0113,
      inclination: 1.8
    },
    { 
      name: 'pluto', 
      distance: 100, 
      size: 0.4, 
      color: '#C4A484', 
      speed: 0.00005, 
      orbitOffset: Math.PI / 1.1,
      eccentricity: 0.2488,
      inclination: 17.2
    }
  ];

  // Track when planets are loaded
  const handlePlanetLoaded = () => {
    planetsLoadedRef.current += 1;
    if (planetsLoadedRef.current === totalPlanets && onSystemLoaded) {
      setTimeout(() => {
        onSystemLoaded();
      }, 100);
    }
  };

  // Safe hover handler that works on both mobile and desktop
  const handlePlanetHover = (planetName, isHovered) => {
    if (onPlanetHover) {
      onPlanetHover(planetName, isHovered);
    }
  };

  useFrame(() => {
    // We'll handle rotation in individual planets for proper orbits
  });

  return (
    <group ref={groupRef}>
      {/* Sun - Bigger and brighter */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[3.5, 64, 64]} />
        <meshBasicMaterial color="#ffd700" />
        <pointLight intensity={4} color="#ffd700" distance={400} />
      </mesh>

      {/* Planets - */}
      {planets.map((planet) => (
        <Planet
          key={planet.name}
          name={planet.name}
          distance={planet.distance}
          size={planet.size}
          color={planet.color}
          speed={timePaused ? 0 : planet.speed}
          orbitOffset={planet.orbitOffset}
          eccentricity={planet.eccentricity}
          inclination={planet.inclination}
          hasRings={planet.hasRings}
          showOrbit={showOrbits}
          onClick={() => onPlanetClick(planet.name)}
          onHover={handlePlanetHover}
          onPlanetLoaded={handlePlanetLoaded}
          isMobile={isMobile}
        />
      ))}
    </group>
  );
};

export default SolarSystem3D;