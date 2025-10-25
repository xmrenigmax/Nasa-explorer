import React, { useRef, useState, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';

const Planet = ({ 
  name, 
  distance, 
  size, 
  color, 
  speed, 
  orbitOffset = 0,
  eccentricity = 0,
  inclination = 0,
  hasRings = false, 
  showOrbit = true,
  onClick,
  onHover,
  onPlanetLoaded,
  isMobile = false
}) => {
  const planetRef = useRef();
  const orbitGroupRef = useRef();
  const orbitLineRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [initialized, setInitialized] = useState(false);

  // Notify when planet is loaded and positioned
  useEffect(() => {
    if (planetRef.current && orbitGroupRef.current && !initialized) {
      const inclinationRad = (inclination * Math.PI) / 180;
      const x = Math.cos(orbitOffset) * distance;
      const z = Math.sin(orbitOffset) * distance * Math.cos(inclinationRad);
      const y = Math.sin(orbitOffset) * distance * Math.sin(inclinationRad);
      
      planetRef.current.position.set(x, y, z);
      orbitGroupRef.current.rotation.x = inclinationRad;
      
      setInitialized(true);
      
      if (onPlanetLoaded) {
        setTimeout(() => {
          onPlanetLoaded();
        }, 50);
      }
    }
  }, [distance, orbitOffset, inclination, onPlanetLoaded, initialized]);

  // REALISTIC ORBITAL MECHANICS
  useFrame((state) => {
    if (planetRef.current && orbitGroupRef.current && speed !== 0 && initialized) {
      const time = state.clock.getElapsedTime();
      
      const meanAnomaly = (time * speed + orbitOffset) % (2 * Math.PI);
      
      let eccentricAnomaly = meanAnomaly;
      for (let i = 0; i < 3; i++) {
        eccentricAnomaly = meanAnomaly + eccentricity * Math.sin(eccentricAnomaly);
      }
      
      const trueAnomaly = 2 * Math.atan2(
        Math.sqrt(1 + eccentricity) * Math.sin(eccentricAnomaly / 2),
        Math.sqrt(1 - eccentricity) * Math.cos(eccentricAnomaly / 2)
      );
      
      const currentDistance = distance * (1 - eccentricity * eccentricity) / 
                            (1 + eccentricity * Math.cos(trueAnomaly));
      
      const inclinationRad = (inclination * Math.PI) / 180;
      
      const x = Math.cos(trueAnomaly) * currentDistance;
      const z = Math.sin(trueAnomaly) * currentDistance * Math.cos(inclinationRad);
      const y = Math.sin(trueAnomaly) * currentDistance * Math.sin(inclinationRad);
      
      planetRef.current.position.set(x, y, z);
      orbitGroupRef.current.rotation.x = inclinationRad;
    }
  });

  // FIXED: Safe hover handlers that check if onHover exists
  const handlePointerOver = () => {
    setHovered(true);
    if (onHover) {
      onHover(name, true);
    }
  };

  const handlePointerOut = () => {
    setHovered(false);
    if (onHover) {
      onHover(name, false);
    }
  };

  // Calculate orbital path points for realistic ellipse
  const calculateOrbitPoints = () => {
    const points = [];
    const segments = 180;
    
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * 2 * Math.PI;
      
      const r = distance * (1 - eccentricity * eccentricity) / 
                (1 + eccentricity * Math.cos(angle));
      
      const inclinationRad = (inclination * Math.PI) / 180;
      
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r * Math.cos(inclinationRad);
      const y = Math.sin(angle) * r * Math.sin(inclinationRad);
      
      points.push(x, y, z);
    }
    
    return points;
  };

  const orbitPoints = calculateOrbitPoints();

  // Enhanced planet textures and effects based on planet type
  const getPlanetEffects = () => {
    const effects = {
      mercury: {
        surfaceDetail: true,
        craters: true,
        color: "#8C7853",
        emissive: "#4A3C2A",
        roughness: 0.9,
        metalness: 0.1
      },
      venus: {
        surfaceDetail: true,
        clouds: true,
        color: "#E39E54",
        emissive: "#8B5A2B",
        roughness: 0.8,
        metalness: 0.2
      },
      earth: {
        surfaceDetail: true,
        clouds: true,
        color: "#2F6A91",
        emissive: "#1A3A4F",
        roughness: 0.7,
        metalness: 0.3
      },
      mars: {
        surfaceDetail: true,
        craters: true,
        color: "#CD5C5C",
        emissive: "#8B3A3A",
        roughness: 0.85,
        metalness: 0.15
      },
      jupiter: {
        surfaceDetail: true,
        storms: true,
        color: "#D8CA9D",
        emissive: "#8B7C55",
        roughness: 0.6,
        metalness: 0.4
      },
      saturn: {
        surfaceDetail: true,
        bands: true,
        color: "#E3D9B5",
        emissive: "#8B7C55",
        roughness: 0.5,
        metalness: 0.5
      },
      uranus: {
        surfaceDetail: false,
        smooth: true,
        color: "#4FD0E7",
        emissive: "#2A8B9C",
        roughness: 0.3,
        metalness: 0.7
      },
      neptune: {
        surfaceDetail: false,
        smooth: true,
        color: "#4B70DD",
        emissive: "#2A4580",
        roughness: 0.4,
        metalness: 0.6
      },
      pluto: {
        surfaceDetail: true,
        icy: true,
        color: "#A9A9A9",
        emissive: "#696969",
        roughness: 0.95,
        metalness: 0.05
      }
    };

    return effects[name.toLowerCase()] || {
      surfaceDetail: false,
      color: color,
      emissive: color,
      roughness: 0.7,
      metalness: 0.3
    };
  };

  const planetEffects = getPlanetEffects();

  return (
    <group ref={orbitGroupRef}>
      {/* Realistic orbital path - thinner on mobile */}
      {showOrbit && (
        <line ref={orbitLineRef}>
          <bufferGeometry attach="geometry">
            <float32BufferAttribute
              attach="attributes-position"
              array={new Float32Array(orbitPoints)}
              count={orbitPoints.length / 3}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial 
            attach="material" 
            color="#4FD0E7"
            transparent 
            opacity={isMobile ? 0.2 : 0.3}
            linewidth={1}
          />
        </line>
      )}
      
      {/* Planet - enhanced with better materials and effects */}
      <group ref={planetRef}>
        {/* Main Planet Sphere */}
        <mesh
          onClick={onClick}
          onPointerOver={isMobile ? undefined : handlePointerOver}
          onPointerOut={isMobile ? undefined : handlePointerOut}
          scale={isMobile ? [size * 1.2, size * 1.2, size * 1.2] : [size, size, size]}
        >
          <sphereGeometry args={[size, isMobile ? 32 : 48, isMobile ? 32 : 48]} />
          <meshStandardMaterial 
            color={planetEffects.color} 
            emissive={planetEffects.emissive}
            emissiveIntensity={isMobile ? 0.3 : 0.2}
            roughness={planetEffects.roughness}
            metalness={planetEffects.metalness}
          />
        </mesh>

        {/* Surface Detail Layer for Rocky Planets */}
        {(planetEffects.surfaceDetail || planetEffects.craters) && (
          <mesh scale={[size * 1.01, size * 1.01, size * 1.01]}>
            <sphereGeometry args={[size, isMobile ? 16 : 24, isMobile ? 16 : 24]} />
            <meshStandardMaterial 
              color={planetEffects.color}
              emissive={planetEffects.emissive}
              emissiveIntensity={0.1}
              roughness={planetEffects.roughness + 0.1}
              metalness={planetEffects.metalness - 0.1}
              transparent
              opacity={0.3}
            />
          </mesh>
        )}

        {/* Cloud Layer for Earth and Venus */}
        {(planetEffects.clouds) && (
          <mesh scale={[size * 1.05, size * 1.05, size * 1.05]}>
            <sphereGeometry args={[size, isMobile ? 20 : 32, isMobile ? 20 : 32]} />
            <meshStandardMaterial 
              color="#FFFFFF"
              emissive="#666666"
              emissiveIntensity={0.1}
              roughness={0.9}
              metalness={0.1}
              transparent
              opacity={0.4}
            />
          </mesh>
        )}

        {/* Atmospheric Glow */}
        <mesh scale={[size * 1.15, size * 1.15, size * 1.15]}>
          <sphereGeometry args={[size, isMobile ? 12 : 16, isMobile ? 12 : 16]} />
          <meshBasicMaterial 
            color={planetEffects.color}
            transparent
            opacity={0.1}
            side={2}
          />
        </mesh>

        {/* Enhanced Planet Label - only show on desktop hover */}
        {hovered && !isMobile && (
          <mesh position={[0, size + 2, 0]}>
            <planeGeometry args={[size * 5, 1.2]} />
            <meshBasicMaterial color="#000000" transparent opacity={0.9} />
          </mesh>
        )}

        {/* Enhanced Saturn-style rings with multiple layers */}
        {hasRings && (
          <group rotation={[Math.PI / 3, 0, 0]}>
            {/* Inner Ring */}
            <mesh scale={isMobile ? [1.1, 1.1, 1.1] : [1, 1, 1]}>
              <ringGeometry args={[size * 1.3, size * 1.8, isMobile ? 32 : 48]} />
              <meshBasicMaterial 
                color="#E3B04B" 
                side={2} 
                transparent 
                opacity={0.8}
              />
            </mesh>
            {/* Main Ring */}
            <mesh scale={isMobile ? [1.1, 1.1, 1.1] : [1, 1, 1]}>
              <ringGeometry args={[size * 1.5, size * 2.2, isMobile ? 48 : 64]} />
              <meshBasicMaterial 
                color="#F0C869" 
                side={2} 
                transparent 
                opacity={0.9}
              />
            </mesh>
            {/* Outer Ring */}
            <mesh scale={isMobile ? [1.1, 1.1, 1.1] : [1, 1, 1]}>
              <ringGeometry args={[size * 2.3, size * 2.8, isMobile ? 32 : 48]} />
              <meshBasicMaterial 
                color="#D4AF37" 
                side={2} 
                transparent 
                opacity={0.7}
              />
            </mesh>
          </group>
        )}

        {/* Hover Effect Glow */}
        {hovered && !isMobile && (
          <mesh scale={[size * 1.25, size * 1.25, size * 1.25]}>
            <sphereGeometry args={[size, isMobile ? 16 : 24, isMobile ? 16 : 24]} />
            <meshBasicMaterial 
              color={planetEffects.color}
              transparent
              opacity={0.3}
              side={2}
            />
          </mesh>
        )}
      </group>
    </group>
  );
};

export default Planet;