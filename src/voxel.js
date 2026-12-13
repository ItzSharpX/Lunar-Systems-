// Voxel toolkit: pixel textures, blocks, islands, Minecraft-style characters & props
import * as THREE from 'three';

export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const texCache = new Map();
function pixTex(key, w, h, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
}
function noiseFill(ctx, w, h, palette, seed, y0 = 0, y1 = h) {
  const r = rng(seed);
  for (let y = y0; y < y1; y++)
    for (let x = 0; x < w; x++) {
      ctx.fillStyle = palette[Math.floor(r() * palette.length)];
      ctx.fillRect(x, y, 1, 1);
    }
}

const PAL = {
  snow: ['#f4f8ff', '#e9f0fb', '#dfe8f7', '#ffffff', '#d5e0f2'],
  dirt: ['#6b4a32', '#5d3f2a', '#7a573b', '#4f3523', '#664530'],
  grass: ['#4f8a3a', '#5d9a44', '#467c33', '#3f7030'],
  stone: ['#7b7f88', '#6c7079', '#878b94', '#5f636b'],
  deep: ['#4a4c57', '#3f414b', '#55575f', '#36383f'],
  obsidian: ['#14101f', '#1d1530', '#251a3d', '#0e0b16', '#2f2150'],
  netherrack: ['#6e1f22', '#7d2427', '#5a1719', '#8a2b2c', '#4d1214'],
  blackstone: ['#24202a', '#2c2733', '#1c1a21', '#332d3a'],
  quartz: ['#e9e4dc', '#ddd7cd', '#f2eee8', '#d2ccc1'],
  endstone: ['#dfe0a8', '#d3d499', '#e8e9b6', '#c8c98c'],
  leaves: ['#1f4d2b', '#245a32', '#1a4225', '#2c6a3a'],
  log: ['#4a3423', '#3d2b1d', '#57402b'],
  plank: ['#9c7a4b', '#8d6d41', '#a98756', '#7f6139'],
  gold: ['#ffd76a', '#f6c445', '#ffe596'],
  purpur: ['#a77bb0', '#9a6ea3', '#b48abd'],
};

const matCache = new Map();
function mat(key, map, opts = {}) {
  const k = key + JSON.stringify(opts);
  if (matCache.has(k)) return matCache.get(k);
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0.0, ...opts });
  matCache.set(k, m);
  return m;
}

export function blockMaterial(type) {
  const s = 16;
  switch (type) {
    case 'snowgrass': {
      const top = pixTex('snowtop', s, s, (c) => noiseFill(c, s, s, PAL.snow, 11));
      const side = pixTex('snowside', s, s, (c) => {
        noiseFill(c, s, s, PAL.dirt, 12);
        noiseFill(c, s, s, PAL.snow, 13, 0, 3);
        const r = rng(14);
        for (let x = 0; x < s; x++) if (r() > 0.5) { c.fillStyle = PAL.snow[1]; c.fillRect(x, 3, 1, 1 + (r() > 0.7 ? 1 : 0)); }
      });
      const bottom = pixTex('dirt', s, s, (c) => noiseFill(c, s, s, PAL.dirt, 15));
      return [mat('sgs', side), mat('sgs', side), mat('sgt', top), mat('sgb', bottom), mat('sgs', side), mat('sgs', side)];
    }
    case 'grass': {
      const top = pixTex('grasstop', s, s, (c) => noiseFill(c, s, s, PAL.grass, 21));
      const side = pixTex('grassside', s, s, (c) => {
        noiseFill(c, s, s, PAL.dirt, 22);
        noiseFill(c, s, s, PAL.grass, 23, 0, 3);
      });
      const bottom = pixTex('dirt', s, s, (c) => noiseFill(c, s, s, PAL.dirt, 15));
      return [mat('gs', side), mat('gs', side), mat('gt', top), mat('gb', bottom), mat('gs', side), mat('gs', side)];
    }
    case 'log': {
      const side = pixTex('logside', s, s, (c) => {
        noiseFill(c, s, s, PAL.log, 31);
        c.fillStyle = '#2f2116';
        for (let x = 1; x < s; x += 4) c.fillRect(x, 0, 1, s);
      });
      const top = pixTex('logtop', s, s, (c) => {
        noiseFill(c, s, s, PAL.plank, 32);
        c.strokeStyle = '#6d5232'; c.strokeRect(3.5, 3.5, 9, 9); c.strokeRect(6.5, 6.5, 3, 3);
      });
      return [mat('ls', side), mat('ls', side), mat('lt', top), mat('lt', top), mat('ls', side), mat('ls', side)];
    }
    case 'obsidian':
      return mat('obs', pixTex('obsidian', s, s, (c) => noiseFill(c, s, s, PAL.obsidian, 41)), { roughness: 0.35, metalness: 0.2 });
    case 'quartz':
      return mat('qz', pixTex('quartz', s, s, (c) => {
        noiseFill(c, s, s, PAL.quartz, 51);
        c.fillStyle = '#c9c2b6'; c.fillRect(0, 0, s, 1); c.fillRect(0, 0, 1, s);
      }), { roughness: 0.6 });
    case 'leaves':
    case 'snowleaves': {
      const side = pixTex(type, s, s, (c) => {
        noiseFill(c, s, s, PAL.leaves, 61);
        if (type === 'snowleaves') noiseFill(c, s, s, PAL.snow, 62, 0, 4);
      });
      const top = type === 'snowleaves' ? pixTex('snowtop', s, s, (c) => noiseFill(c, s, s, PAL.snow, 11)) : side;
      return [mat(type + 's', side), mat(type + 's', side), mat(type + 't', top), mat(type + 's', side), mat(type + 's', side), mat(type + 's', side)];
    }
    default:
      return mat(type, pixTex(type, s, s, (c) => noiseFill(c, s, s, PAL[type] || PAL.stone, type.length * 7)));
  }
}

