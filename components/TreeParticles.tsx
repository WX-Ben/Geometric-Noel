import React, { useMemo, useRef, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generateTreeData } from '../utils/geometry';
import { AppState, ParticleData } from '../types';

interface TreeParticlesProps {
  appState: AppState;
}

const TreeParticles: React.FC<TreeParticlesProps> = ({ appState }) => {
  // Increased count by 15% (800 -> 950)
  const particleCount = 950;
  const data = useMemo(() => generateTreeData(particleCount), []);

  const leaves = useMemo(() => data.filter((d) => d.type === 'leaf'), [data]);
  const boxes = useMemo(() => data.filter((d) => d.type === 'box'), [data]);
  const ornaments = useMemo(() => data.filter((d) => d.type === 'ornament'), [data]);
  const lights = useMemo(() => data.filter((d) => d.type === 'light'), [data]);

  return (
    <group>
      <ParticleSystem data={leaves} geometryType="tetrahedron" appState={appState} />
      <ParticleSystem data={boxes} geometryType="box" appState={appState} />
      <ParticleSystem data={ornaments} geometryType="sphere" appState={appState} />
      <ParticleSystem data={lights} geometryType="sphere_light" appState={appState} />
    </group>
  );
};

interface SystemProps {
  data: ParticleData[];
  geometryType: 'tetrahedron' | 'box' | 'sphere' | 'sphere_light';
  appState: AppState;
}

const ParticleSystem: React.FC<SystemProps> = ({ data, geometryType, appState }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tempObject = useMemo(() => new THREE.Object3D(), []);
  const tempColor = useMemo(() => new THREE.Color(), []);
  const progress = useRef(0); 

  useLayoutEffect(() => {
    if (!meshRef.current) return;
    data.forEach((d, i) => {
      tempColor.set(d.color);
      meshRef.current!.setColorAt(i, tempColor);
    });
    meshRef.current.instanceColor!.needsUpdate = true;
  }, [data]);

  // Create Geometry based on type
  const geometry = useMemo(() => {
    if (geometryType === 'tetrahedron') {
      return new THREE.TetrahedronGeometry(1, 0);
    } else if (geometryType === 'box') {
      // Fully Rounded Box
      // We define a 2D shape with rounded corners, then extrude it with bevels
      const shape = new THREE.Shape();
      const width = 0.7;  // Base width
      const height = 0.7; // Base height
      const radius = 0.2; // Corner radius for the 2D profile
      const x = -width / 2;
      const y = -height / 2;

      // Draw rounded rectangle path manually to ensure compatibility
      shape.moveTo(x, y + radius);
      shape.lineTo(x, y + height - radius);
      shape.quadraticCurveTo(x, y + height, x + radius, y + height);
      shape.lineTo(x + width - radius, y + height);
      shape.quadraticCurveTo(x + width, y + height, x + width, y + height - radius);
      shape.lineTo(x + width, y + radius);
      shape.quadraticCurveTo(x + width, y, x + width - radius, y);
      shape.lineTo(x + radius, y);
      shape.quadraticCurveTo(x, y, x, y + radius);
      
      const geom = new THREE.ExtrudeGeometry(shape, {
        depth: 0.5,           // Core depth
        bevelEnabled: true,
        bevelThickness: 0.15, // Rounds the front/back edges
        bevelSize: 0.15,      // Expands outwards
        bevelSegments: 4,     // Smoothness
      });
      geom.center(); 
      return geom;
    } else if (geometryType === 'sphere') {
       return new THREE.SphereGeometry(0.5, 16, 16);
    } else {
       return new THREE.SphereGeometry(0.2, 16, 16);
    }
  }, [geometryType]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    const targetProgress = appState === AppState.TREE_SHAPE ? 1 : 0;
    const smoothing = appState === AppState.TREE_SHAPE ? 0.8 : 2.0; 
    
    progress.current = THREE.MathUtils.lerp(progress.current, targetProgress, delta * smoothing);

    const time = state.clock.getElapsedTime();

    data.forEach((d, i) => {
      const t = progress.current;
      
      // Easing: Quintic In/Out for very smooth, premium feel
      const ease = t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

      // Position Calculation
      if (t > 0.999) {
         tempObject.position.copy(d.treePosition);
         tempObject.position.y += Math.sin(time * d.speed + d.id) * 0.05;
      } else if (t < 0.001) {
         tempObject.position.copy(d.scatterPosition);
      } else {
         const spiralAngle = (1 - ease) * Math.PI * 2; 
         
         const currentPos = new THREE.Vector3().lerpVectors(d.scatterPosition, d.treePosition, ease);
         
         const cos = Math.cos(spiralAngle);
         const sin = Math.sin(spiralAngle);
         
         const rx = currentPos.x * cos - currentPos.z * sin;
         const rz = currentPos.x * sin + currentPos.z * cos;
         
         tempObject.position.set(rx, currentPos.y, rz);
      }

      // Rotation
      if (geometryType === 'box') {
         tempObject.rotation.copy(d.rotation);
      } else {
         tempObject.rotation.set(
            d.rotation.x + time * d.rotationSpeed.x,
            d.rotation.y + time * d.rotationSpeed.y,
            d.rotation.z + time * d.rotationSpeed.z
         );
      }

      // Scale Logic
      let currentScale = d.scale;
      
      if (geometryType === 'sphere_light') {
         const frequency = 1.0; 
         const offset = d.id * 10;
         const sine = Math.sin(time * frequency + offset);
         const normalized = (sine + 1) / 2; 
         const pulse = Math.pow(normalized, 8); 
         currentScale = d.scale * pulse;
      }

      tempObject.scale.setScalar(currentScale);
      
      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, data.length]}>
      {geometryType === 'tetrahedron' && (
        <meshStandardMaterial roughness={0.7} metalness={0.1} flatShading />
      )}
      {geometryType === 'box' && (
        <meshStandardMaterial roughness={0.9} metalness={0.1} />
      )}
      {geometryType === 'sphere' && (
        <meshStandardMaterial roughness={0.1} metalness={1.0} envMapIntensity={1.5} />
      )}
      {geometryType === 'sphere_light' && (
        <meshStandardMaterial 
            toneMapped={false}
            emissive="yellow"
            emissiveIntensity={18} 
            color="#FFFF00"
        />
      )}
    </instancedMesh>
  );
};

export default TreeParticles;
