// ============================================================
// BUDak KL — Phase 3.1 (camera fixed, collision, 1 enemy)
// ============================================================

import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

// ===================== STATE =====================
const S = {
  skin: 0xf2c896, shirt: 0xcc3333, hair: 0x222222,
  archetype: 'athlete', money: 3.5, level: 1, xp: 0,
  hp: 100, maxHp: 100, kills: 0, abilities: [],
};

let T = 0, velY = 0, onGround = true, yaw = 0, pitch = 0.3;
let scene, camera, renderer, player;
const keys = {}, enemies = [], helpers = [], effects = [], colliders = [];
const buffs = { speed: 1, speedUntil: 0, invisible: false, invisUntil: 0, punchMult: 1, punchUntil: 0, viral: false };
const abilityCD = [0, 0, 0, 0, 0];

const GRAVITY = -25, JUMP = 9, SPEED = 6;
const CAM_DIST = 8, CAM_HEIGHT = 1.8;
const PITCH_MIN = -0.5, PITCH_MAX = 1.3;

// ===================== ABILITY DEFS =====================
const ABILITY_DEFS = {
  athlete: [
    { name: 'Sprint', icon: '🏃', cd: 8, act: () => { buffs.speed = 2; buffs.speedUntil = T + 4; } },
    { name: 'Lompat Pagar', icon: '🦘', cd: 6, act: () => { velY = 18; onGround = false; } },
    { name: 'Slide Tackle', icon: '🛝', cd: 5, act: () => dashFwd(8) },
    { name: 'Baling Kasut', icon: '🩴', cd: 4, act: () => stunNearest(3) },
    { name: 'Lari Dari Polis', icon: '🚔', cd: 25, act: () => { buffs.speed = 3; buffs.speedUntil = T + 6; } },
  ],
  art: [
    { name: 'Spray Can', icon: '🎨', cd: 5, act: () => stunNearest(2) },
    { name: 'Busk', icon: '🎸', cd: 10, act: () => freezeAll(4) },
    { name: 'Viral Clip', icon: '📱', cd: 15, act: () => { buffs.viral = true; } },
    { name: 'Mural', icon: '🖼️', cd: 12, act: () => freezeAll(3) },
    { name: 'Pameran Seni', icon: '🎭', cd: 25, act: () => freezeAll(8) },
  ],
  science: [
    { name: 'Hack CCTV', icon: '💻', cd: 12, act: () => { buffs.invisible = true; buffs.invisUntil = T + 8; } },
    { name: 'Smoke Bomb', icon: '💨', cd: 8, act: () => freezeAll(3) },
    { name: 'Siren Palsu', icon: '🚨', cd: 10, act: () => fleeAll() },
    { name: 'EMP', icon: '⚡', cd: 14, act: () => freezeAll(4) },
    { name: 'Hack LRT', icon: '🚆', cd: 30, act: () => { for (const e of enemies) if (e.userData.alive) damageEnemy(e, 20); } },
  ],
  politics: [
    { name: 'Ceramah', icon: '📢', cd: 12, act: () => freezeAll(3) },
    { name: 'Janji Manis', icon: '🤝', cd: 8, act: () => stunNearest(8) },
    { name: 'Fake Saman', icon: '📝', cd: 10, act: () => stunNearest(5) },
    { name: 'Bribe', icon: '💵', cd: 6, act: () => { if (S.money < 5) { showToast('❌ Not enough'); return false; } S.money -= 5; updateHUD(); const e = getNearestEnemy(15); if (e) { e.userData.alive = false; e.visible = false; } } },
    { name: 'Pilihan Raya', icon: '🗳️', cd: 28, act: () => freezeAll(10) },
  ],
  gang: [
    { name: 'Tinju', icon: '🥊', cd: 2, act: () => { buffs.punchMult = 2; buffs.punchUntil = T + 5; } },
    { name: 'Rempit Backup', icon: '🏍️', cd: 20, act: () => { spawnHelper(player.position.clone().add(new THREE.Vector3(2, 0, 0))); spawnHelper(player.position.clone().add(new THREE.Vector3(-2, 0, 0))); } },
    { name: 'Botol Pecah', icon: '🍾', cd: 10, act: () => { const e = getNearestEnemy(15); if (e) damageEnemy(e, 15); } },
    { name: 'Motorcuri', icon: '🚴', cd: 15, act: () => { buffs.speed = 2; buffs.speedUntil = T + 5; } },
    { name: 'Geng Besar', icon: '👥', cd: 30, act: () => { for (let i = 0; i < 3; i++) spawnHelper(player.position.clone().add(new THREE.Vector3(Math.cos(i * 2) * 3, 0, Math.sin(i * 2) * 3))); } },
  ],
};