const unitBox = new THREE.BoxGeometry(1, 1, 1);

/** Build instanced blocks from a list of {x,y,z,type} */
export function buildBlocks(list) {
  const g = new THREE.Group();
  const byType = {};
  for (const b of list) (byType[b.type] ||= []).push(b);
  const m4 = new THREE.Matrix4();
  for (const [type, arr] of Object.entries(byType)) {
    const mesh = new THREE.InstancedMesh(unitBox, blockMaterial(type), arr.length);
    arr.forEach((b, i) => { m4.makeTranslation(b.x, b.y, b.z); mesh.setMatrixAt(i, m4); });
    mesh.castShadow = true; mesh.receiveShadow = true;
    g.add(mesh);
  }
  return g;
}

/** Floating island. Top surface at y=0.5 */
export function islandBlocks({ r = 6, top = 'snowgrass', mid = 'dirt', low = 'stone', seed = 3, square = false }) {
  const R = rng(seed);
  const list = [];
  for (let x = -r; x <= r; x++)
    for (let z = -r; z <= r; z++) {
      const d = square ? Math.max(Math.abs(x), Math.abs(z)) : Math.hypot(x, z);
      if (d > r + 0.3) continue;
      const depth = 1 + Math.floor((r - d) * 0.95 + R() * 1.8);
      list.push({ x, y: 0, z, type: top });
      for (let y = 1; y <= depth; y++) list.push({ x, y: -y, z, type: y < 3 ? mid : low });
    }
  return list;
}

/* ---------------- Characters ---------------- */
function faceTex(key, { skin, hair, eye = '#3a5bd9', beard }) {
  return pixTex('face' + key, 8, 8, (c) => {
    c.fillStyle = skin; c.fillRect(0, 0, 8, 8);
    c.fillStyle = hair; c.fillRect(0, 0, 8, 2); c.fillRect(0, 2, 1, 1); c.fillRect(7, 2, 1, 1);
    c.fillStyle = '#ffffff'; c.fillRect(1, 4, 2, 1); c.fillRect(5, 4, 2, 1);
    c.fillStyle = eye; c.fillRect(2, 4, 1, 1); c.fillRect(5, 4, 1, 1);
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(3, 5, 2, 1);
    c.fillStyle = beard || 'rgba(90,40,30,0.6)'; c.fillRect(2, 6, 4, 1);
  });
}
function shadeTex(key, base, dark, seed) {
  return pixTex('sh' + key, 8, 8, (c) => noiseFill(c, 8, 8, [base, base, dark, base], seed));
}

