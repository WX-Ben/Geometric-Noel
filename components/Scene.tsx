import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { TrackballControls, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import TreeParticles from './TreeParticles';
import TopStar from './TopStar';
import FloatingParticles from './FloatingParticles';
import { AppState } from '../types';

interface SceneProps {
  appState: AppState;
  toggleState: () => void;
}

// Inner component to handle group rotation
const TreeContainer: React.FC<{ appState: AppState; position: [number, number, number] }> = ({ appState, position }) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      // Slow clockwise rotation (negative Y)
      groupRef.current.rotation.y -= delta * 0.1;
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <TreeParticles appState={appState} />
      <TopStar state={appState} />
      <ContactShadows opacity={0.6} scale={40} blur={2} far={4.5} color="#000000" />
    </group>
  );
};

const Scene: React.FC<SceneProps> = ({ appState, toggleState }) => {
  // Lowered further to -16 based on "move down 30%" request
  const treePosition: [number, number, number] = [0, -16, 0];
  
  // Refs to handle "Drag vs Click" detection for mobile friendliness
  // This is crucial because "onClick" conflicts with dragging to rotate,
  // and "onDoubleClick" doesn't work well on mobile (triggers zoom).
  const pointerDownPos = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerDownPos.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    // Calculate distance moved
    const dx = e.clientX - pointerDownPos.current.x;
    const dy = e.clientY - pointerDownPos.current.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // If movement is small (less than 10 pixels), treat it as a click/tap.
    // This allows rotating (dragging) without triggering the state toggle.
    if (distance < 10) {
      toggleState();
    }
  };

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: false, stencil: false, alpha: false }}
      // Replaced onDoubleClick with smart pointer handling for better mobile support
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="cursor-pointer"
    >
      <color attach="background" args={['#000500']} /> 
      
      <fog attach="fog" args={['#000500', 20, 90]} />

      <PerspectiveCamera makeDefault position={[0, 0, 40]} fov={50} />
      
      {/* 
        TrackballControls allows completely free rotation.
        Target set to tree position to keep pivot correct.
      */}
      <TrackballControls 
        makeDefault
        target={treePosition}
        noPan={true}
        noZoom={false}
        minDistance={10}
        maxDistance={80}
        rotateSpeed={1.5}
        dynamicDampingFactor={0.1}
      />

      {/* Lighting Setup */}
      <ambientLight intensity={1.5} color="#001100" />
      
      <pointLight position={[20, 10, 20]} intensity={4} color="#FFD700" distance={60} decay={2} />
      <pointLight position={[-20, 5, 20]} intensity={3} color="#FFFFFF" distance={60} decay={2} />
      <pointLight position={[0, 15, -25]} intensity={3} color="#FFD700" distance={60} decay={2} />

      <spotLight 
        position={[0, 40, 0]} 
        angle={0.5} 
        penumbra={1} 
        intensity={3} 
        color="#FFFFEE" 
      />

      {/* Content Wrapped in rotating container */}
      <TreeContainer appState={appState} position={treePosition} />

      <FloatingParticles />

      <Environment preset="city" background={false} />

      {/* Post Processing */}
      <EffectComposer enableNormalPass={false}>
        <Bloom 
            luminanceThreshold={0.9} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.8} 
        />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>
    </Canvas>
  );
};

export default Scene;