// ===================== DOM =====================
const $ = id => document.getElementById(id);
const screens = { loading: $('loading-screen'), customize: $('customize-screen'), archetype: $('archetype-screen'), game: $('game-screen') };
function showScreen(name) { Object.values(screens).forEach(s => s.classList.add('hidden')); screens[name].classList.remove('hidden'); }

// ===================== CUSTOMIZATION =====================
const SKINS = [0xf2c896, 0xd4a373, 0xa06a3a, 0x6b4423, 0x3d2817];
const SHIRTS = [0xcc3333, 0x3366cc, 0x33aa55, 0xaa33cc, 0xffaa00, 0x222222, 0xffffff];
const HAIRS = [0x222222, 0x8b4513, 0xd4a017, 0xcc6666, 0x4444cc, 0xaaaaaa];

function makeSwatches(containerId, colors, prop) {
  const el = $(containerId);
  el.innerHTML = '';
  colors.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'swatch';
    sw.style.background = '#' + c.toString(16).padStart(6, '0');
    if (S[prop] === c) sw.classList.add('selected');
    sw.onclick = () => {
      S[prop] = c;
      [...el.children].forEach(x => x.classList.remove('selected'));
      sw.classList.add('selected');
      updatePreview();
    };
    el.appendChild(sw);
  });
}
function updatePreview() {
  $('preview-head').style.background = '#' + S.skin.toString(16).padStart(6, '0');
  $('preview-body').style.background = '#' + S.shirt.toString(16).padStart(6, '0');
  $('preview-hair').style.background = '#' + S.hair.toString(16).padStart(6, '0');
}
makeSwatches('skin-swatches', SKINS, 'skin');
makeSwatches('shirt-swatches', SHIRTS, 'shirt');
makeSwatches('hair-swatches', HAIRS, 'hair');
updatePreview();

$('to-archetype-btn').onclick = () => showScreen('archetype');
document.querySelectorAll('.archetype-card').forEach(card => {
  card.onclick = () => {
    document.querySelectorAll('.archetype-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    S.archetype = card.dataset.arch;
    setTimeout(startGame, 250);
  };
});

// ===================== START =====================
function startGame() {
  showScreen('game');
  buildScene();
  buildPlayer();
  buildEnemies();
  buildAbilitiesUI();
  updateHUD();
  addListeners();
  requestAnimationFrame(loop);
}

// ===================== SCENE =====================
function buildScene() {
  scene = new THREE.Scene();

  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 2; skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const grd = sctx.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, '#4a90e2');
  grd.addColorStop(0.55, '#87ceeb');
  grd.addColorStop(1, '#ffe0b3');
  sctx.fillStyle = grd;
  sctx.fillRect(0, 0, 2, 256);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  scene.add(new THREE.Mesh(
    new THREE.SphereGeometry(180, 32, 16),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, depthWrite: false })
  ));

  scene.fog = new THREE.Fog(0x87ceeb, 60, 160);

  camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 500);
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x444466, 0.9));
  const sun = new THREE.DirectionalLight(0xfff2cc, 1.3);
  sun.position.set(30, 60, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -70; sun.shadow.camera.right = 70;
  sun.shadow.camera.top = 70; sun.shadow.camera.bottom = -70;
  scene.add(sun);

  // Ground
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({ color: 0x4a7a4a })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Road
  const road = new THREE.Mesh(
    new THREE.BoxGeometry(300, 0.05, 16),
    new THREE.MeshStandardMaterial({ color: 0x3a3a3a })
  );
  road.position.y = 0.02;
  road.receiveShadow = true;
  scene.add(road);

  for (let i = -80; i <= 80; i += 8) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(4, 0.06, 0.4), new THREE.MeshBasicMaterial({ color: 0xffffcc }));
    d.position.set(i, 0.04, 0);
    scene.add(d);
  }

  // Sidewalks
  const sideMat = new THREE.MeshStandardMaterial({ color: 0xa8a8a8 });
  [10, -10].forEach(z => {
    const sw = new THREE.Mesh(new THREE.BoxGeometry(300, 0.2, 4), sideMat);
    sw.position.set(0, 0.1, z);
    sw.receiveShadow = true;
    scene.add(sw);
  });

  // Buildings + colliders
  const bColors = [0xe8c39e, 0xc8d8e8, 0xf2d3b3, 0xb8c8d8, 0xe8d0a0, 0xd0b0a0, 0xa0c8b8];
  for (let i = 0; i < 8; i++) {
    const x = -35 + i * 10;
    [-1, 1].forEach(side => {
      const h = 10 + Math.random() * 20;
      const w = 8, d = 10;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: bColors[Math.floor(Math.random() * bColors.length)], roughness: 0.85 })
      );
      mesh.position.set(x, h / 2, 24 * side);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);

      // Collider
      const box = new THREE.Box3(
        new THREE.Vector3(x - w / 2, 0, 24 * side - d / 2),
        new THREE.Vector3(x + w / 2, h, 24 * side + d / 2)
      );
      colliders.push(box);

      const winMat = new THREE.MeshBasicMaterial({ color: 0x2a3a5a });
      const rows = Math.floor(h / 3);
      for (let r = 0; r < rows; r++) for (let cI = 0; cI < 3; cI++) {
        const win = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), winMat);
        win.position.set(x - w / 2 + 1.5 + cI * (w - 3) / 2, 2.5 + r * 3, 24 * side + d / 2 * side + 0.01 * side);
        scene.add(win);
      }
    });
  }

  // Trees
  for (let i = 0; i < 24; i++) {
    const x = -70 + Math.random() * 140;
    const z = (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 5);
    makeTree(x, z);
  }
  for (let i = 0; i < 6; i++) makeCar(-60 + i * 22 + Math.random() * 6, (Math.random() - 0.5) * 6, Math.random() * Math.PI * 2);
  for (let i = 0; i < 8; i++) { makeLamp(-70 + i * 20, 13); makeLamp(-70 + i * 20, -13); }
  makeMamak(-8, 13);
  makeMamak(20, -13);

  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
}

