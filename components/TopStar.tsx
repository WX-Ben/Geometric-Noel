import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { AppState } from '../types';

interface TopStarProps {
  state: AppState;
}

const TopStar: React.FC<TopStarProps> = ({ state }) => {
  const groupRef = useRef<THREE.Group>(null);
  
  // Tree top is at y = 9.
  const targetPos = new THREE.Vector3(0, 9.0, 0); 
  // Changed to shoot straight up (0, 60, 0) instead of off to the side
  const scatterPos = new THREE.Vector3(0, 60, 0); 

  // Create 5-pointed Star Shape
  const starShape = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 1.5;
    const innerRadius = 0.7; // Classic 5-point star ratio

    for (let i = 0; i < points * 2; i++) {
      const angle = (i * Math.PI) / points;
      const radius = i % 2 === 0 ? outerRadius : innerRadius;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  const extrudeSettings = {
    depth: 0.5,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.1,
    bevelSegments: 2,
  };

  useFrame((stateCtx, delta) => {
    if (!groupRef.current) return;
    
    const target = state === AppState.TREE_SHAPE ? targetPos : scatterPos;
    
    // REDUCED SPEED: Changed factor from 3 to 1.2
    // This prevents the star from "shooting" out too fast during explode
    // and makes it float gently to position during assemble.
    groupRef.current.position.lerp(target, delta * 1.2);
    
    // Continuous rotation
    groupRef.current.rotation.y += delta * 0.5;
    groupRef.current.rotation.z = Math.sin(stateCtx.clock.elapsedTime) * 0.1; // Slight wobble
  });

  return (
    <group ref={groupRef}>
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.2}>
        <mesh rotation={[0, 0, 0]}> {/* Align upright */}
          <extrudeGeometry args={[starShape, extrudeSettings]} />
          <meshStandardMaterial 
            color="#FFD700" 
            emissive="#FFD700"
            emissiveIntensity={4}
            roughness={0.1}
            metalness={1} 
          />
        </mesh>
        
        {/* Glow */}
        <pointLight color="#FFD700" intensity={10} distance={20} decay={2} />
      </Float>
    </group>
  );
};

export default TopStar;