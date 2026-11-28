// ============================================================
// BUDak KL — Phase 2.2 (WASD + vertical camera fixed)
// ============================================================

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ---------- SCENE ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 60, 140);

const camera = new THREE.PerspectiveCamera(
  60, window.innerWidth / window.innerHeight, 0.1, 500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// ---------- LIGHTING ----------
scene.add(new THREE.HemisphereLight(0xffffff, 0x444466, 0.9));
const sun = new THREE.DirectionalLight(0xfff2cc, 1.2);
sun.position.set(30, 60, 20);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -60;
sun.shadow.camera.right = 60;
sun.shadow.camera.top = 60;
sun.shadow.camera.bottom = -60;
scene.add(sun);

// ---------- GROUND ----------
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshStandardMaterial({ color: 0x3a3a3a })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0x9a9a9a });
const sw1 = new THREE.Mesh(new THREE.BoxGeometry(200, 0.2, 8), sidewalkMat);
sw1.position.set(0, 0.1, 14);
sw1.receiveShadow = true;
scene.add(sw1);
const sw2 = sw1.clone(); sw2.position.z = -14; scene.add(sw2);

const lineMat = new THREE.MeshBasicMaterial({ color: 0xffffcc });
for (let i = -80; i <= 80; i += 8) {
  const dash = new THREE.Mesh(new THREE.BoxGeometry(4, 0.01, 0.4), lineMat);
  dash.position.set(i, 0.02, 0);
  scene.add(dash);
}

// ---------- BUILDINGS ----------
const buildingColors = [0xe8c39e, 0xc8d8e8, 0xf2d3b3, 0xb8c8d8, 0xe8d0a0, 0xd0b0a0];

function makeBuilding(x, z, w, d, h, color) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.85 })
  );
  mesh.position.set(x, h / 2, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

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

makeBuilding(-30, 20, 12, 10, 14, buildingColors[0]);
makeBuilding(-15, 20, 12, 10, 20, buildingColors[1]);
makeBuilding(0, 20, 12, 10, 10, buildingColors[2]);
makeBuilding(15, 20, 12, 10, 16, buildingColors[3]);
makeBuilding(30, 20, 12, 10, 12, buildingColors[4]);
makeBuilding(-30, -20, 12, 10, 18, buildingColors[5]);
makeBuilding(-15, -20, 12, 10, 12, buildingColors[0]);
makeBuilding(0, -20, 12, 10, 22, buildingColors[1]);
makeBuilding(15, -20, 12, 10, 14, buildingColors[2]);
makeBuilding(30, -20, 12, 10, 16, buildingColors[3]);

// ---------- MAMAK STALLS ----------
function makeMamakStall(x, z) {
  const group = new THREE.Group();
  const table = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.15, 2),
    new THREE.MeshStandardMaterial({ color: 0xcc3333 })
  );
  table.position.y = 1;
  table.castShadow = true;
  group.add(table);

  const legMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  for (const [lx, lz] of [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), legMat);
    leg.position.set(lx, 0.5, lz);
    group.add(leg);
  }
  const umb = new THREE.Mesh(
    new THREE.ConeGeometry(2.5, 1.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xffcc00 })
  );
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
const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.4, 1.2, 4, 8),
  new THREE.MeshStandardMaterial({ color: 0xcc3333 })
);
body.position.y = 1.2;
body.castShadow = true;
player.add(body);

const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.35, 16, 16),
  new THREE.MeshStandardMaterial({ color: 0xf2c896 })
);
head.position.y = 2.1;
head.castShadow = true;
player.add(head);

// "Nose" cone so you can see facing direction
const nose = new THREE.Mesh(
  new THREE.ConeGeometry(0.1, 0.3, 8),
  new THREE.MeshStandardMaterial({ color: 0x000000 })
);
nose.position.set(0, 2.1, 0.35);
nose.rotation.x = Math.PI / 2;
player.add(nose);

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

// ============================================================
// THIRD-PERSON CAMERA — FIXED
// ============================================================
// yaw   : horizontal orbit angle (mouse X)
// pitch : vertical orbit angle (mouse Y), 0 = level, positive = camera BELOW target looking UP
// We define it so that moving mouse UP tilts the camera to look UP at the player.
// ============================================================
let yaw = 0;
let pitch = 0.35;
const PITCH_MIN = -1.2;
const PITCH_MAX = 1.2;
const CAM_DISTANCE = 8;
const CAM_HEIGHT_TARGET = 1.6;