function makeTree(x, z) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.5, 8), new THREE.MeshStandardMaterial({ color: 0x6b4423 }));
  trunk.position.y = 1.25; trunk.castShadow = true; g.add(trunk);
  const foliage = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 10), new THREE.MeshStandardMaterial({ color: 0x2e7a2e }));
  foliage.position.y = 3.4; foliage.castShadow = true; g.add(foliage);
  g.position.set(x, 0, z);
  scene.add(g);
}

function makeCar(x, z, rot) {
  const g = new THREE.Group();
  const colors = [0xcc3333, 0x3366cc, 0xffaa00, 0xffffff, 0x222222, 0x33aa55];
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1, 1.6), new THREE.MeshStandardMaterial({ color: colors[Math.floor(Math.random() * colors.length)], metalness: 0.4, roughness: 0.4 }));
  body.position.y = 0.75; body.castShadow = true; g.add(body);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.8, 1.4), new THREE.MeshStandardMaterial({ color: 0x88aacc, metalness: 0.6, roughness: 0.2 }));
  cabin.position.set(-0.2, 1.6, 0); cabin.castShadow = true; g.add(cabin);
  const wm = new THREE.MeshStandardMaterial({ color: 0x111111 });
  [[-1.1, 0.85], [1.1, 0.85], [-1.1, -0.85], [1.1, -0.85]].forEach(([wx, wz]) => {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 12), wm);
    w.rotation.x = Math.PI / 2; w.position.set(wx, 0.4, wz); g.add(w);
  });
  g.position.set(x, 0, z); g.rotation.y = rot;
  scene.add(g);
}

function makeLamp(x, z) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.15, 6, 8), new THREE.MeshStandardMaterial({ color: 0x333333 }));
  pole.position.y = 3; pole.castShadow = true; g.add(pole);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffee, emissive: 0xffcc00, emissiveIntensity: 1.5 }));
  bulb.position.y = 6; g.add(bulb);
  g.position.set(x, 0, z); scene.add(g);
}

function makeMamak(x, z) {
  const g = new THREE.Group();
  const table = new THREE.Mesh(new THREE.BoxGeometry(3, 0.15, 2), new THREE.MeshStandardMaterial({ color: 0xcc3333 }));
  table.position.y = 1; table.castShadow = true; g.add(table);
  const lm = new THREE.MeshStandardMaterial({ color: 0x222222 });
  [[-1.2, -0.7], [1.2, -0.7], [-1.2, 0.7], [1.2, 0.7]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), lm);
    leg.position.set(lx, 0.5, lz); g.add(leg);
  });
  const umb = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0xffcc00 }));
  umb.position.y = 3.2; umb.castShadow = true; g.add(umb);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3, 8), lm);
  pole.position.y = 1.5; g.add(pole);
  g.position.set(x, 0, z); scene.add(g);
}