const P = 1 / 16;
export function makePlayer(o) {
  const skin = o.skin || '#c69a73';
  const hair = o.hair || '#3a281b';
  const shirt = o.shirt || '#2aa3a8';
  const pants = o.pants || '#38399a';
  const key = [skin, hair, shirt, pants].join('');
  const sm = (c, d, s) => new THREE.MeshStandardMaterial({ map: shadeTex(key + c, c, d, s), roughness: 0.85, ...(o.metal && c === shirt ? { metalness: 0.5, roughness: 0.45 } : {}) });
  const skinM = sm(skin, '#b4875f', 1);
  const hairM = sm(hair, '#2a1c12', 2);
  const shirtM = sm(shirt, o.shirtDark || '#1f8186', 3);
  const pantsM = sm(pants, '#2c2c7a', 4);
  const faceM = new THREE.MeshStandardMaterial({ map: faceTex(key, { skin, hair, eye: o.eye }), roughness: 0.85 });

  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const box = (w, h, d, m) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w * P, h * P, d * P), m); me.castShadow = true; me.receiveShadow = true; return me; };

  const headPivot = new THREE.Group(); headPivot.position.y = 24 * P; body.add(headPivot);
  const head = box(8, 8, 8, [skinM, skinM, hairM, skinM, faceM, hairM]); head.position.y = 4 * P; headPivot.add(head);
  if (o.helmet) { const hm = box(9, 4.5, 9, new THREE.MeshStandardMaterial({ color: o.helmet, metalness: 0.7, roughness: 0.3 })); hm.position.y = 6.3 * P; headPivot.add(hm); }
  if (o.santa) {
    const red = new THREE.MeshStandardMaterial({ color: '#c81e2c', roughness: 0.8 });
    const white = new THREE.MeshStandardMaterial({ color: '#f5f5f5', roughness: 0.9 });
    const b1 = box(9, 2, 9, white); b1.position.y = 8.5 * P; headPivot.add(b1);
    const b2 = box(7, 3, 7, red); b2.position.y = 11 * P; headPivot.add(b2);
    const b3 = box(4, 3, 4, red); b3.position.set(1 * P, 13.5 * P, -1 * P); headPivot.add(b3);
    const b4 = box(2.5, 2.5, 2.5, white); b4.position.set(2.5 * P, 15 * P, -2.5 * P); headPivot.add(b4);
  }
  const torso = box(8, 12, 4, shirtM); torso.position.y = 18 * P; body.add(torso);

  const limb = (x, y, m, m2) => {
    const piv = new THREE.Group(); piv.position.set(x, y, 0);
    const upper = box(4, 12, 4, m); upper.position.y = -6 * P; piv.add(upper);
    if (m2) { const low = box(4.2, 4, 4.2, m2); low.position.y = -10 * P; piv.add(low); }
    body.add(piv); return piv;
  };
  const armR = limb(-6 * P, 22 * P, shirtM, skinM);
  const armL = limb(6 * P, 22 * P, shirtM, skinM);
  const legR = limb(-2 * P, 12 * P, pantsM, o.boots ? new THREE.MeshStandardMaterial({ color: o.boots, roughness: 0.6, metalness: 0.3 }) : null);
  const legL = limb(2 * P, 12 * P, pantsM, o.boots ? new THREE.MeshStandardMaterial({ color: o.boots, roughness: 0.6, metalness: 0.3 }) : null);

  if (o.item) {
    const it = o.item === 'sword' ? makeSword(o.itemColor) : o.item === 'crystal' ? makeCrystal(0.35, false) : null;
    if (it) { it.position.set(0, -11 * P, 2 * P); it.rotation.x = Math.PI / 2.2; armR.add(it); }
  }
  root.userData = { headPivot, armR, armL, legR, legL, body, anim: o.anim || 'idle', phase: o.phase || 0 };
  return root;
}

