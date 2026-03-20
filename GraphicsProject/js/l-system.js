/**
 * L-System (Lindenmayer System) for Procedural Road Network Generation
 * 
 * L-Systems use:
 * - Axiom: Initial string (starting road segment)
 * - Rules: Replacement rules (e.g., F -> F+F-F)
 * - Iterations: How many times to apply the rules
 * 
 * This generates branching road patterns similar to urban street grids.
 */

export class LSystem {
  constructor(options = {}) {
    this.axiom = options.axiom || 'F';
    this.rules = options.rules || {
      'F': 'F+F-F-F+F',  // Main road growth with branches
      '+': '+',
      '-': '-',
      '[': '[',
      ']': ']'
    };
    this.angle = (options.angle ?? 90) * (Math.PI / 180);
    this.iterationCount = options.iterations ?? 3;
  }

  /**
   * Generate the L-System string by applying substitution rules
   */
  generate() {
    let current = this.axiom;
    for (let i = 0; i < this.iterationCount; i++) {
      let next = '';
      for (const char of current) {
        next += this.rules[char] ?? char;
      }
      current = next;
    }
    return current;
  }

  /**
   * Interpret the L-System string into road segments (lines)
   * F = draw forward, + = turn right, - = turn left, [ = save state, ] = restore state
   */
  interpretToSegments(length = 20) {
    const string = this.generate();
    const segments = [];
    const stack = [];
    let x = 0, y = 0;
    let angle = 0;
    const cos = Math.cos;
    const sin = Math.sin;

    for (const char of string) {
      switch (char) {
        case 'F':
          const newX = x + cos(angle) * length;
          const newY = y + sin(angle) * length;
          segments.push({ start: { x, y }, end: { x: newX, y: newY } });
          x = newX;
          y = newY;
          break;
        case '+':
          angle += this.angle;
          break;
        case '-':
          angle -= this.angle;
          break;
        case '[':
          stack.push({ x, y, angle });
          break;
        case ']':
          const state = stack.pop();
          if (state) {
            x = state.x;
            y = state.y;
            angle = state.angle;
          }
          break;
      }
    }
    return segments;
  }
}

/**
 * Alternative L-System rules for different city layouts:
 * - Grid-like: F -> F+F-F-F+F with 90° angle
 * - Organic/branching: F -> F[+F][-F] with smaller angles
 * - Radial: Custom rules with 45° or 60° angles
 */
export const PRESETS = {
  grid: {
    axiom: 'F',
    rules: { 'F': 'F+F-F-F+F', '+': '+', '-': '-', '[': '[', ']': ']' },
    angle: 90,
  },
  organic: {
    axiom: 'F',
    rules: { 'F': 'F[+F]F[-F]F', '+': '+', '-': '-', '[': '[', ']': ']' },
    angle: 25,
  },
  radial: {
    axiom: 'F+F+F+F',
    rules: { 'F': 'F+F-F-F+F', '+': '+', '-': '-', '[': '[', ']': ']' },
    angle: 90,
  },
};