// ===================== PLAYER =====================
function buildPlayer() {
  player = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.2, 4, 8), new THREE.MeshStandardMaterial({ color: S.shirt }));
  body.position.y = 1.2; body.castShadow = true; player.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), new THREE.MeshStandardMaterial({ color: S.skin }));
  head.position.y = 2.1; head.castShadow = true; player.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.37, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), new THREE.MeshStandardMaterial({ color: S.hair }));
  hair.position.y = 2.1; player.add(hair);
  player.position.set(0, 0, 5);
  scene.add(player);

  // Initialize camera at correct position so it doesn't fly in from origin
  const tgt = player.position.clone(); tgt.y += CAM_HEIGHT;
  const hd = CAM_DIST * Math.cos(pitch);
  const vo = CAM_DIST * Math.sin(pitch);
  camera.position.set(tgt.x + Math.sin(yaw) * hd, Math.max(0.5, tgt.y + vo), tgt.z + Math.cos(yaw) * hd);
  camera.lookAt(tgt);
}

// ===================== ENEMIES (just 1) =====================
function buildEnemies() {
  const e = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.2, 4, 8), new THREE.MeshStandardMaterial({ color: 0xff5555 }));
  body.position.y = 1.2; body.castShadow = true; e.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), new THREE.MeshStandardMaterial({ color: 0xffcc99 }));
  head.position.y = 2.1; head.castShadow = true; e.add(head);
  // Angry eyebrows
  const browMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const browL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.05), browMat);
  browL.position.set(-0.12, 2.2, 0.32); e.add(browL);
  const browR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.05), browMat);
  browR.position.set(0.12, 2.2, 0.32); e.add(browR);

  e.position.set(0, 0, -8);
  e.userData = { hp: 60, maxHp: 60, speed: 2.8, stunUntil: 0, lastAttack: 0, alive: true };
  scene.add(e);
  enemies.push(e);
}

// ===================== HELPERS =====================
function dashFwd(dist) {
  const fwd = new THREE.Vector3();
  camera.getWorldDirection(fwd);
  fwd.y = 0; fwd.normalize();
  const next = player.position.clone().add(fwd.multiplyScalar(dist));
  if (!collidesAt(next)) player.position.copy(next);
}
function collidesAt(pos) {
  const pb = new THREE.Box3(
    new THREE.Vector3(pos.x - 0.4, 0, pos.z - 0.4),
    new THREE.Vector3(pos.x + 0.4, 3, pos.z + 0.4)
  );
  for (const b of colliders) if (pb.intersectsBox(b)) return true;
  return false;
}
function getNearestEnemy(maxDist) {
  let best = null, bd = maxDist;
  for (const e of enemies) {
    if (!e.userData.alive) continue;
    const d = player.position.distanceTo(e.position);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function stunNearest(d) { const e = getNearestEnemy(15); if (e) { e.userData.stunUntil = T + d; spawnFx(e.position, 0xffff00); } }
function freezeAll(d) { for (const e of enemies) if (e.userData.alive) e.userData.stunUntil = T + d; }
function fleeAll() {
  for (const e of enemies) {
    if (!e.userData.alive) continue;
    const dir = e.position.clone().sub(player.position).normalize();
    e.position.add(dir.multiplyScalar(8));
    e.userData.stunUntil = T + 2;
  }
}
function spawnFx(pos, color) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }));
  m.position.copy(pos); m.position.y += 1.5;
  scene.add(m);
  effects.push({ mesh: m, life: 0.6 });
}
function spawnHelper(pos) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1, 4, 8), new THREE.MeshStandardMaterial({ color: 0xff6600 }));
  b.position.y = 1; g.add(b);
  g.position.copy(pos);
  scene.add(g);
  helpers.push({ mesh: g, life: 15 });
}

// ===================== COMBAT =====================
function punch() {
  const dmg = 10 * buffs.punchMult;
  for (const e of enemies) {
    if (!e.userData.alive) continue;
    if (player.position.distanceTo(e.position) < 3) {
      damageEnemy(e, dmg);
      const dir = e.position.clone().sub(player.position).normalize();
      e.position.add(dir.multiplyScalar(1));
    }
  }
  const fx = $('punch-fx');
  fx.classList.remove('punch'); void fx.offsetWidth; fx.classList.add('punch');
}

