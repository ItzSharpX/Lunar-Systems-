import * as THREE from 'three';
import { buildBlocks, islandBlocks, makePlayer, makeTree, makeCrystal, voxelArt, HEART, makeSword, makeRobot, makeGlow, rng, animatePlayer } from './voxel.js';

// Each diorama returns { group, update(t, look), lightColor }
function lantern(color) {
  const l = new THREE.PointLight(color, 18, 14, 1.6); return l;
}

export function homeDiorama() {
  const g = new THREE.Group();
  g.add(buildBlocks(islandBlocks({ r: 6, seed: 7 })));
  const tree = makeTree(true, 3); tree.scale.setScalar(0.8); tree.position.set(-2.5, 0.5, -2); g.add(tree);
  const players = [
    makePlayer({ santa: true, anim: 'wave', phase: 0 }),
    makePlayer({ shirt: '#5b4bd6', shirtDark: '#4436aa', pants: '#1e1b3a', hair: '#e9d9b0', skin: '#e0b48d', anim: 'idle', phase: 2, item: 'sword', itemColor: '#9b8cff' }),
    makePlayer({ shirt: '#1f2937', shirtDark: '#111827', pants: '#111827', hair: '#111', skin: '#8d5a3b', helmet: '#3a3f55', boots: '#3a3f55', anim: 'idle', phase: 4 }),
  ];
  players[0].position.set(1.6, 0.5, 1.6); players[0].rotation.y = -0.3;
  players[1].position.set(-0.4, 0.5, 2.8); players[1].rotation.y = 0.15;
  players[2].position.set(3.4, 0.5, -0.6); players[2].rotation.y = -0.6;
  players.forEach((p) => g.add(p));
  // gift boxes
  const giftC = [['#c81e2c', '#ffd166'], ['#5b4bd6', '#e9e4ff'], ['#16a34a', '#fca5a5']];
  giftC.forEach(([a, b], i) => {
    const s = 0.55 - i * 0.08;
    const box = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshStandardMaterial({ color: a, roughness: 0.6 }));
    box.position.set(-1.2 + i * 0.6, 0.5 + s / 2, -0.4 + (i % 2) * 0.5); box.rotation.y = i * 0.6; box.castShadow = true;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 1.02, s * 0.18), new THREE.MeshStandardMaterial({ color: b, roughness: 0.4, metalness: 0.3 }));
    box.add(rib); const rib2 = rib.clone(); rib2.rotation.y = Math.PI / 2; box.add(rib2); g.add(box);
  });
  const l = lantern('#ffb86b'); l.position.set(-2.5, 4, -0.5); g.add(l);
  const glow = makeGlow('#ffcf7a', 5, 0.35); glow.position.set(-2.5, 7, -2); g.add(glow);
  return {
    group: g,
    update(t, look) { tree.userData.spin(t); players.forEach((p) => animatePlayer(p, t, look)); },
  };
}

export function smpDiorama() {
  const g = new THREE.Group();
  g.add(buildBlocks(islandBlocks({ r: 6, seed: 21, top: 'grass' })));
  const tree = makeTree(false, 9); tree.position.set(-3, 0.5, -2.5); g.add(tree);
  // little cabin
  const cab = [];
  for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) for (let y = 0; y < 3; y++) {
    const edge = x === 0 || x === 3 || z === 0 || z === 3;
    if (!edge) continue;
    if (z === 3 && x === 1 && y < 2) continue; // door
    if (y === 1 && (x === 0 || x === 3) && z === 1) continue; // windows
    cab.push({ x, y, z, type: (x === 0 || x === 3) && (z === 0 || z === 3) ? 'log' : 'plank' });
  }
  for (let x = -1; x < 5; x++) for (let z = -1; z < 5; z++) cab.push({ x, y: 3, z, type: 'plank' });
  for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) cab.push({ x, y: 4, z, type: 'log' });
  const cabin = buildBlocks(cab); cabin.position.set(0.5, 1, -3.5); g.add(cabin);
  const lamp = lantern('#ffc37a'); lamp.position.set(2, 2.2, -1.5); g.add(lamp);
  const p1 = makePlayer({ anim: 'walk', phase: 0 }); g.add(p1);
  const p2 = makePlayer({ shirt: '#e07a3f', shirtDark: '#b85f2c', pants: '#3b2f2a', hair: '#7a3e1d', anim: 'idle', phase: 1.3 });
  p2.position.set(-1, 0.5, 2.2); p2.rotation.y = 0.5; g.add(p2);
  return {
    group: g, light: '#5eead4',
    update(t, look) {
      const a = t * 0.35; p1.position.set(Math.cos(a) * 3.6, 0.5, Math.sin(a) * 2.2 + 1.5); p1.rotation.y = -a;
      animatePlayer(p1, t); animatePlayer(p2, t, look);
    },
  };
}

