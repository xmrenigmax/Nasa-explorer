import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';

const Planet = ({ 
  name, 
  distance, 
  size, 
  color, 
  speed, 
  orbitOffset = 0,
  hasRings = false, 
  showOrbit = true,
  onClick,
  onHover
}) => {
  const planetRef = useRef();
  const [hovered, setHovered] = useState(false);

  // Orbit animation with offset for realistic positioning
  useFrame((state) => {
    if (planetRef.current && speed !== 0) {
      const time = state.clock.getElapsedTime();
      const angle = time * speed + orbitOffset;
      planetRef.current.position.x = Math.cos(angle) * distance;
      planetRef.current.position.z = Math.sin(angle) * distance;
    }
  });

  const handlePointerOver = () => {
    setHovered(true);
    onHover(true);
  };

  const handlePointerOut = () => {
    setHovered(false);
    onHover(false);
  };

  return (
    <group ref={planetRef}>
      {/* Planet - Made brighter and more clickable */}
      <mesh
        onClick={onClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        scale={hovered ? 1.3 : 1}
      >
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial 
          color={color} 
          emissive={color}
          emissiveIntensity={hovered ? 0.8 : 0.4} // Much brighter planets
          roughness={0.3}
          metalness={0.2}
        />
      </mesh>

      {/* Enhanced Planet Label */}
      {hovered && (
        <mesh position={[0, size + 1.5, 0]}>
          <planeGeometry args={[size * 4, 1]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.9} />
        </mesh>
      )}

      {/* Enhanced Saturn-style rings */}
      {hasRings && (
        <mesh rotation={[Math.PI / 3, 0, 0]} scale={hovered ? 1.1 : 1}>
          <ringGeometry args={[size * 1.5, size * 2.2, 64]} />
          <meshBasicMaterial color="#E3B04B" side={2} transparent opacity={0.8} />
        </mesh>
      )}

      {/* Enhanced Orbital path - only show when enabled */}
      {showOrbit && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[distance - 0.1, distance + 0.1, 128]} />
          <meshBasicMaterial color="#4FD0E7" transparent opacity={0.2} side={2} />
        </mesh>
      )}
    </group>
  );
};

export default Planet;