// ---------- INPUT ----------
const keys = {};
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'Escape') document.exitPointerLock?.();
});
window.addEventListener('keyup', e => keys[e.code] = false);

renderer.domElement.addEventListener('click', () => {
  renderer.domElement.requestPointerLock();
});

document.addEventListener('mousemove', e => {
  if (document.pointerLockElement !== renderer.domElement) return;
  yaw -= e.movementX * 0.0025;
  // FIXED: pitch sign flipped so mouse-up looks up, mouse-down looks down
  pitch -= e.movementY * 0.0025;
  pitch = Math.max(PITCH_MIN, Math.min(PITCH_MAX, pitch));
});

// ---------- PHYSICS ----------
let velocityY = 0;
let isOnGround = true;
const GRAVITY = -25;
const JUMP_POWER = 9;
const SPEED = 6;

// Building collision boxes
const buildingBoxes = [];
scene.children.forEach(c => {
  if (c.geometry && c.geometry.type === 'BoxGeometry' && c.position.y > 3) {
    buildingBoxes.push(new THREE.Box3().setFromObject(c));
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

// ---------- CAMERA UPDATE ----------
const camTarget = new THREE.Vector3();
const camDesired = new THREE.Vector3();

function updateCamera(dt) {
  camTarget.copy(player.position);
  camTarget.y += CAM_HEIGHT_TARGET;

  // FIXED: when pitch is 0 -> camera is level behind player
  //        when pitch > 0 -> camera drops lower and looks UP
  //        when pitch < 0 -> camera rises and looks DOWN
  const horizDist = CAM_DISTANCE * Math.cos(pitch);
  const vertOffset = CAM_DISTANCE * Math.sin(pitch);

  camDesired.x = camTarget.x + Math.sin(yaw) * horizDist;
  camDesired.z = camTarget.z + Math.cos(yaw) * horizDist;
  camDesired.y = camTarget.y - vertOffset;   // <-- FIXED sign

  camera.position.lerp(camDesired, 1 - Math.pow(0.001, dt));
  camera.lookAt(camTarget);
}

// ---------- GAME LOOP ----------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // FIXED: WASD directions — W now moves forward relative to camera
  const forward = new THREE.Vector3( Math.sin(yaw), 0,  Math.cos(yaw)); // toward camera
  const right   = new THREE.Vector3( Math.cos(yaw), 0, -Math.sin(yaw));

  // ----- FOOLPROOF MOVEMENT -----
  const move = new THREE.Vector3();

  // Get the camera's actual look direction on the ground plane
  const camForward = new THREE.Vector3();
  camera.getWorldDirection(camForward);
  camForward.y = 0;
  camForward.normalize();

  // Right = perpendicular to camera forward
  const camRight = new THREE.Vector3();
  camRight.crossVectors(camForward, new THREE.Vector3(0, 1, 0)).normalize();

  // W = toward where camera faces
  if (keys['KeyW']) move.add(camForward);
  if (keys['KeyS']) move.sub(camForward);
  if (keys['KeyD']) move.add(camRight);
  if (keys['KeyA']) move.sub(camRight);

  if (move.length() > 0) move.normalize();
  // ----- END FOOLPROOF MOVEMENT -----

  // Horizontal movement + collision
  const nextPos = player.position.clone().add(move.clone().multiplyScalar(SPEED * dt));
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

  // Jump / gravity
  if (keys['Space'] && isOnGround) {
    velocityY = JUMP_POWER;
    isOnGround = false;
  }
  velocityY += GRAVITY * dt;
  player.position.y += velocityY * dt;
  if (player.position.y <= 0) {
    player.position.y = 0;
    velocityY = 0;
    isOnGround = true;
  }

  // Rotate player body to face movement direction
  if (move.length() > 0.1) {
    const targetAngle = Math.atan2(move.x, move.z);
    let diff = targetAngle - player.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.rotation.y += diff * 0.25;
  }

  // NPC proximity
  let nearest = null;
  let nearestDist = 3;
  for (const npc of npcs) {
    const d = player.position.distanceTo(npc.position);
    if (d < nearestDist) { nearestDist = d; nearest = npc; }
  }
  if (nearest && !activeNPC) showDialogue(nearest);
  else if (!nearest && activeNPC) hideDialogue();

  updateCamera(dt);
  renderer.render(scene, camera);
}

animate();

// ---------- RESIZE ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

document.getElementById('loading')?.remove();
