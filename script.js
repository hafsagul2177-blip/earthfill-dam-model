
import * as THREE from 'https://esm.sh/three@0.170.0';

import { OrbitControls } from 'https://esm.sh/three@0.170.0/examples/jsm/controls/OrbitControls.js';


// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xeaf1f7);

// Camera
const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);

camera.position.set(65, 45, 90);

// Renderer
const container = document.getElementById("dam3d");

const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Camera controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(50, 100, 50);
scene.add(light);

// Ground
const ground = new THREE.Mesh(
  new THREE.BoxGeometry(120, 2, 120),
  new THREE.MeshStandardMaterial({ color: 0x82946d })
);
ground.position.y = -1;
scene.add(ground);

// Dam cross-section
const shape = new THREE.Shape();

shape.moveTo(-24, 0);
shape.lineTo(24, 0);
shape.lineTo(4, 8);
shape.lineTo(0, 8);

shape.closePath();

const damGeometry = new THREE.ExtrudeGeometry(shape, {
  depth: 80,
  bevelEnabled: false
});

const damMaterial = new THREE.MeshStandardMaterial({
  color: 0xb68b58,
  roughness: 1
});

const dam = new THREE.Mesh(damGeometry, damMaterial);
dam.position.z = -40;
scene.add(dam);


 // Function to create internal dam zones
function addZone(points, color) {

  const zoneShape = new THREE.Shape();

  zoneShape.moveTo(points[0][0], points[0][1]);

  for (let i = 1; i < points.length; i++) {
    zoneShape.lineTo(points[i][0], points[i][1]);
  }

  zoneShape.closePath();

  const geometry = new THREE.ExtrudeGeometry(zoneShape, {
    depth: 80,
    bevelEnabled: false
  });

  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 1
  });

  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.z = -40;
  scene.add(mesh);

  return mesh;
}

// Impervious clay core
addZone([
  [0.5, 0],
  [1.5, 0],
  [1.5, 8],
  [0.5, 8]
], 0x8b4513);

// Upstream filter
addZone([
  [-0.5, 0],
  [0.5, 0],
  [0.5, 8],
  [-0.5, 8]
], 0xe8d28a);

// Downstream filter
addZone([
  [1.5, 0],
  [2.5, 0],
  [2.5, 8],
  [1.5, 8]
], 0xd6c18b);

// Drainage blanket
addZone([
  [-3, 0],
  [8, 0],
  [8, 0.8],
  [-3, 0.8]
], 0x777777);


// Water reservoir
const water = new THREE.Mesh(
  new THREE.BoxGeometry(30, 4, 80),
  new THREE.MeshStandardMaterial({
    color: 0x2196e0,
    transparent: true,
    opacity: 0.55
  })
);

water.position.set(-32, 2, 0);
scene.add(water);

// =================================
// SPILLWAY STRUCTURE
// =================================

const concreteMaterial = new THREE.MeshStandardMaterial({
  color: 0xb8b8b8,
  roughness: 0.85
});

const spillwayBase = new THREE.Mesh(
  new THREE.BoxGeometry(20, 1, 14),
  concreteMaterial
);

spillwayBase.position.set(36, 0.5, 0);
scene.add(spillwayBase);

// Spillway side walls
const wall1 = new THREE.Mesh(
  new THREE.BoxGeometry(20, 3, 0.7),
  concreteMaterial
);

wall1.position.set(36, 2, -6.5);
scene.add(wall1);

const wall2 = new THREE.Mesh(
  new THREE.BoxGeometry(20, 3, 0.7),
  concreteMaterial
);

wall2.position.set(36, 2, 6.5);
scene.add(wall2);

// Spillway water
const spillwayWater = new THREE.Mesh(
  new THREE.BoxGeometry(18, 0.15, 10),
  new THREE.MeshStandardMaterial({
    color: 0x168de2,
    transparent: true,
    opacity: 0.75
  })
);

