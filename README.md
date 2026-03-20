# 3D Particle Interactive System

🚀 **[Live Demo Available Here](https://shivansh-raj.github.io/3D_Showroom/)**

A real-time, interactive 3D particle system built with Three.js that responds dynamically to human hand gestures using MediaPipe's AI hand-tracking. 

## ✨ Features

- **Gesture Reactivity:** Uses your webcam to detect hand presence and tension (closing/opening your fist). The 12,000-particle system scales, expands, and introduces organic turbulence based on your movements.
- **Morphing Templates:** Easily and smoothly transition between beautiful predefined 3D particle shapes:
  - **Hearts:** Volumetric 3D hearts
  - **Flowers:** Overlapping, curving floral petals
  - **Saturn:** Dense sphere with an outer planetary ring
  - **Buddha:** Procedurally generated seated silhouette
  - **Fireworks:** A spherical radial starburst
- **Real-Time Color Customization:** Instantly tweak the base ambient additive blending colors via the on-screen modern color picker.
- **High Performance:** Uses custom WebGL vertex and fragment shaders mapped directly to `BufferGeometry` to effortlessly push thousands of particles at 60 FPS.
- **No Build Tools Required:** Entirely CDN-based modules. No Webpack, Vite, or npm installs required.

## 📂 File Structure

The project has been refactored into modular components for clarity and maintainability:
- `index.html`: The core structural layout, Canvas UI overlay container, and CDN import maps.
- `style.css`: All aesthetic CSS styles, including modern glassmorphism UI rules.
- `main.js`: The powerhouse of the application. Contains the Three.js scene setup, WebGL shader logic, procedural templates, and the MediaPipe hand tracking AI integration.

## 🚀 How to Run

1. Simply clone or download this directory to your machine.
2. Start a local server (like VS Code's **Live Server** extension) to serve the folder. This ensures ES6 modules load properly without browser CORS blocking them.
    - Example: `http://127.0.0.1:5500/index.html`
3. Allow the browser permission to access your webcam when prompted so the tracking can initialize.
4. Show your hands to the camera (or clench them) to watch the particles physically react!

## 🛠️ Technologies
- [Three.js](https://threejs.org/) (WebGL rendering, Shaders, OrbitControls)
- [MediaPipe Hands](https://developers.google.com/mediapipe/solutions/vision/hand_landmarker) (Machine Learning Hand Tracking)
- HTML5 / Vanilla CSS3 / Vanilla JavaScript (ES6 Modules)