export function lifestealDiorama() {
  const g = new THREE.Group();
  g.add(buildBlocks(islandBlocks({ r: 6, seed: 33, top: 'netherrack', mid: 'netherrack', low: 'blackstone' })));
  const hearts = [];
  for (let i = 0; i < 5; i++) {
    const h = voxelArt(HEART, i % 2 ? '#ff2d4a' : '#ff5468', 0.16, 0.9);
    h.userData.base = new THREE.Vector3(Math.cos(i * 1.25) * 3.8, 3 + (i % 3) * 0.9, Math.sin(i * 1.25) * 3.2);
    h.userData.phase = i * 1.3; g.add(h); hearts.push(h);
  }
  const p1 = makePlayer({ shirt: '#2b0d12', shirtDark: '#1a070a', pants: '#140608', hair: '#0d0d0d', helmet: '#3d1218', boots: '#3d1218', anim: 'fight', item: 'sword', itemColor: '#ff3b4e', eye: '#ff2d4a' });
  const p2 = makePlayer({ shirt: '#4a4f63', shirtDark: '#373b4b', pants: '#2b2e3b', helmet: '#7a7f93', boots: '#7a7f93', anim: 'fight', phase: 0.35, item: 'sword', itemColor: '#c9d1ff' });
  p1.position.set(-1.1, 0.5, 0.6); p1.rotation.y = Math.PI / 2 - 0.2; p2.position.set(1.1, 0.5, 0.8); p2.rotation.y = -Math.PI / 2 - 0.2;
  g.add(p1, p2);
  const red = lantern('#ff2d4a'); red.position.set(0, 3, 1.5); red.intensity = 30; g.add(red);
  const glow = makeGlow('#ff2d4a', 9, 0.3); glow.position.set(0, 2, 0); g.add(glow);
  return {
    group: g, light: '#ff3b4e',
    update(t) {
      hearts.forEach((h) => { const b = h.userData.base; h.position.set(b.x, b.y + Math.sin(t * 1.5 + h.userData.phase) * 0.3, b.z); h.rotation.y = t * 0.8 + h.userData.phase; h.scale.setScalar(1 + Math.sin(t * 5 + h.userData.phase) * 0.06); });
      red.intensity = 26 + Math.sin(t * 5) * 6;
      animatePlayer(p1, t); animatePlayer(p2, t);
    },
  };
}

export function duelsDiorama() {
  const g = new THREE.Group();
  const list = islandBlocks({ r: 6, seed: 44, top: 'quartz', mid: 'stone', low: 'deep', square: true });
  // arena pillars
  for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) for (let y = 1; y < 5; y++) list.push({ x, y, z, type: y === 4 ? 'gold' : 'quartz' });
  // centre line
  g.add(buildBlocks(list));
  const lineM = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 11), new THREE.MeshStandardMaterial({ color: '#ffc857', emissive: '#ffb020', emissiveIntensity: 2 }));
  lineM.position.y = 0.52; lineM.rotation.y = Math.PI / 2; g.add(lineM);
  const p1 = makePlayer({ shirt: '#4fd1e8', shirtDark: '#2fa9bf', pants: '#235a73', helmet: '#7fe3f3', boots: '#7fe3f3', metal: true, anim: 'fight', item: 'sword', itemColor: '#7fe3f3' });
  const p2 = makePlayer({ shirt: '#3a3438', shirtDark: '#28232a', pants: '#211c22', helmet: '#4b4248', boots: '#4b4248', metal: true, anim: 'fight', phase: 0.5, item: 'sword', itemColor: '#ffc857' });
  p1.position.set(0, 0.5, 1.6); p1.rotation.y = Math.PI; p2.position.set(0, 0.5, -1.2);
  g.add(p1, p2);
  const pills = [];
  for (const [x, z] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { const l = makeGlow('#ffc857', 2.4, 0.8); l.position.set(x, 4.6, z); g.add(l); pills.push(l); }
  const spot = new THREE.SpotLight('#fff1cc', 120, 25, 0.5, 0.6, 1.3); spot.position.set(0, 12, 0); spot.target.position.set(0, 0, 0); g.add(spot, spot.target);
  return {
    group: g, light: '#ffc857',
    update(t) { animatePlayer(p1, t); animatePlayer(p2, t); p1.position.z = 1.4 + Math.sin(t * 1.6) * 0.3; p2.position.z = -1.0 + Math.sin(t * 1.6 + 1) * 0.3; pills.forEach((p, i) => (p.material.opacity = 0.6 + Math.sin(t * 3 + i) * 0.25)); },
  };
}

