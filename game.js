// ============================================================
// BUDak KL — Phase 3: Combat + Abilities + Customization
// ============================================================

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ============================================================
// 0. GAME STATE
// ============================================================
const gameState = {
  skinColor: 0xf2c896,
  shirtColor: 0xcc3333,
  hairColor: 0x222222,
  archetype: 'athlete',
  money: 3.5,
  level: 1,
  abilities: [],
};

// ============================================================
// 1. ABILITY DEFINITIONS (5 per archetype)
// ============================================================
const ABILITIES = {
  athlete: [
    { name: 'Sprint',        icon: '🏃', cooldown: 8,  type: 'buff',  desc: 'Speed x2 for 4s' },
    { name: 'Lompat Pagar',  icon: '🦘', cooldown: 10, type: 'jump',  desc: 'Super jump' },
    { name: 'Slide Tackle',  icon: '🛝', cooldown: 6,  type: 'dash',  desc: 'Dash forward' },
    { name: 'Baling Kasut',  icon: '🩴', cooldown: 5,  type: 'stun',  desc: 'Throw slipper (stuns)' },
    { name: 'Lari Dari Polis', icon: '🚔', cooldown: 25, type: 'buff', desc: 'ULTIMATE: infinite sprint 6s' },
  ],
  art: [
    { name: 'Spray Can',     icon: '🎨', cooldown: 6,  type: 'stun',  desc: 'Spray in front (stuns)' },
    { name: 'Busk',          icon: '🎸', cooldown: 10, type: 'aoe',   desc: 'NPCs dance (freeze 4s)' },
    { name: 'Viral Clip',    icon: '📱', cooldown: 15, type: 'buff',  desc: 'Next kill = +followers' },
    { name: 'Mural',         icon: '🖼️', cooldown: 12, type: 'spawn', desc: 'Fake SALE sign distracts' },
    { name: 'Pameran Seni',  icon: '🎭', cooldown: 25, type: 'aoe',   desc: 'ULTIMATE: freeze all 10s' },
  ],
  science: [
    { name: 'Hack CCTV',     icon: '💻', cooldown: 12, type: 'buff',  desc: 'Invisible to enemies 10s' },
    { name: 'Smoke Bomb',    icon: '💨', cooldown: 8,  type: 'aoe',   desc: 'Smoke cloud (blind)' },
    { name: 'Siren Palsu',   icon: '🚨', cooldown: 10, type: 'aoe',   desc: 'Fake siren (enemies flee)' },
    { name: 'EMP',           icon: '⚡', cooldown: 14, type: 'stun',  desc: 'Disable electronics' },
    { name: 'Hack LRT',      icon: '🚆', cooldown: 30, type: 'spawn', desc: 'ULTIMATE: LRT flattens' },
  ],
  politics: [
    { name: 'Ceramah',       icon: '📢', cooldown: 12, type: 'aoe',   desc: 'Turn NPCs to allies' },
    { name: 'Janji Manis',   icon: '🤝', cooldown: 8,  type: 'stun',  desc: 'Enemy stops 8s' },
    { name: 'Fake Saman',    icon: '📝', cooldown: 10, type: 'stun',  desc: 'Enemy flees in panic' },
    { name: 'Bribe',         icon: '💵', cooldown: 6,  type: 'aoe',   desc: 'Pay enemy to leave (-RM5)' },
    { name: 'Pilihan Raya',  icon: '🗳️', cooldown: 28, type: 'aoe',   desc: 'ULTIMATE: freeze all 10s' },
  ],
  gang: [
    { name: 'Tinju',         icon: '🥊', cooldown: 1,  type: 'melee', desc: 'Punch combo' },
    { name: 'Rempit Backup', icon: '🏍️', cooldown: 20, type: 'spawn', desc: 'Spawn 2 rempit allies' },
    { name: 'Botol Pecah',   icon: '🍾', cooldown: 10, type: 'dot',   desc: 'Bleed over time' },
    { name: 'Motorcuri',     icon: '🚴', cooldown: 15, type: 'buff',  desc: 'Steal bike = faster' },
    { name: 'Geng Besar',    icon: '👥', cooldown: 30, type: 'spawn', desc: 'ULTIMATE: 5 allies 15s' },
  ],
};

// ============================================================
// 2. UI NAVIGATION
// ============================================================
const loadingScreen = document.getElementById('loading-screen');
const customizeScreen = document.getElementById('customize-screen');
const archetypeScreen = document.getElementById('archetype-screen');
const gameScreen = document.getElementById('game-screen');

function showScreen(s) {
  [loadingScreen, customizeScreen, archetypeScreen, gameScreen].forEach(el => el.classList.add('hidden'));
  s.classList.remove('hidden');
}

// ============================================================
// 3. CHARACTER CUSTOMIZATION
// ============================================================
const SKINS = [0xf2c896, 0xd4a373, 0xa06a3a, 0x6b4423, 0x3d2817];
const SHIRTS = [0xcc3333, 0x3366cc, 0x33aa55, 0xaa33cc, 0xffaa00, 0x222222, 0xffffff];
const HAIRS = [0x222222, 0x8b4513, 0xd4a017, 0xcc6666, 0x4444cc, 0xaaaaaa];

function renderSwatches(containerId, colors, property) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  colors.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'swatch';
    sw.style.background = '#' + c.toString(16).padStart(6, '0');
    if (gameState[property] === c) sw.classList.add('selected');
    sw.addEventListener('click', () => {
      gameState[property] = c;
      container.querySelectorAll('.swatch').forEach(s => s.classList.remove('selected'));
      sw.classList.add('selected');
      updatePreview();
    });
    container.appendChild(sw);
  });
}

function updatePreview() {
  document.getElementById('preview-head').style.background = '#' + gameState.skinColor.toString(16).padStart(6, '0');
  document.getElementById('preview-body').style.background = '#' + gameState.shirtColor.toString(16).padStart(6, '0');
  document.getElementById('preview-hair').style.background = '#' + gameState.hairColor.toString(16).padStart(6, '0');
}

renderSwatches('skin-swatches', SKINS, 'skinColor');
renderSwatches('shirt-swatches', SHIRTS, 'shirtColor');
renderSwatches('hair-swatches', HAIRS, 'hairColor');
updatePreview();

document.getElementById('to-archetype-btn').addEventListener('click', () => {
  showScreen(archetypeScreen);
});

// Archetype selection
document.querySelectorAll('.archetype-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.archetype-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    gameState.archetype = card.dataset.arch;
    setTimeout(() => startGame(), 300);
  });
});

// ============================================================
// 4. THREE.JS SCENE
// ============================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 60, 140);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 500);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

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

// Ground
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

// Buildings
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

// Mamak stalls
function makeMamakStall(x, z) {
  const group = new THREE.Group();
  const table = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.15, 2),
    new THREE.MeshStandardMaterial({ color: 0xcc3333 })
  );
  table.position.y = 1;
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

// Player
const player = new THREE.Group();
const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.4, 1.2, 4, 8),
  new THREE.MeshStandardMaterial({ color: gameState.shirtColor })
);
body.position.y = 1.2;
body.castShadow = true
