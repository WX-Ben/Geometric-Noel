import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

const FloatingParticles: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);
  
  // Increased count to 6000
  const count = 6000;
  const bounds = 80;
  
  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * bounds * 2;     
      pos[i * 3 + 1] = (Math.random() - 0.5) * bounds * 2; 
      pos[i * 3 + 2] = (Math.random() - 0.5) * bounds * 2; 
      spd[i] = 0.05 + Math.random() * 0.1;
    }
    return { positions: pos, speeds: spd };
  }, []);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    
    const positionAttribute = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const array = positionAttribute.array as Float32Array;

    for (let i = 0; i < count; i++) {
        array[i * 3 + 1] -= speeds[i] * (delta * 60);

        if (array[i * 3 + 1] < -bounds) {
            array[i * 3 + 1] = bounds;
        }

        array[i * 3] += Math.sin(state.clock.elapsedTime * 0.5 + i) * 0.02;
        array[i * 3 + 2] += Math.cos(state.clock.elapsedTime * 0.3 + i) * 0.02;
    }

    positionAttribute.needsUpdate = true;
    pointsRef.current.rotation.y += delta * 0.02;
  });

  return (
    <Points ref={pointsRef} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#FFFFFF"
        size={0.15}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.5}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
};

export default FloatingParticles;
