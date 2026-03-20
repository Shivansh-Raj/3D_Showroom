import * as THREE from 'three';
import { OrbitControls } from 'OrbitControls';

// -------------------------
// 1. Three.js Scene Setup
// -------------------------
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 60;
camera.position.y = 10;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 1.0;
controls.enablePan = false;
controls.minDistance = 20;
controls.maxDistance = 150;

// -------------------------
// 2. Particle System Setup
// -------------------------
const particleCount = 12000;
const geometry = new THREE.BufferGeometry();

// Data arrays
const positions = new Float32Array(particleCount * 3);
const targets = new Float32Array(particleCount * 3);
const currentColors = new Float32Array(particleCount * 3);
const targetColors = new Float32Array(particleCount * 3);
const sizes = new Float32Array(particleCount);

// Initialize scattered positions
for (let i = 0; i < particleCount; i++) {
    positions[i*3] = (Math.random() - 0.5) * 200;
    positions[i*3+1] = (Math.random() - 0.5) * 200;
    positions[i*3+2] = (Math.random() - 0.5) * 200;
    
    sizes[i] = Math.random() * 1.5 + 0.5;
    
    currentColors[i*3] = 0;
    currentColors[i*3+1] = 0;
    currentColors[i*3+2] = 0;
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(currentColors, 3));
geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

