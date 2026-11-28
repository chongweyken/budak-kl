// ============================================================
// BUDak KL — Phase 2 Prototype
// Three.js loaded from CDN. No build tools needed.
// ============================================================

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ---------- SCENE ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb); // KL sky blue
scene.fog = new THREE.Fog(0x87ceeb, 40, 120);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ---------- LIGHTING ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x444466, 0.9);
scene.add(hemi);

const sun = new THREE.DirectionalLight(0xfff2cc, 1.2);
sun.position.set(30, 60, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -60;
sun.shadow.camera.right = 60;
sun.shadow.camera.top = 60;
sun.shadow.camera.bottom = -60;
scene.add(sun);

// ---------- GROUND (road) ----------
const groundGeo = new THREE.PlaneGeometry(200, 200);
const groundMat = new THREE.MeshStandardMaterial({ color: 0x3a3a3a });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Sidewalk strips
const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x9a9a9a });
const sw1 = new THREE.Mesh(new THREE.BoxGeometry(200, 0.2, 8), sidewalkMat);
sw1.position.set(0, 0.1, 14);
sw1.receiveShadow = true;
scene.add(sw1);
const sw2 = sw1.clone();
sw2.position.z = -14;
scene.add(sw2);

// Road markings
const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffcc });
for (let i = -80; i <= 80; i += 8) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(4, 0.01, 0.4), lineMat);
  dash.position.set(i, 0.02, 0);
  scene.add(dash);
}

// ---------- BUILDINGS ----------
const buildingColors = [0xe8c39e, 0xc8d8e8, 0xf2d3b3, 0xb8c8d8, 0xe8d0a0, 0xd0b0a0];

function makeBuilding(x, z, w, d, h, color) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.85 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  // Windows (simple dark strips)
  const winMat = new THREE.MeshBasicMaterial({ color: 0x2a3a5a });
  const rows = Math.floor(h / 3);
  const cols = Math.max(1, Math.floor(w / 3));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), winMat);
      win.position.set(
        x - w / 2 + 1.5 + c * (w - 3) / Math.max(1, cols - 1),
        2.5 + r * 3,
        z + d / 2 + 0.01
      );
      scene.add(win);
    }
  }
  return mesh;
}

// Left side buildings
makeBuilding(-30, 20, 12, 10, 14, buildingColors[0]);
makeBuilding(-15, 20, 12, 10, 20, buildingColors[1]);
makeBuilding(0, 20, 12, 10, 10, buildingColors[2]);
makeBuilding(15, 20, 12, 10, 16, buildingColors[3]);
makeBuilding(30, 20, 12, 10, 12, buildingColors[4]);

// Right side buildings
makeBuilding(-30, -20, 12, 10, 18, buildingColors[5]);
makeBuilding(-15, -20, 12, 10, 12, buildingColors[0]);
makeBuilding(0, -20, 12, 10, 22, buildingColors[1]);
makeBuilding(15, -20, 12, 10, 14, buildingColors[2]);
makeBuilding(30, -20, 12, 10, 16, buildingColors[3]);

// ---------- MAMAK STALL (signature) ----------
function makeMamakStall(x, z) {
  const group = new THREE.Group();

  const tableMat = new THREE.MeshStandardMaterial({ color: 0xcc3333 });
  const table = new THREE.Mesh(new THREE.BoxGeometry(3, 0.15, 2), tableMat);
  table.position.y = 1;
  table.castShadow = true;
  group.add(table);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  for (const [lx, lz] of [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), legMat);
    leg.position.set(lx, 0.5, lz);
    group.add(leg);
  }

  // Umbrella
  const umbGeo = new THREE.ConeGeometry(2.5, 1.2, 8);
  const umbMat = new THREE.MeshStandardMaterial({ color: 0xffcc00 });
  const umb = new THREE.Mesh(umbGeo, umbMat);
  umb.position.y = 3.2;
  umb.castShadow = true;
  group.add(umb);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 8), legMat);
  pole.position.y = 1.5;
  group.add(pole);

  group.position.set(x, 0, z);
  scene.add(group);
}

makeMamakStall(-8, 12);
makeMamakStall(8, 12);
makeMamakStall(0, -12);

// ---------- PLAYER ----------
const player = new THREE.Group();

const bodyMat = new THREE.MeshStandardMaterial({ color: 0xcc3333 });
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.2, 4, 8), bodyMat);
body.position.y = 1.2;
body.castShadow = true;
player.add(body);

const headMat = new THREE.MeshStandardMaterial({ color: 0xf2c896 });
const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), headMat);
head.position.y = 2.1;
head.castShadow = true;
player.add(head);

player.position.set(0, 0, 5);
scene.add(player);