export function animatePlayer(p, t, look) {
  const u = p.userData; const ph = t + u.phase;
  if (u.anim === 'walk') {
    const s = Math.sin(ph * 6);
    u.legR.rotation.x = s * 0.6; u.legL.rotation.x = -s * 0.6;
    u.armR.rotation.x = -s * 0.5; u.armL.rotation.x = s * 0.5;
    u.body.position.y = Math.abs(Math.cos(ph * 6)) * 0.03;
  } else if (u.anim === 'fight') {
    const a = (ph * 1.6) % 1;
    u.armR.rotation.x = a < 0.25 ? -2.2 * (a / 0.25) : -2.2 * (1 - (a - 0.25) / 0.75);
    u.armL.rotation.x = Math.sin(ph * 2) * 0.15;
    u.legR.rotation.x = Math.sin(ph * 3) * 0.15; u.legL.rotation.x = -Math.sin(ph * 3) * 0.15;
    u.body.rotation.y = Math.sin(ph * 3) * 0.12;
  } else if (u.anim === 'wave') {
    u.armR.rotation.z = -2.6 + Math.sin(ph * 5) * 0.35; u.armR.rotation.x = 0;
    u.armL.rotation.x = Math.sin(ph * 1.5) * 0.06;
  } else {
    u.armR.rotation.x = Math.sin(ph * 1.5) * 0.06; u.armL.rotation.x = -Math.sin(ph * 1.5) * 0.06;
    u.armR.rotation.z = -0.05; u.armL.rotation.z = 0.05;
    u.body.position.y = Math.sin(ph * 1.5) * 0.008;
  }
  if (look) {
    const tgt = u.headPivot.parent.worldToLocal(look.clone());
    const yaw = Math.atan2(tgt.x, tgt.z);
    const pitch = -Math.atan2(tgt.y - u.headPivot.position.y, Math.hypot(tgt.x, tgt.z));
    u.headPivot.rotation.y += (THREE.MathUtils.clamp(yaw, -0.9, 0.9) - u.headPivot.rotation.y) * 0.08;
    u.headPivot.rotation.x += (THREE.MathUtils.clamp(pitch, -0.5, 0.5) - u.headPivot.rotation.x) * 0.08;
  } else {
    u.headPivot.rotation.y = Math.sin(ph * 0.7) * 0.35;
  }
}

/* ---------------- Props ---------------- */
export function makeSword(color = '#7ee7f0') {
  const g = new THREE.Group();
  const blade = new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.25, emissive: color, emissiveIntensity: 0.25 });
  const dark = new THREE.MeshStandardMaterial({ color: '#2a1d14', roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.85), blade); b.position.z = 0.55; g.add(b);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.1), blade); tip.position.z = 1.0; g.add(tip);
  const gd = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 0.09), dark); gd.position.z = 0.12; g.add(gd);
  const h = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.24), dark); h.position.z = -0.03; g.add(h);
  g.traverse((m) => (m.castShadow = true));
  return g;
}

export function voxelArt(rows, color, size = 0.2, emissive = 0.6) {
  const list = [];
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ' ') list.push([x, rows.length - y]); }));
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(size, size, size),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: emissive, roughness: 0.4 }), list.length);
  const w = rows[0].length;
  const m4 = new THREE.Matrix4();
  list.forEach(([x, y], i) => { m4.makeTranslation((x - w / 2) * size, y * size, 0); m.setMatrixAt(i, m4); });
  return m;
}
export const HEART = [' XX XX ', 'XXXXXXX', 'XXXXXXX', ' XXXXX ', '  XXX  ', '   X   '];

export function makeCrystal(scale = 1, withBase = true) {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.45),
    new THREE.MeshStandardMaterial({ color: '#ff6be6', emissive: '#e34bd8', emissiveIntensity: 1.4, roughness: 0.2 }));
  const cageGeo = new THREE.BoxGeometry(0.85, 0.85, 0.85);
  const glass = new THREE.MeshPhysicalMaterial({ color: '#c9b8ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, depthWrite: false });
  const edgeMat = new THREE.LineBasicMaterial({ color: '#e7d8ff', transparent: true, opacity: 0.85 });
  const cages = [];
  for (let i = 0; i < 2; i++) {
    const s = i === 0 ? 1 : 1.35;
    const c = new THREE.Group();
    c.add(new THREE.Mesh(cageGeo, glass));
    c.add(new THREE.LineSegments(new THREE.EdgesGeometry(cageGeo), edgeMat));
    c.scale.setScalar(s); cages.push(c); g.add(c);
  }
  g.add(core);
  const holder = new THREE.Group(); holder.add(g); g.position.y = 1.4;
  if (withBase) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1, 0.5, 1), blockMaterial('blackstone'));
    base.position.y = 0.25; base.castShadow = base.receiveShadow = true; holder.add(base);
  }
  holder.scale.setScalar(scale);
  holder.userData = { spin: (t) => { g.position.y = 1.4 + Math.sin(t * 2) * 0.18; cages[0].rotation.set(t * 1.2, t * 1.5, 0.6); cages[1].rotation.set(-t * 0.9, t * 0.7, -0.4); core.rotation.set(t * 2, t * 1.7, 0); } };
  return holder;
}