function damageEnemy(e, dmg) {
  e.userData.hp -= dmg;
  spawnFx(e.position, 0xff0000);
  if (e.userData.hp <= 0 && e.userData.alive) {
    e.userData.alive = false;
    e.visible = false;
    S.kills++;
    S.xp += 10;
    let reward = 5;
    if (buffs.viral) { reward = 10; buffs.viral = false; showToast('📱 VIRAL! +RM10'); }
    S.money += reward;
    if (S.xp >= S.level * 30) { S.level++; S.xp = 0; showToast('⭐ LEVEL UP! Lvl ' + S.level); }
    updateHUD();
    showToast('💀 Enemy down! +RM' + reward);
  }
}

function updateHUD() {
  $('hud-money').textContent = 'RM ' + S.money.toFixed(2);
  $('hud-level').textContent = 'Lvl ' + S.level;
  $('hud-arch').textContent = ({ athlete: '🏃 Athlete', art: '🎨 Art', science: '🔬 Science', politics: '🏛️ Politics', gang: '🥷 Gang' })[S.archetype];
  $('hp-fill').style.width = Math.max(0, S.hp / S.maxHp * 100) + '%';
  $('hp-text').textContent = Math.max(0, Math.ceil(S.hp)) + ' / ' + S.maxHp;
}

function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 1800);
}

// ===================== ABILITIES UI =====================
function buildAbilitiesUI() {
  const container = $('abilities');
  container.innerHTML = '';
  S.abilities = ABILITY_DEFS[S.archetype];
  S.abilities.forEach((ab, i) => {
    const el = document.createElement('div');
    el.className = 'ability ready';
    el.innerHTML = `<span class="num">${i + 1}</span><span class="icon">${ab.icon}</span><div class="cooldown-text"></div>`;
    el.title = ab.name;
    el.onclick = () => activateAbility(i);
    container.appendChild(el);
  });
}

function activateAbility(slot) {
  if (abilityCD[slot] > 0) return;
  const ab = S.abilities[slot];
  const result = ab.act();
  if (result !== false) abilityCD[slot] = ab.cd;
  showToast(ab.icon + ' ' + ab.name);
}

// ===================== INPUT =====================
function addListeners() {
  addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Escape') document.exitPointerLock?.();
    if (e.code === 'Space') e.preventDefault();
    const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].indexOf(e.code);
    if (n >= 0) activateAbility(n);
  });
  addEventListener('keyup', e => keys[e.code] = false);

  renderer.domElement.addEventListener('click', () => {
    if (document.pointerLockElement !== renderer.domElement) renderer.domElement.requestPointerLock();
  });
  addEventListener('mousedown', e => {
    if (e.button === 0 && document.pointerLockElement === renderer.domElement) punch();
  });
  addEventListener('mousemove', e => {
    if (document.pointerLockElement !== renderer.domElement) return;
    yaw -= e.movementX * 0.0025;
    // Mouse up = look up = pitch decreases (camera goes lower, looks up)
    pitch += e.movementY * 0.0025;
    pitch = Math.max(PITCH_MIN, Math.min(PITCH_MAX, pitch));
  });
}

