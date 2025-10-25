import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import Planet from './Planet';

const SolarSystem3D = ({ onPlanetClick, onPlanetHover, timePaused, showOrbits }) => {
  const groupRef = useRef();

  // Expanded orbital data with PLUTO! - Fixed to orbit around sun properly
  const planets = [
    { name: 'mercury', distance: 15, size: 0.8, color: '#8C7853', speed: 0.04, orbitOffset: 0 },
    { name: 'venus', distance: 22, size: 1.1, color: '#FFC649', speed: 0.015, orbitOffset: Math.PI / 3 },
    { name: 'earth', distance: 30, size: 1.2, color: '#6B93D6', speed: 0.01, orbitOffset: Math.PI / 2 },
    { name: 'mars', distance: 38, size: 0.9, color: '#CD5C5C', speed: 0.008, orbitOffset: Math.PI },
    { name: 'jupiter', distance: 55, size: 2.4, color: '#F0C78D', speed: 0.002, orbitOffset: Math.PI / 4 },
    { name: 'saturn', distance: 75, size: 2.2, color: '#E3B04B', speed: 0.0009, orbitOffset: Math.PI / 6, hasRings: true },
    { name: 'uranus', distance: 95, size: 1.6, color: '#4FD0E7', speed: 0.0004, orbitOffset: Math.PI / 1.5 },
    { name: 'neptune', distance: 115, size: 1.5, color: '#4B70DD', speed: 0.0001, orbitOffset: Math.PI / 1.2 },
    { name: 'pluto', distance: 140, size: 0.6, color: '#C4A484', speed: 0.00005, orbitOffset: Math.PI / 1.8 }
  ];

  // Rotate entire solar system slowly
  useFrame(() => {
    if (groupRef.current && !timePaused) {
      groupRef.current.rotation.y += 0.001;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Sun - Bigger and brighter */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[4, 64, 64]} />
        <meshBasicMaterial color="#ffd700" />
        <pointLight intensity={4} color="#ffd700" distance={300} />
      </mesh>

      {/* Planets */}
      {planets.map((planet) => (
        <Planet
          key={planet.name}
          name={planet.name}
          distance={planet.distance}
          size={planet.size}
          color={planet.color}
          speed={timePaused ? 0 : planet.speed} // Stop movement when paused
          orbitOffset={planet.orbitOffset}
          hasRings={planet.hasRings}
          showOrbit={showOrbits}
          onClick={() => onPlanetClick(planet.name)}
          onHover={(isHovered) => onPlanetHover(planet.name, isHovered)}
        />
      ))}
    </group>
  );
};

export default SolarSystem3D;