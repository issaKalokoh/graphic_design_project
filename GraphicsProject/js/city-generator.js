/**
 * Procedural City Generator
 * Combines L-Systems (roads) and Noise (buildings, terrain)
 */

import * as THREE from 'three';
import { LSystem } from './l-system.js';
import { SimplexNoise } from './noise.js';

export class CityGenerator {
  constructor(options = {}) {
    this.lSystemIterations = options.lSystemIterations ?? 3;
    this.roadLength = options.roadLength ?? 25;
    this.buildingDensity = options.buildingDensity ?? 0.7;
    this.noiseScale = options.noiseScale ?? 0.02;
    this.seed = options.seed ?? Date.now();
    this.isNight = options.isNight ?? false;
    this.noise = new SimplexNoise(this.seed);
  }

  /**
   * Generate road network using L-System
   */
  generateRoads() {
    const lsystem = new LSystem({
      axiom: 'F',
      rules: { 'F': 'F+F-F-F+F', '+': '+', '-': '-', '[': '[', ']': ']' },
      angle: 90,
      iterations: this.lSystemIterations,
    });
    return lsystem.interpretToSegments(this.roadLength);
  }

  /**
   * Extract city blocks from road network (simplified - use grid around roads)
   */
  getBuildableCells(segments) {
    const cellSize = this.roadLength * 0.6;
    const cells = new Set();
    const padding = this.roadLength * 2;

    for (const seg of segments) {
      const minX = Math.min(seg.start.x, seg.end.x) - padding;
      const maxX = Math.max(seg.start.x, seg.end.x) + padding;
      const minY = Math.min(seg.start.y, seg.end.y) - padding;
      const maxY = Math.max(seg.start.y, seg.end.y) + padding;

      for (let x = minX; x <= maxX; x += cellSize) {
        for (let y = minY; y <= maxY; y += cellSize) {
          const key = `${Math.round(x / cellSize)},${Math.round(y / cellSize)}`;
          cells.add(key);
        }
      }
    }
    return Array.from(cells).map(key => {
      const [i, j] = key.split(',').map(Number);
      return { x: i * cellSize, y: j * cellSize };
    });
  }

  /**
   * Generate building height using noise (taller in "downtown" areas)
   */
  getBuildingHeight(x, y) {
    const n = this.noise.fbm(x * this.noiseScale, y * this.noiseScale, 4, 2, 0.5);
    const normalized = (n + 1) / 2;
    const minHeight = 3;
    const maxHeight = 25;
    return minHeight + normalized * (maxHeight - minHeight);
  }

  /**
   * Check if cell should have a building (noise-based density)
   */
  shouldPlaceBuilding(x, y) {
    const n = this.noise.noise2D(x * this.noiseScale * 2, y * this.noiseScale * 2);
    const threshold = (n + 1) / 2;
    return threshold < this.buildingDensity;
  }

  /**
   * Create Three.js mesh for roads
   */
  createRoadMesh(segments) {
    const material = new THREE.MeshStandardMaterial({
      color: this.isNight ? 0x1a1a24 : 0x2a2a30,
      roughness: 0.85,
      metalness: 0.08,
      emissive: this.isNight ? 0x080810 : 0x000000,
    });

    const roadWidth = 5;
    const group = new THREE.Group();

    for (const seg of segments) {
      const length = Math.hypot(seg.end.x - seg.start.x, seg.end.y - seg.start.y);
      if (length < 0.1) continue;

      const geometry = new THREE.PlaneGeometry(roadWidth, length);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = -Math.PI / 2;

      const midX = (seg.start.x + seg.end.x) / 2;
      const midZ = (seg.start.y + seg.end.y) / 2;
      mesh.position.set(midX, 0.01, midZ);

      const angle = Math.atan2(seg.end.y - seg.start.y, seg.end.x - seg.start.x);
      mesh.rotation.z = -angle;

      group.add(mesh);
    }
    return group;
  }

  /**
   * Create Three.js mesh for a single building
   */
  createBuilding(x, y, width, depth, height) {
    const hue = 0.52 + this.noise.noise2D(x * 0.01, y * 0.01) * 0.12;
    const sat = 0.25;
    const light = this.isNight ? 0.28 : 0.4;

    const color = new THREE.Color().setHSL(hue, sat, light);

    const material = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.65,
      metalness: 0.15,
      emissive: this.isNight ? 0x111830 : 0x000000,
      emissiveIntensity: this.isNight ? 0.15 : 0,
    });

    const geometry = new THREE.BoxGeometry(width, height, depth);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, height / 2, y);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Create all building meshes
   */
  createBuildingMeshes(cells) {
    const group = new THREE.Group();
    const baseSize = this.roadLength * 0.3;

    for (const cell of cells) {
      if (!this.shouldPlaceBuilding(cell.x, cell.y)) continue;

      const height = this.getBuildingHeight(cell.x, cell.y);
      const width = baseSize * (0.7 + this.noise.noise2D(cell.x * 0.05, cell.y * 0.05) * 0.3);
      const depth = baseSize * (0.7 + this.noise.noise2D(cell.x * 0.05 + 100, cell.y * 0.05) * 0.3);

      const building = this.createBuilding(cell.x, cell.y, width, depth, height);
      group.add(building);
    }
    return group;
  }

  /**
   * Create ground plane with slight terrain variation (noise)
   */
  createTerrainMesh() {
    const size = 400;
    const segments = 64;
    const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
    const positions = geometry.attributes.position;

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const h = this.noise.fbm(x * this.noiseScale, y * this.noiseScale, 3, 2, 0.5) * 8;
      positions.setZ(i, h);
    }
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      color: this.isNight ? 0x0d1512 : 0x1e3d22,
      roughness: 0.95,
      metalness: 0.03,
      flatShading: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.receiveShadow = true;
    return mesh;
  }

  /**
   * Generate complete city (roads + buildings + terrain)
   */
  generate() {
    const roads = this.generateRoads();
    const cells = this.getBuildableCells(roads);

    return {
      roads: this.createRoadMesh(roads),
      buildings: this.createBuildingMeshes(cells),
      terrain: this.createTerrainMesh(),
      stats: { roadCount: roads.length, buildingCount: cells.filter(c => 
        this.shouldPlaceBuilding(c.x, c.y)).length },
    };
  }
}