// ---------- NPCs ----------
const npcs = [];
const npcData = [
  { name: 'Uncle Sam', line: 'Boss, mau teh tarik? Satu ringgit je.', color: 0x3399cc, x: -8, z: 10 },
  { name: 'Makcik Nora', line: 'Eh budak, kenapa luar rumah malam-malam?', color: 0xcc66cc, x: 8, z: 10 },
  { name: 'Ah Keong', line: 'Woi, jangan kacau kedai saya ah.', color: 0x66cc66, x: 0, z: -10 },
];

for (const d of npcData) {
  const npc = new THREE.Group();
  const nb = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.4, 1.2, 4, 8),
    new THREE.MeshStandardMaterial({ color: d.color })
  );
  nb.position.y = 1.2;
  nb.castShadow = true;
  npc.add(nb);
  const nh = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xf2c896 })
  );
  nh.position.y = 2.1;
  nh.castShadow = true;
  npc.add(nh);
  npc.position.set(d.x, 0, d.z);
  npc.userData = d;
  scene.add(npc);
  npcs.push(npc);
}

// ---------- INPUT ----------
const keys = {};
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

// Mouse look
let yaw = 0, pitch = 0;
renderer.domElement.addEventListener('click', () => {
  renderer.domElement.requestPointerLock();
});
document.addEventListener('mousemove', e => {
  if (document.pointerLockElement === renderer.domElement) {
    yaw -= e.movementX * 0.0025;
    pitch -= e.movementY * 0.0025;
    pitch = Math.max(-1.2, Math.min(1.2, pitch));
  }
});

// ---------- PHYSICS (simple) ----------
let velocityY = 0;
let isOnGround = true;
const gravity = -25;
const jumpPower = 9;
const speed = 6;

// Simple collision with buildings (axis-aligned boxes)
const buildingBoxes = [];
scene.children.forEach(c => {
  if (c.geometry && c.geometry.type === 'BoxGeometry' && c.position.y > 3) {
    const b = new THREE.Box3().setFromObject(c);
    buildingBoxes.push(b);
  }
});

// ---------- DIALOGUE ----------
const dialogueEl = document.getElementById('dialogue');
const dialogueName = document.getElementById('dialogue-name');
const dialogueText = document.getElementById('dialogue-text');
let activeNPC = null;

function showDialogue(npc) {
  dialogueName.textContent = npc.userData.name;
  dialogueText.textContent = npc.userData.line;
  dialogueEl.classList.add('visible');
  activeNPC = npc;
}
function hideDialogue() {
  dialogueEl.classList.remove('visible');
  activeNPC = null;
}

// ---------- CAMERA ----------
const camOffset = new THREE.Vector3(0, 3.5, 6);

function updateCamera() {
  const camDir = new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch)
  );
  const target = player.position.clone().add(new THREE.Vector3(0, 1.5, 0));
  const desired = target.clone().add(camDir.clone().multiplyScalar(-camOffset.z));
  desired.y = target.y + camOffset.y;
  camera.position.lerp(desired, 0.15);
  camera.lookAt(target);
}

// ---------- GAME LOOP ----------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // Movement direction relative to camera yaw
  const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
  const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
  const move = new THREE.Vector3();
  if (keys['KeyW']) move.add(forward);
  if (keys['KeyS']) move.sub(forward);
  if (keys['KeyD']) move.add(right);
  if (keys['KeyA']) move.sub(right);
  if (move.length() > 0) move.normalize();

  // Horizontal movement + collision
  const nextPos = player.position.clone().add(move.multiplyScalar(speed * dt));
  const playerBox = new THREE.Box3(
    new THREE.Vector3(nextPos.x - 0.4, nextPos.y, nextPos.z - 0.4),
    new THREE.Vector3(nextPos.x + 0.4, nextPos.y + 2, nextPos.z + 0.4)
  );
  let blocked = false;
  for (const b of buildingBoxes) {
    if (playerBox.intersectsBox(b)) { blocked = true; break; }
  }
  if (!blocked) {
    player.position.x = nextPos.x;
    player.position.z = nextPos.z;
  }

  // Vertical (gravity + jump)
  if (keys['Space'] && isOnGround) {
    velocityY = jumpPower;
    isOnGround = false;
  }
  velocityY += gravity * dt;
  player.position.y += velocityY * dt;
  if (player.position.y <= 0) {
    player.position.y = 0;
    velocityY = 0;
    isOnGround = true;
  }

  // Rotate player to face movement
  if (move.length() > 0.1) {
    const targetAngle = Math.atan2(move.x, move.z);
    let diff = targetAngle - player.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.rotation.y += diff * 0.2;
  }

  // NPC proximity check
  let nearest = null;
  let nearestDist = 3;
  for (const npc of npcs) {
    const d = player.position.distanceTo(npc.position);
    if (d < nearestDist) { nearestDist = d; nearest = npc; }
  }
  if (nearest && !activeNPC) showDialogue(nearest);
  else if (!nearest && activeNPC) hideDialogue();

  updateCamera();
  renderer.render(scene, camera);
}

animate();

// ---------- RESIZE ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- HIDE LOADING ----------
document.getElementById('loading')?.remove();