// ===================== LOOP =====================
const clock = new THREE.Clock();

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  T += dt;

  if (T > buffs.speedUntil) buffs.speed = 1;
  if (T > buffs.invisUntil) buffs.invisible = false;
  if (T > buffs.punchUntil) buffs.punchMult = 1;

  // Movement
  const camFwd = new THREE.Vector3();
  camera.getWorldDirection(camFwd);
  camFwd.y = 0;
  if (camFwd.length() < 0.01) camFwd.set(0, 0, -1);
  camFwd.normalize();
  const camRight = new THREE.Vector3().crossVectors(camFwd, new THREE.Vector3(0, 1, 0)).normalize();
  const move = new THREE.Vector3();
  if (keys['KeyW']) move.add(camFwd);
  if (keys['KeyS']) move.sub(camFwd);
  if (keys['KeyD']) move.add(camRight);
  if (keys['KeyA']) move.sub(camRight);
  if (move.length() > 0) move.normalize();

  const next = player.position.clone().addScaledVector(move, SPEED * buffs.speed * dt);
  if (!collidesAt(next)) {
    player.position.x = next.x;
    player.position.z = next.z;
  }

  // Jump
  if (keys['Space'] && onGround) { velY = JUMP; onGround = false; }
  velY += GRAVITY * dt;
  player.position.y += velY * dt;
  if (player.position.y <= 0) { player.position.y = 0; velY = 0; onGround = true; }

  // Face movement
  if (move.length() > 0.1) {
    const ta = Math.atan2(move.x, move.z);
    let diff = ta - player.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    player.rotation.y += diff * 0.2;
  }

  // Cooldowns
  const abilityEls = document.querySelectorAll('.ability');
  for (let i = 0; i < 5; i++) {
    if (abilityCD[i] > 0) {
      abilityCD[i] = Math.max(0, abilityCD[i] - dt);
      const el = abilityEls[i];
      if (abilityCD[i] > 0) {
        el.classList.remove('ready'); el.classList.add('on-cooldown');
        el.querySelector('.cooldown-text').textContent = Math.ceil(abilityCD[i]);
      } else {
        el.classList.remove('on-cooldown'); el.classList.add('ready');
        el.querySelector('.cooldown-text').textContent = '';
      }
    }
  }

  // Enemy AI
  let nearest = null, nearestDist = Infinity;
  for (const e of enemies) {
    if (!e.userData.alive) continue;
    const d = player.position.distanceTo(e.position);
    if (d < nearestDist) { nearestDist = d; nearest = e; }
    if (T < e.userData.stunUntil) continue;
    if (buffs.invisible) continue;
    if (d < 25 && d > 1.5) {
      const dir = player.position.clone().sub(e.position);
      dir.y = 0; dir.normalize();
      e.position.addScaledVector(dir, e.userData.speed * dt);
      e.rotation.y = Math.atan2(dir.x, dir.z);
    }
    if (d < 2 && T - e.userData.lastAttack > 1.5) {
      e.userData.lastAttack = T;
      S.hp -= 6;
      spawnFx(player.position, 0xff0000);
      updateHUD();
      if (S.hp <= 0) {
        S.hp = S.maxHp;
        S.money = Math.max(0, S.money - 5);
        player.position.set(0, 0, 5);
        if (nearest) nearest.position.set(0, 0, -8);
        showToast('💀 Mati! Respawn (-RM5)');
        updateHUD();
      }
    }
  }

  // Enemy HUD
  const eh = $('enemy-hud');
  if (nearest && nearestDist < 15) {
    eh.classList.add('show');
    eh.innerHTML = `<div class="enemy-name">ENEMY</div><div class="enemy-hp-track"><div class="enemy-hp-fill" style="width:${nearest.userData.hp / nearest.userData.maxHp * 100}%"></div></div>`;
  } else eh.classList.remove('show');

  // Helpers
  for (let i = helpers.length - 1; i >= 0; i--) {
    const h = helpers[i];
    h.life -= dt;
    if (h.life <= 0) { scene.remove(h.mesh); helpers.splice(i, 1); continue; }
    let best = null, bd = 20;
    for (const e of enemies) {
      if (!e.userData.alive) continue;
      const d = h.mesh.position.distanceTo(e.position);
      if (d < bd) { bd = d; best = e; }
    }
    if (best) {
      const dir = best.position.clone().sub(h.mesh.position); dir.y = 0;
      if (dir.length() > 1.5) { dir.normalize(); h.mesh.position.addScaledVector(dir, 3 * dt); }
      else damageEnemy(best, 5 * dt);
    }
  }

  // Effects
  for (let i = effects.length - 1; i >= 0; i--) {
    const fx = effects[i];
    fx.life -= dt;
    if (fx.life <= 0) { scene.remove(fx.mesh); effects.splice(i, 1); continue; }
    fx.mesh.material.opacity = fx.life / 0.6;
    fx.mesh.scale.setScalar(1 + (0.6 - fx.life) * 2);
  }

  // Camera — standard third-person: camera ABOVE target when pitch > 0
  const tgt = player.position.clone();
  tgt.y += CAM_HEIGHT;
  const hd = CAM_DIST * Math.cos(pitch);
  const vo = CAM_DIST * Math.sin(pitch);
  const desired = new THREE.Vector3(
    tgt.x + Math.sin(yaw) * hd,
    Math.max(0.5, tgt.y + vo),   // camera above (or clamp to 0.5 if looking up)
    tgt.z + Math.cos(yaw) * hd
  );
  camera.position.lerp(desired, 1 - Math.pow(0.001, dt));
  camera.lookAt(tgt);

  renderer.render(scene, camera);
}

// ===================== INIT =====================
showScreen('customize');