spillwayWater.position.set(36, 1.1, 0);
scene.add(spillwayWater);


// =================================
// OUTLET PIPE
// =================================

const pipe = new THREE.Mesh(
  new THREE.CylinderGeometry(0.65, 0.65, 32, 24),
  new THREE.MeshStandardMaterial({
    color: 0x555b63,
    metalness: 0.5,
    roughness: 0.4
  })
);

pipe.rotation.z = Math.PI / 2;
pipe.position.set(4, 1.5, 0);
scene.add(pipe);

// Outlet water
const outletWater = new THREE.Mesh(
  new THREE.CylinderGeometry(0.35, 0.35, 8, 20),
  new THREE.MeshStandardMaterial({
    color: 0x168de2
  })
);

outletWater.rotation.z = Math.PI / 2;
outletWater.position.set(23, 1.5, 0);
scene.add(outletWater);

/* =================================
   3D ENGINEERING DIMENSIONS
================================= */

// Function to create dimension lines
function createDimension(start, end, color = 0xff3333) {

  const points = [
    new THREE.Vector3(...start),
    new THREE.Vector3(...end)
  ];

  const geometry = new THREE.BufferGeometry()
    .setFromPoints(points);

  const material = new THREE.LineBasicMaterial({
    color: color,
    linewidth: 2
  });

  const line = new THREE.Line(geometry, material);
  scene.add(line);

  return line;
}

// Function to create dimension labels
function createLabel(message, position, color = "#173b58") {

  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, 512, 128);

  ctx.font = "bold 42px Arial";
  ctx.fillStyle = color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillText(message, 256, 64);

  const texture = new THREE.CanvasTexture(canvas);

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true
  });

  const sprite = new THREE.Sprite(material);

  sprite.position.set(...position);
  sprite.scale.set(12, 3, 1);

  scene.add(sprite);
}

// 1. Dam Height - 8 m
createDimension(
  [27, 0, -44],
  [27, 8, -44],
  0xff3333
);

createLabel(
  "HEIGHT = 8 m",
  [32, 4, -44],
  "#cc2222"
);

// 2. Base Width - 48 m
createDimension(
  [-24, -2, -44],
  [24, -2, -44],
  0x1677cc
);

createLabel(
  "BASE WIDTH = 48 m",
  [0, -3.5, -44],
  "#1677cc"
);

// 3. Crest Width - 4 m
createDimension(
  [0, 9, -44],
  [4, 9, -44],
  0x16834b
);

createLabel(
  "CREST = 4 m",
  [2, 11, -44],
  "#16834b"
);

// Animation loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();

// Controls
window.resetCamera = function() {
  camera.position.set(65, 45, 90);
  controls.target.set(0, 4, 0);
  controls.update();
};

window.toggleWater = function() {
  water.visible = !water.visible;
};

window.showSection = function() {
  dam.material.wireframe = !dam.material.wireframe;
};

// ENGINEERING CALCULATIONS

const damHeight = 8;
const crestWidth = 4;
const damLength = 80;

const upstreamSlope = 3;
const downstreamSlope = 2.5;

// Calculate base width
const baseWidth = crestWidth +
  (upstreamSlope * damHeight) +
  (downstreamSlope * damHeight);

// Calculate cross-sectional area
const crossArea =
  (crestWidth * damHeight) +
  (0.5 * (upstreamSlope + downstreamSlope)
  * damHeight * damHeight);

// Calculate approximate volume
const earthworkVolume = crossArea * damLength;

// Display calculated results
document.getElementById("heightValue").textContent =
  damHeight + " m";

document.getElementById("crestValue").textContent =
  crestWidth + " m";

document.getElementById("baseValue").textContent =
  baseWidth + " m";

document.getElementById("lengthValue").textContent =
  damLength + " m";

document.getElementById("areaValue").textContent =
  crossArea + " m²";

document.getElementById("volumeValue").textContent =
  earthworkVolume.toLocaleString() + " m³";