// Shader material for dynamic visual effects
const customMaterial = new THREE.ShaderMaterial({
    uniforms: {
        time: { value: 0 },
        tension: { value: 0 },
        baseColor: { value: new THREE.Color("#00d2ff") }
    },
    vertexShader: `
        uniform float time;
        uniform float tension;
        attribute float size;
        attribute vec3 color;
        varying vec3 vColor;
        void main() {
            vColor = color;
            
            // Direction for explosion effect
            vec3 dir = normalize(position + vec3(0.0001)); 
            
            // Move particles radially based on hand tension
            vec3 expandedPos = position + dir * tension * 25.0;
            
            // Subtle organic turbulence (amplified by tension)
            float turbX = sin(time * 2.0 + position.y * 0.1) * cos(time * 1.5 + position.z * 0.1);
            float turbY = cos(time * 2.5 + position.x * 0.1) * sin(time * 1.2 + position.z * 0.1);
            float turbZ = sin(time * 1.8 + position.x * 0.1) * cos(time * 2.1 + position.y * 0.1);
            
            expandedPos += vec3(turbX, turbY, turbZ) * (1.0 + tension * 10.0);

            vec4 mvPosition = modelViewMatrix * vec4(expandedPos, 1.0);
            
            // Dynamic scaling based on distance and tension
            float baseSize = size * (250.0 / -mvPosition.z);
            gl_PointSize = baseSize * (1.0 + tension * 2.5);
            gl_Position = projectionMatrix * mvPosition;
        }
    `,
    fragmentShader: `
        uniform vec3 baseColor;
        varying vec3 vColor;
        void main() {
            // Soft circular particle shape
            vec2 coord = gl_PointCoord - vec2(0.5);
            float dist = length(coord);
            if (dist > 0.5) discard; // Strict circle bounds
            
            // Smooth edge, additive color mixing
            float alpha = smoothstep(0.5, 0.1, dist);
            vec3 finalColor = baseColor * vColor;
            
            gl_FragColor = vec4(finalColor, alpha);
        }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending
});

const particleSystem = new THREE.Points(geometry, customMaterial);
scene.add(particleSystem);

// -------------------------
// 3. Shape Generation Logic
// -------------------------
function generateHearts() {
    for (let i = 0; i < particleCount; i++) {
        const t = Math.random() * Math.PI * 2;
        const scale = (1.0 + Math.random() * 0.4) * 1.3;
        
        const x = 16 * Math.pow(Math.sin(t), 3) * scale;
        const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
        const z = (Math.random() - 0.5) * 8;
        
        // Add tiny organic noise
        targets[i*3]     = x + (Math.random()-0.5)*2;
        targets[i*3+1] = y + (Math.random()-0.5)*2;
        targets[i*3+2] = z + (Math.random()-0.5)*2;

        const intensity = 0.6 + Math.random() * 0.4;
        targetColors[i*3]   = intensity;
        targetColors[i*3+1] = intensity;
        targetColors[i*3+2] = intensity;
    }
}

function generateFlowers() {
    for (let i = 0; i < particleCount; i++) {
        const theta = Math.random() * Math.PI * 2;
        const rNoise = Math.random() * 4;
        // 5 petals curve
        const r = 22 * Math.cos(5 * theta) + rNoise;
        // Form a bowl shape slightly with Z
        const x = r * Math.cos(theta);
        const y = r * Math.sin(theta);
        const z = -Math.abs(r) * 0.3 + (Math.random() - 0.5) * 4;

        targets[i*3]     = x;
        targets[i*3+1] = y;
        targets[i*3+2] = z;

        const intensity = 0.7 + Math.random() * 0.3;
        targetColors[i*3]   = intensity;
        targetColors[i*3+1] = intensity;
        targetColors[i*3+2] = intensity;
    }
}

function generateSaturn() {
    for (let i = 0; i < particleCount; i++) {
        const intensity = 0.6 + Math.random() * 0.4;
        // 40% Ring, 60% Sphere
        if (Math.random() > 0.6) {
            // Ring
            const innerR = 24;
            const outerR = 38;
            const r = innerR + Math.random() * (outerR - innerR);
            const theta = Math.random() * Math.PI * 2;
            
            targets[i*3]     = r * Math.cos(theta);
            targets[i*3+1] = (Math.random() - 0.5) * 1.5; 
            targets[i*3+2] = r * Math.sin(theta);
            
            targetColors[i*3]   = intensity * 1.2; 
            targetColors[i*3+1] = intensity * 1.2;
            targetColors[i*3+2] = intensity * 1.2;
        } else {
            // Atmosphere/Sphere
            const phi = Math.acos(-1 + (2 * Math.random()));
            const theta = Math.sqrt(particleCount * Math.PI) * phi;
            const r = 16 * (0.8 + Math.random() * 0.2); 
            
            targets[i*3]     = r * Math.cos(theta) * Math.sin(phi);
            targets[i*3+1] = r * Math.sin(theta) * Math.sin(phi);
            targets[i*3+2] = r * Math.cos(phi);
            
            targetColors[i*3]   = intensity * 0.5;
            targetColors[i*3+1] = intensity * 0.5;
            targetColors[i*3+2] = intensity * 0.5; 
        }
    }
}

function generateBuddha() {
    for (let i = 0; i < particleCount; i++) {
        const h = Math.random();
        let x, y, z;
        
        if (h < 0.2) {
            // Base / Lotus outline
            const t = Math.random() * Math.PI * 2;
            const r = Math.random() * 22;
            x = r * Math.cos(t) * 1.4;
            y = -18 + h * 30; // -18 to -12
            z = r * Math.sin(t) * 0.7;
        } else if (h < 0.6) {
            // Torso
            const t = Math.random() * Math.PI * 2;
            const taper = 1.1 - (h - 0.2) * 1.5;
            const r = Math.random() * 16 * taper;
            x = r * Math.cos(t);
            y = -12 + (h - 0.2) * 45; // -12 to 6
            z = r * Math.sin(t) * 0.8 + 1.5; 
        } else if (h < 0.8) {
            // Shoulders
            const t = Math.random() * Math.PI * 2;
            const taper = 1.4 - (h - 0.6) * 3.0;
            const r = Math.random() * 11 * Math.max(taper, 0.4);
            x = r * Math.cos(t) * 1.2;
            y = 6 + (h - 0.6) * 40; // 6 to 14
            z = r * Math.sin(t) * 0.6;
        } else {
            // Head
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            const r = 5.5 * Math.cbrt(Math.random());
            x = r * Math.sin(phi) * Math.cos(theta);
            y = 19 + r * Math.sin(phi) * Math.sin(theta);
            z = r * Math.cos(phi);
        }
        
        targets[i*3]     = x;
        targets[i*3+1] = y;
        targets[i*3+2] = z;
        
        const intensity = 0.5 + Math.random() * 0.5;
        targetColors[i*3]   = intensity;
        targetColors[i*3+1] = intensity;
        targetColors[i*3+2] = intensity;
    }
}

function generateFireworks() {
    for (let i = 0; i < particleCount; i++) {
        // Spherical Starburst
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        
        // Clusters near the edge
        const r = 20 + Math.pow(Math.random(), 0.5) * 12; 
        
        targets[i*3]     = r * Math.sin(phi) * Math.cos(theta);
        targets[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
        targets[i*3+2] = r * Math.cos(phi);
        
        // Allow random bright RGB per particle for fireworks to override the base color nicely
        targetColors[i*3]   = 0.5 + Math.random() * 0.5;
        targetColors[i*3+1] = 0.5 + Math.random() * 0.5;
        targetColors[i*3+2] = 0.5 + Math.random() * 0.5;
    }
}

// -------------------------
// 4. UI Events & Logic
// -------------------------
function setTemplate(type) {
    switch(type) {
        case 'hearts': generateHearts(); break;
        case 'flowers': generateFlowers(); break;
        case 'saturn': generateSaturn(); break;
        case 'buddha': generateBuddha(); break;
        case 'fireworks': generateFireworks(); break;
    }
}

document.querySelectorAll('.template-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.template-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        setTemplate(e.target.id.replace('btn-', ''));
    });
});

document.getElementById('color-picker').addEventListener('input', (e) => {
    customMaterial.uniforms.baseColor.value.set(e.target.value);
});

// First initialization
generateHearts();

// -------------------------
// 5. Animation Loop
// -------------------------
const clock = new THREE.Clock();

// Hand tracking state
let handsDetected = false;
let targetTension = 0;
let animatedTension = 0;

function animate() {
    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();
    const delta = clock.getDelta();

    customMaterial.uniforms.time.value = time;

    // Interpolate Particle Positions and Colors on CPU for smooth transitions
    const posAttr = geometry.attributes.position;
    const colAttr = geometry.attributes.color;
    let needsPosUpdate = false;
    let needsColUpdate = false;
    
    for (let i = 0; i < particleCount * 3; i++) {
        // Position morphing
        const diffP = targets[i] - posAttr.array[i];
        if (Math.abs(diffP) > 0.01) {
            posAttr.array[i] += diffP * 0.06;
            needsPosUpdate = true;
        }
        
        // Color morphing
        const diffC = targetColors[i] - colAttr.array[i];
        if (Math.abs(diffC) > 0.005) {
            colAttr.array[i] += diffC * 0.05;
            needsColUpdate = true;
        }
    }
    if (needsPosUpdate) posAttr.needsUpdate = true;
    if (needsColUpdate) colAttr.needsUpdate = true;

    // Handle Camera Fallback & Hand Tension Smoothness
    if (!handsDetected) {
        // Gentle breathing tension automatically if no hands
        targetTension = Math.sin(time * 1.5) * 0.05 + 0.05; 
        // Restore group scale to 1.0 gracefully
        particleSystem.scale.lerp(new THREE.Vector3(1, 1, 1), 0.03);
    } else {
        // Hand detected: Scale based on tension
        const tensionScale = 1.0 + Math.pow(targetTension, 1.2) * 1.5;
        particleSystem.scale.lerp(new THREE.Vector3(tensionScale, tensionScale, tensionScale), 0.15);
    }

    // Smooth tension uniformly applied in shader
    animatedTension += (targetTension - animatedTension) * 0.1;
    customMaterial.uniforms.tension.value = animatedTension;

    controls.update();
    renderer.render(scene, camera);
}
animate();

// Subscribing to view resizes
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// -------------------------
// 6. MediaPipe Hand Tracking
// -------------------------
const videoElement = document.getElementById('video-element');
const statusElement = document.getElementById('status');
const statusContainer = document.getElementById('status-container');

let lastDetectionTime = Date.now();

function calculateTension(landmarks) {
    // A simple metric: average distance between wrist (0) and finger tips
    const wrist = landmarks[0];
    const tips = [8, 12, 16, 20]; // Index, middle, ring, pinky
    let totalDist = 0;
    
    tips.forEach(tipIdx => {
        const tip = landmarks[tipIdx];
        const dx = tip.x - wrist.x;
        const dy = tip.y - wrist.y;
        const dz = tip.z - wrist.z;
        totalDist += Math.sqrt(dx*dx + dy*dy + dz*dz);
    });
    
    const avgDist = totalDist / tips.length;
    
    // Typical avgDist range: 
    // - fully open palm: ~0.4 -> low tension
    // - closed fist: ~0.1 -> high tension
    // Normalize so closed = 1.0, open = 0.0
    let t = (0.4 - avgDist) / 0.25; 
    return Math.max(0, Math.min(1, t)); // clamp
}

function onResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        handsDetected = true;
        lastDetectionTime = Date.now();
        statusElement.innerText = "Hands Detected (Live Active)";
        statusElement.style.color = "#00ff66";
        statusContainer.style.borderLeftColor = "#00ff66";

        let maxTension = 0;
        for (const landmarks of results.multiHandLandmarks) {
            const t = calculateTension(landmarks);
            if (t > maxTension) {
                maxTension = t;
            }
        }
        targetTension = maxTension;
    } else {
        targetTension = 0;
        if (Date.now() - lastDetectionTime > 800) {
            handsDetected = false;
            statusElement.innerText = "No hands detected. Idle anim...";
            statusElement.style.color = "#ffaa00";
            statusContainer.style.borderLeftColor = "#ffaa00";
        }
    }
}

const hands = new Hands({
    locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
    }
});

hands.setOptions({
    maxNumHands: 2,
    modelComplexity: 1, // 0 is faster but less accurate, 1 is standard
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
});
hands.onResults(onResults);

const cameraUtil = new Camera(videoElement, {
    onFrame: async () => {
        await hands.send({image: videoElement});
    },
    width: 640,
    height: 480
});

cameraUtil.start()
    .then(() => {
        statusElement.innerText = "Camera Active. Show your hands.";
        statusElement.style.color = "#00d2ff";
        statusContainer.style.borderLeftColor = "#00d2ff";
    })
    .catch(e => {
        console.error("Camera error:", e);
        statusElement.innerText = "Camera Access Denied or Failed.";
        statusElement.style.color = "#ff4444";
        statusContainer.style.borderLeftColor = "#ff4444";
    });
