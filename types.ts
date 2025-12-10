import * as THREE from 'three';

export type ParticleType = 'leaf' | 'box' | 'ornament' | 'light';

export interface ParticleData {
  id: number;
  type: ParticleType;
  scatterPosition: THREE.Vector3;
  treePosition: THREE.Vector3;
  rotation: THREE.Euler;
  rotationSpeed: THREE.Vector3; // New: Random rotation per axis
  scale: number;
  color: string;
  speed: number; // For animation variance
}

export enum AppState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE',
}