export function makeTree(snow = true, seed = 5) {
  const R = rng(seed);
  const list = [];
  for (let y = 0; y < 2; y++) list.push({ x: 0, y, z: 0, type: 'log' });
  const layers = [[2, 2], [3, 2], [4, 1], [5, 1], [6, 1], [7, 0]];
  for (const [y, r] of layers) {
    for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
      if (Math.abs(x) + Math.abs(z) > r + (r > 1 ? 1 : 0)) continue;
      list.push({ x, y, z, type: snow && (y === 7 || R() > 0.55) ? 'snowleaves' : 'leaves' });
    }
    if (y < 7) list.push({ x: 0, y, z: 0, type: 'log' });
  }
  const g = buildBlocks(list);
  // Christmas lights & star
  const colors = ['#ff4d6d', '#ffd166', '#5ad1ff', '#b388ff', '#7cf29c'];
  const bulbs = [];
  const bg = new THREE.SphereGeometry(0.09, 8, 8);
  for (let i = 0; i < 26; i++) {
    const y = 2 + R() * 4.6; const r = Math.max(0.6, (7 - y) * 0.62 + 0.6); const a = R() * Math.PI * 2;
    const c = colors[i % colors.length];
    const b = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 2.2 }));
    b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b); bulbs.push(b);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.42), new THREE.MeshStandardMaterial({ color: '#ffe28a', emissive: '#ffcf4a', emissiveIntensity: 2.5, metalness: 0.4, roughness: 0.3 }));
  star.position.y = 8.1; g.add(star);
  g.userData.spin = (t) => { star.rotation.y = t * 1.2; bulbs.forEach((b, i) => (b.material.emissiveIntensity = 1.2 + Math.sin(t * 3 + i * 1.7) * 1.1)); };
  return g;
}

export function makeRobot(color = '#8b7bff', seed = 1) {
  const g = new THREE.Group();
  const shell = new THREE.MeshPhysicalMaterial({ color: '#d9dbe6', metalness: 0.85, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.2 });
  const darkGlass = new THREE.MeshPhysicalMaterial({ color: '#07060d', metalness: 0.4, roughness: 0.08, clearcoat: 1 });
  const glow = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.4 });
  const head = new THREE.Group(); g.add(head);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(2, 1.7, 1.7), shell); hb.castShadow = true; head.add(hb);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 0.05), darkGlass); screen.position.z = 0.86; head.add(screen);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.4, 0.05), glow); eyeL.position.set(-0.38, 0.08, 0.9); head.add(eyeL);
  const eyeR = eyeL.clone(); eyeR.position.x = 0.38; head.add(eyeR);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.05), glow); mouth.position.set(0, -0.3, 0.9); head.add(mouth);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.7, 0.7), darkGlass); ear.position.x = s * 1.08; head.add(ear);
    const ring = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.4, 0.4), glow); ring.position.x = s * 1.18; head.add(ring);
  }
  const ant = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.08), shell); ant.position.y = 1.15; head.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), glow); bulb.position.y = 1.5; head.add(bulb);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1, 0.9), shell); torso.position.y = -1.55; torso.castShadow = true; g.add(torso);
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.05), glow); core.position.set(0, -1.5, 0.47); g.add(core);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.035, 8, 64), glow); halo.rotation.x = Math.PI / 2; halo.position.y = -2.3; g.add(halo);
  const R = rng(seed);
  g.userData.spin = (t, look) => {
    g.position.y = Math.sin(t * 1.3 + seed) * 0.15;
    halo.scale.setScalar(1 + Math.sin(t * 2 + seed) * 0.06);
    const blink = (Math.sin(t * 0.9 + seed * 3) > 0.985) ? 0.1 : 1;
    eyeL.scale.y = eyeR.scale.y = blink;
    bulb.material.emissiveIntensity = 1.6 + Math.sin(t * 4) * 0.8;
    if (look) {
      const l = g.worldToLocal(look.clone());
      head.rotation.y += (THREE.MathUtils.clamp(Math.atan2(l.x, l.z), -0.7, 0.7) - head.rotation.y) * 0.06;
      head.rotation.x += (THREE.MathUtils.clamp(-Math.atan2(l.y, l.z) * 0.5, -0.35, 0.35) - head.rotation.x) * 0.06;
    }
    void R;
  };
  return g;
}

export function glowTexture() {
  return pixTex('glow', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
}
export function makeGlow(color, scale = 4, opacity = 0.7) {
  const t = glowTexture(); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(scale); return s;
}
