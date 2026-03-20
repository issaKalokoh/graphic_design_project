# Procedural City Generator

**Graphics Design Exam Project** – Procedural city generation using **L-Systems** and **Noise**.

---

## Contents of the Directory

| File / Folder | Description |
|---------------|-------------|
| `index.html` | Main HTML entry point; loads the 3D viewer and UI controls |
| `js/main.js` | Three.js scene setup, camera, lights, OrbitControls, and animation loop |
| `js/l-system.js` | L-System (Lindenmayer system) implementation for procedural road network generation |
| `js/noise.js` | Simplex noise implementation for terrain and building variation |
| `js/city-generator.js` | City generator combining L-systems (roads) and noise (terrain, buildings) |
| `tests/validate.js` | Node.js test script to validate L-system and noise modules |
| `Makefile` | Build rules: compile, clean, run, validate |
| `package.json` | Project metadata and npm scripts |
| `README.md` | This file – project description and instructions |

---

## Overview

This project demonstrates two core procedural generation techniques:

1. **L-Systems (Lindenmayer Systems)** – Used to generate road networks with branching, grid-like patterns
2. **Simplex Noise** – Used for terrain height, building height variation, and organic building placement

## Makefile (Submission Build Rules)

| Command | Description |
|---------|-------------|
| `make` or `make all` | Compile and validate all source files |
| `make compile` | Run validation (checks files exist, runs module tests) |
| `make clean` | Remove core files, object files, and build artifacts |
| `make run` | Start local server for testing at http://localhost:3000 |
| `make test` | Alias for `make run` |

*Note: On Windows without Make, run `node tests/validate.js` to validate. Use Git Bash, WSL, or MinGW for `make`.*

---

## Setup

### Prerequisites

- **Node.js** (v14 or later) – [Download](https://nodejs.org/)
- A modern browser (Chrome, Firefox, Edge)
- **Make** (optional, for Makefile) – Git Bash / WSL / MinGW on Windows

### Steps

1. **Navigate to project folder**
   ```bash
   cd GraphicsProject
   ```

2. **Compile and validate** (using Makefile)
   ```bash
   make
   ```
   Or validate manually:
   ```bash
   node tests/validate.js
   ```

3. **Start local server**
   ```bash
   make run
   ```
   Or: `npm run serve` or `npx serve . -p 3000`

4. **Open in browser**
   - Go to: **http://localhost:3000**
   - The procedural city will load automatically.

*Dependencies (Three.js) are loaded from CDN. No `npm install` is required to run.*

## Testing

### 1. Visual Test

- **Regenerate** – Click “Regenerate City” to create a new city.
- **Orbit** – Drag to rotate the camera.
- **Zoom** – Scroll to zoom in/out.
- **Pan** – Right-click and drag to pan.

### 2. L-System Controls

- **L-System Iterations** (1–5): Higher = more road segments and denser network.
- **Road Length**: Length of each road segment.

### 3. Noise Controls

- **Building Density** (0.2–1): Higher = more buildings.
- **Noise Scale**: Affects terrain smoothness and building height variation.

### 4. Expected Behavior

| Test | Expected |
|------|----------|
| City loads | Terrain, roads, and buildings appear |
| Regenerate | New layout each time |
| Change iterations | Road density changes |
| Change density | Building count changes |
| Shadows | Visible under sun direction |

## Concepts Used

### L-Systems

- **Axiom**: `F` (initial segment)
- **Rule**: `F → F+F-F-F+F` (growth with branching)
- **Angle**: 90° (grid-like layout)
- **Interpretation**: `F` = draw forward, `+` = turn right, `-` = turn left

### Noise

- **Simplex noise** for 2D height/placement
- **FBM** (Fractal Brownian Motion) for layered, natural variation
- Used for: terrain, building heights, building placement

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Blank screen | Use a local server; don’t open `index.html` as a file |
| No city | Check browser console (F12) for errors |
| Slow performance | Lower L-System iterations and building density |
| CORS errors | Ensure you are using a local server (e.g. `npx serve`) |

## License

MIT – For educational use.
