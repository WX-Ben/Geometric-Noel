import * as THREE from 'three';
import { ParticleData, ParticleType } from '../types';

const TREE_HEIGHT = 18;
const TREE_RADIUS = 7;
const SCATTER_RADIUS = 60; 

// Colors: Added LIME for the 20% yellow-green requirement
const COLORS = {
  LEAF_EMERALD: ['#1A8046', '#25A55B', '#1FA066', '#3CB371'], 
  LIME: ['#9ACD32', '#ADFF2F', '#7FFF00', '#BFFF00', '#8FBC8F'],
  GOLD: ['#FFE033', '#FFEB85', '#FFD24D', '#FFF099'], 
  RED: ['#FF3355', '#FF4D6A', '#E6194B'], 
  LIGHT: ['#FFFF66', '#FFFFCC', '#FFFFFF'], 
  SILVER: ['#E0E0E0', '#F5F5F5', '#CCCCCC', '#DCDCDC'],
};

const getRandom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

export const generateTreeData = (count: number): ParticleData[] => {
  const data: ParticleData[] = [];

  for (let i = 0; i < count; i++) {
    // 2. Tree Position Calculation (done first to check height)
    const hRaw = Math.sqrt(Math.random()); 
    const h = 1 - hRaw; 
    const r = TREE_RADIUS * hRaw; 
    const theta = Math.random() * Math.PI * 2;
    const noise = 0.6;
    const xTree = r * Math.cos(theta) + (Math.random() - 0.5) * noise;
    const yTree = h * TREE_HEIGHT - (TREE_HEIGHT / 2); 
    const zTree = r * Math.sin(theta) + (Math.random() - 0.5) * noise;

    // Check if particle is near the top (Star position is approx y=9)
    // If yTree > 6.5 (top section), force it to be a leaf to avoid collision with the star
    const isNearTop = yTree > 6.5;

    const rand = Math.random();
    let type: ParticleType = 'leaf';
    let scale = 1;
    let color = getRandom(COLORS.LEAF_EMERALD);
    let rotSpeedMultiplier = 1;

    // Adjusted Probabilities - Force 'leaf' if near top
    if (!isNearTop && rand > 0.988) {
      type = 'light';
      scale = 3.0; 
      color = getRandom(COLORS.LIGHT);
      rotSpeedMultiplier = 0; 
    } else if (!isNearTop && rand > 0.89) { 
      type = 'ornament';
      scale = (0.6 + Math.random() * 0.4) * 1.5;
      color = Math.random() > 0.5 ? getRandom(COLORS.GOLD) : getRandom(COLORS.SILVER);
      rotSpeedMultiplier = 1;
    } else if (!isNearTop && rand > 0.76) { 
      type = 'box';
      scale = (0.5 + Math.random() * 0.5) * 1.5;
      color = Math.random() > 0.5 ? getRandom(COLORS.GOLD) : getRandom(COLORS.RED);
      rotSpeedMultiplier = 0;
    } else {
      type = 'leaf';
      // 20% chance for yellow-green (LIME)
      if (Math.random() < 0.2) {
        color = getRandom(COLORS.LIME);
      } else {
        color = getRandom(COLORS.LEAF_EMERALD);
      }
      
      scale = (0.4 + Math.random() * 0.6) * 1.05;
      rotSpeedMultiplier = 0.3;
    }

    // 3. Scatter Position
    const u = Math.random();
    const v = Math.random();
    const thetaScatter = 2 * Math.PI * u;
    const phiScatter = Math.acos(2 * v - 1);
    const rScatter = SCATTER_RADIUS * Math.cbrt(Math.random()); 
    const xScatter = rScatter * Math.sin(phiScatter) * Math.cos(thetaScatter);
    const yScatter = rScatter * Math.sin(phiScatter) * Math.sin(thetaScatter);
    const zScatter = rScatter * Math.cos(phiScatter);

    // Rotation Speed
    const rotSpeed = new THREE.Vector3(
      (Math.random() - 0.5) * 2 * rotSpeedMultiplier,
      (Math.random() - 0.5) * 2 * rotSpeedMultiplier,
      (Math.random() - 0.5) * 2 * rotSpeedMultiplier
    );

    if (type === 'box') {
        rotSpeed.set(0, 0, 0);
    }

    data.push({
      id: i,
      type,
      scatterPosition: new THREE.Vector3(xScatter, yScatter, zScatter),
      treePosition: new THREE.Vector3(xTree, yTree, zTree),
      rotation: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI),
      rotationSpeed: rotSpeed,
      scale,
      color,
      speed: 0.5 + Math.random() * 0.5,
    });
  }

  return data;
};