export function crystalDiorama() {
  const g = new THREE.Group();
  const list = islandBlocks({ r: 6, seed: 55, top: 'obsidian', mid: 'obsidian', low: 'endstone' });
  const R = rng(5);
  for (let i = 0; i < 10; i++) { const x = Math.round((R() - 0.5) * 9); const z = Math.round((R() - 0.5) * 9); if (Math.hypot(x, z) > 5.5 || Math.hypot(x, z) < 2) continue; list.push({ x, y: 1, z, type: 'obsidian' }); }
  g.add(buildBlocks(list));
  const crystals = [];
  for (const [x, z, s] of [[-2.5, -1.5, 1], [2.8, -2.2, 0.85], [0.4, -3.6, 0.7]]) { const c = makeCrystal(s); c.position.set(x, 0.5, z); g.add(c); crystals.push(c); const gl = makeGlow('#ff6be6', 3.5 * s, 0.55); gl.position.set(x, 0.5 + 1.4 * s, z); g.add(gl); }
  const p1 = makePlayer({ shirt: '#2b2340', shirtDark: '#1d172d', pants: '#16121f', helmet: '#3b2f59', boots: '#3b2f59', metal: true, anim: 'fight', item: 'crystal', eye: '#d58cff' });
  p1.position.set(0.6, 0.5, 1.6); p1.rotation.y = 0.4; g.add(p1);
  const pl = new THREE.PointLight('#e34bd8', 30, 14, 1.4); pl.position.set(0, 3, 0); g.add(pl);
  const pl2 = new THREE.PointLight('#38bdf8', 18, 14, 1.4); pl2.position.set(3, 2, 3); g.add(pl2);
  return {
    group: g, light: '#d58cff',
    update(t) { crystals.forEach((c, i) => c.userData.spin(t + i)); animatePlayer(p1, t); pl.intensity = 24 + Math.sin(t * 4) * 8; },
  };
}

export function botsDiorama(which = 'both') {
  const g = new THREE.Group();
  const robots = [];
  if (which !== 'lunar') { const a = makeRobot('#8b7bff', 1); a.position.x = which === 'both' ? -2.4 : 0; g.add(a); robots.push(a); }
  if (which !== 'ticket') { const b = makeRobot('#5ad1ff', 2); b.position.x = which === 'both' ? 2.4 : 0; g.add(b); robots.push(b); }
  // orbiting data tiles
  const tiles = [];
  const tm = new THREE.MeshPhysicalMaterial({ color: '#b9b2ff', transparent: true, opacity: 0.25, roughness: 0.1, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
  const em = new THREE.LineBasicMaterial({ color: '#cfc9ff', transparent: true, opacity: 0.7 });
  const tg = new THREE.PlaneGeometry(1.1, 0.7);
  for (let i = 0; i < 9; i++) {
    const tile = new THREE.Group(); tile.add(new THREE.Mesh(tg, tm)); tile.add(new THREE.LineSegments(new THREE.EdgesGeometry(tg), em));
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.06), new THREE.MeshBasicMaterial({ color: i % 2 ? '#5ad1ff' : '#8b7bff' })); bar.position.set(-0.15, 0.15, 0.01); tile.add(bar);
    const bar2 = bar.clone(); bar2.scale.x = 0.6; bar2.position.set(-0.27, 0, 0.01); tile.add(bar2);
    tile.userData.phase = (i / 9) * Math.PI * 2; g.add(tile); tiles.push(tile);
  }
  const glow = makeGlow('#7c6bff', 10, 0.25); g.add(glow);
  const pl = new THREE.PointLight('#8b7bff', 25, 16, 1.4); pl.position.set(0, 2, 4); g.add(pl);
  return {
    group: g, light: '#8b7bff',
    update(t, look) {
      robots.forEach((r) => r.userData.spin(t, look));
      tiles.forEach((tl) => { const a = tl.userData.phase + t * 0.25; tl.position.set(Math.cos(a) * 5.2, Math.sin(a * 2) * 0.8 - 0.5, Math.sin(a) * 2.6); tl.lookAt(tl.position.x * 2, tl.position.y, tl.position.z * 2 + 8); });
    },
  };
}

export { makeSword };
