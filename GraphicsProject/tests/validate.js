/**
 * Validation test for procedural city modules
 * Tests L-System and Noise modules (no DOM/Three.js required)
 * Run: node tests/validate.js
 */

import { LSystem, PRESETS } from '../js/l-system.js';
import { SimplexNoise } from '../js/noise.js';

console.log('Running validation tests...\n');

// Test L-System
const lsys = new LSystem({ iterations: 2 });
const str = lsys.generate();
const segments = lsys.interpretToSegments(20);

if (typeof str !== 'string' || str.length === 0) {
  console.error('FAIL: L-System generate()');
  process.exit(1);
}
if (!Array.isArray(segments) || segments.length === 0) {
  console.error('FAIL: L-System interpretToSegments()');
  process.exit(1);
}
console.log('PASS: L-System - generated', segments.length, 'road segments');

// Test Noise
const noise = new SimplexNoise(12345);
const n = noise.noise2D(1, 1);
const f = noise.fbm(1, 1, 3);

if (typeof n !== 'number' || isNaN(n)) {
  console.error('FAIL: SimplexNoise noise2D()');
  process.exit(1);
}
if (typeof f !== 'number' || isNaN(f)) {
  console.error('FAIL: SimplexNoise fbm()');
  process.exit(1);
}
console.log('PASS: SimplexNoise - noise2D and fbm work');

console.log('\nAll validation tests passed.');
