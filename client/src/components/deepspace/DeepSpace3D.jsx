import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, OrbitControls, Stars } from '@react-three/drei';

const DeepSpace3D = ({ onObjectClick, activeCategory }) => {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(null);

  // 3D Objects for different categories
  const spaceObjects = {
    exoplanets: [
      { id: 1, name: "Kepler-186f", position: [10, 0, 0], size: 0.8, color: "#4FD0E7", type: "Earth-like" },
      { id: 2, name: "TRAPPIST-1e", position: [-8, 3, -5], size: 0.7, color: "#FF6B6B", type: "Habitable Zone" },
      { id: 3, name: "HD 209458 b", position: [5, -4, 8], size: 1.2, color: "#FFD93D", type: "Hot Jupiter" },
      { id: 4, name: "Proxima Centauri b", position: [-12, -2, 3], size: 0.9, color: "#6BCF7F", type: "Closest Exoplanet" },
      { id: 5, name: "WASP-76b", position: [15, 5, -10], size: 1.5, color: "#FF9A76", type: "Iron Rain" },
      { id: 6, name: "GJ 1214b", position: [-15, -5, 15], size: 0.6, color: "#C9B6F2", type: "Water World" }
    ],
    nebula: [
      { id: 1, name: "Orion Nebula", position: [0, 0, 0], size: 8, color: "#FF6B9D", type: "Star Factory" },
      { id: 2, name: "Crab Nebula", position: [20, 10, -5], size: 6, color: "#FFD166", type: "Supernova Remnant" },
      { id: 3, name: "Helix Nebula", position: [-15, 8, 12], size: 7, color: "#06D6A0", type: "Planetary Nebula" },
      { id: 4, name: "Eagle Nebula", position: [12, -10, -8], size: 9, color: "#118AB2", type: "Pillars of Creation" }
    ],
    galaxy: [
      { id: 1, name: "Andromeda", position: [0, 0, 0], size: 12, color: "#9D4EDD", type: "Spiral Galaxy" },
      { id: 2, name: "Whirlpool", position: [25, 5, -10], size: 8, color: "#FF9E00", type: "Grand Design Spiral" },
      { id: 3, name: "Sombrero", position: [-20, -8, 15], size: 10, color: "#00BBF9", type: "Edge-on Spiral" },
      { id: 4, name: "Triangulum", position: [18, -12, -18], size: 6, color: "#FF0054", type: "Spiral Galaxy" }
    ],
    'black-hole': [
      { id: 1, name: "Sagittarius A*", position: [0, 0, 0], size: 4, color: "#000000", type: "Supermassive" },
      { id: 2, name: "M87 Black Hole", position: [15, 8, -12], size: 6, color: "#1A1A1A", type: "First Image" },
      { id: 3, name: "Cygnus X-1", position: [-12, -6, 10], size: 3, color: "#2D2D2D", type: "Stellar Mass" }
    ]
  };

  useFrame((state) => {
    if (groupRef.current) {
      // Slow rotation for immersive feel
      groupRef.current.rotation.y += 0.001;
      
      // Gentle floating animation
      const time = state.clock.getElapsedTime();
      groupRef.current.position.y = Math.sin(time * 0.5) * 0.2;
    }
  });

  const renderObjects = () => {
    const objects = spaceObjects[activeCategory] || [];
    
    return objects.map((obj) => (
      <group key={obj.id} position={obj.position}>
        {/* Main Object */}
        <mesh
          onPointerOver={() => setHovered(obj.id)}
          onPointerOut={() => setHovered(null)}
          onClick={() => onObjectClick(obj)}
          scale={hovered === obj.id ? 1.2 : 1}
        >
          {activeCategory === 'black-hole' ? (
            // Black hole with accretion disk - FIXED: wrapped in single group
            <>
              <sphereGeometry args={[obj.size, 32, 32]} />
              <meshBasicMaterial color={obj.color} />
            </>
          ) : activeCategory === 'nebula' ? (
            // Nebula as cloud-like sphere
            <>
              <sphereGeometry args={[obj.size, 16, 16]} />
              <meshBasicMaterial color={obj.color} transparent opacity={0.7} />
            </>
          ) : activeCategory === 'galaxy' ? (
            // Galaxy as disk with spiral - FIXED: wrapped in single group
            <>
              <cylinderGeometry args={[obj.size, obj.size, 0.5, 32]} />
              <meshBasicMaterial color={obj.color} />
            </>
          ) : (
            // Exoplanets as regular spheres
            <>
              <sphereGeometry args={[obj.size, 32, 32]} />
              <meshStandardMaterial 
                color={obj.color} 
                emissive={hovered === obj.id ? obj.color : '#000000'}
                emissiveIntensity={hovered === obj.id ? 0.3 : 0}
              />
            </>
          )}
        </mesh>

        {/* Additional elements for specific categories */}
        {activeCategory === 'black-hole' && (
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <ringGeometry args={[obj.size * 1.5, obj.size * 2.5, 64]} />
            <meshBasicMaterial color="#FF6B00" side={2} transparent opacity={0.6} />
          </mesh>
        )}

        {activeCategory === 'galaxy' && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[obj.size * 0.8, obj.size * 1.2, 64]} />
            <meshBasicMaterial color="#FFFFFF" side={2} transparent opacity={0.3} />
          </mesh>
        )}

        {/* Object Label */}
        {(hovered === obj.id || activeCategory === 'exoplanets') && (
          <Text
            position={[0, obj.size + 1, 0]}
            fontSize={0.8}
            color="white"
            anchorX="center"
            anchorY="middle"
          >
            {obj.name}
          </Text>
        )}

        {/* Orbital path for exoplanets */}
        {activeCategory === 'exoplanets' && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[
              Math.sqrt(obj.position[0]**2 + obj.position[1]**2 + obj.position[2]**2) - 0.5,
              Math.sqrt(obj.position[0]**2 + obj.position[1]**2 + obj.position[2]**2) + 0.5,
              64
            ]} />
            <meshBasicMaterial color="#333" transparent opacity={0.1} side={2} />
          </mesh>
        )}
      </group>
    ));
  };

  return (
    <>
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={100}
      />
      
      <Stars 
        radius={100}
        depth={50}
        count={5000}
        factor={4}
        saturation={0}
        fade
      />

      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      
      <group ref={groupRef}>
        {renderObjects()}
      </group>

      {/* Central reference point */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </>
  );
};

export default DeepSpace3D;