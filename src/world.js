// LUNAR SYSTEMS — persistent cinematic 3D world (Three.js)
import * as THREE from 'three';
import gsap from 'gsap';
import { homeDiorama, smpDiorama, lifestealDiorama, duelsDiorama, crystalDiorama, botsDiorama } from './dioramas.js';
import { makeGlow } from './voxel.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- Station layout ----------
const MOON_POS = V(26, 16, -95);
const MODE_POS = { smp: V(-36, 0, -46), lifesteal: V(-12, 0, -52), duels: V(12, 0, -52), 'crystal-pvp': V(36, 0, -46) };
const BOT_POS = V(-62, 4, -12);

function stationFor(route, mobile) {
  const side = mobile ? 0 : 1;
  const [a, b] = route.split('/').filter(Boolean);
  if (!a) return { cam: V(0, 3.6, mobile ? 24 : 18), look: V(mobile ? 0 : -5.4, mobile ? 4.2 : 1.6, 0), particles: { shape: 'ring', at: V(0, 1, 0), scale: 1, color: ['#a78bfa', '#7dd3fc'] }, accent: '#8b7bff' };
  if (a === 'modes' && b && MODE_POS[b]) {
    const p = MODE_POS[b];
    const col = { smp: ['#5eead4', '#a7f3d0'], lifesteal: ['#ff3b4e', '#ff9aa5'], duels: ['#ffc857', '#fff1cc'], 'crystal-pvp': ['#d58cff', '#7dd3fc'] }[b];
    return { cam: p.clone().add(V(side * -1, 5, mobile ? 20 : 15)), look: p.clone().add(V(side * -6, mobile ? 4 : 1.5, 0)), particles: { shape: b === 'lifesteal' ? 'heart' : b === 'crystal-pvp' ? 'cube' : b === 'duels' ? 'rings' : 'helix', at: p.clone().add(V(0, 2, 0)), scale: 1, color: col }, accent: col[0] };
  }
  if (a === 'modes') return { cam: V(0, 20, -6), look: V(0, -1, -50), particles: { shape: 'galaxy', at: V(0, 6, -50), scale: 2.6, color: ['#a78bfa', '#f0abfc'] }, accent: '#a78bfa' };
  if (a === 'discord') return { cam: MOON_POS.clone().add(V(-30, -8, 54)), look: MOON_POS.clone().add(V(mobile ? 0 : -16, -6, 0)), particles: { shape: 'sphere', at: MOON_POS.clone(), scale: 3.4, color: ['#7c83ff', '#c4b5fd'] }, accent: '#5865f2' };
  if (a === 'bots') {
    const focus = b === 'ticket-ai' ? V(-2.4, 0, 0) : b === 'lunar-bot' ? V(2.4, 0, 0) : V(0, 0, 0);
    const p = BOT_POS.clone().add(focus);
    return { cam: p.clone().add(V(0, 1, b ? 9 : 16)), look: p.clone().add(V(side * (b ? -4 : -4.2), mobile ? 2.5 : -0.3, 0)), particles: { shape: 'grid', at: BOT_POS.clone(), scale: 1.2, color: b === 'lunar-bot' ? ['#5ad1ff', '#bae6fd'] : ['#8b7bff', '#c4b5fd'] }, accent: b === 'lunar-bot' ? '#5ad1ff' : '#8b7bff' };
  }
  // info pages: wide orbital shot
  return { cam: V(-8, 34, 38), look: V(6, 0, -40), particles: { shape: 'galaxy', at: V(0, 10, -30), scale: 3.2, color: ['#8b7bff', '#5ad1ff'] }, accent: '#8b7bff' };
}

// ---------- Particle shapes ----------
function shapePoints(shape, n, scale) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    let x = 0, y = 0, z = 0; const r = Math.random(); const u = i / n;
    switch (shape) {
      case 'ring': { const a = Math.random() * Math.PI * 2; const rad = 7.5 + Math.pow(Math.random(), 2) * 5 * (Math.random() > 0.5 ? 1 : -0.35); x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = (Math.random() - 0.5) * 0.35; const tilt = 0.32; const y2 = y * Math.cos(tilt) - z * Math.sin(tilt); z = y * Math.sin(tilt) + z * Math.cos(tilt); y = y2; break; }
      case 'sphere': { const t = Math.acos(2 * Math.random() - 1); const p = Math.random() * Math.PI * 2; const rad = 7.5 + (Math.random() - 0.5) * 0.8; x = rad * Math.sin(t) * Math.cos(p); y = rad * Math.cos(t); z = rad * Math.sin(t) * Math.sin(p); break; }
      case 'helix': { const a = u * Math.PI * 16; const rad = 6.5 + (Math.random() - 0.5) * 0.9; x = Math.cos(a + (i % 2) * Math.PI) * rad; z = Math.sin(a + (i % 2) * Math.PI) * rad; y = (u - 0.5) * 14 + (Math.random() - 0.5) * 0.4; break; }
      case 'heart': { const t = Math.random() * Math.PI * 2; const s = 0.42; x = 16 * Math.pow(Math.sin(t), 3) * s; y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s + 3; z = (Math.random() - 0.5) * 1.6 - 5; const k = Math.sqrt(Math.random()); x *= 0.5 + k * 0.5; y = (y - 3) * (0.5 + k * 0.5) + 3; break; }
      case 'cube': { const s = 6; const f = Math.floor(Math.random() * 6); const a = (Math.random() - 0.5) * 2 * s, b = (Math.random() - 0.5) * 2 * s; const e = Math.random() > 0.55; const snap = (v) => (e ? Math.sign(v) * s : v); if (f < 2) { x = f ? s : -s; y = a; z = snap(b); } else if (f < 4) { y = f === 2 ? s : -s; x = a; z = snap(b); } else { z = f === 4 ? s : -s; x = a; y = snap(b); } y += 2; break; }
      case 'rings': { const k = i % 3; const a = Math.random() * Math.PI * 2; const rad = 5 + k * 2.2 + (Math.random() - 0.5) * 0.2; x = Math.cos(a) * rad; z = Math.sin(a) * rad; y = (Math.random() - 0.5) * 0.15 + k * 0.01; break; }
      case 'grid': { const g = 14; x = (Math.floor(Math.random() * g) - g / 2) * 1.1; y = (Math.floor(Math.random() * 9) - 4.5) * 1.1; z = -6 + (Math.floor(Math.random() * 3)) * 1.1; x += (Math.random() - 0.5) * 0.05; break; }
      default: { // galaxy
        const arm = i % 3; const d = Math.pow(Math.random(), 0.7) * 16; const a = arm * (Math.PI * 2 / 3) + d * 0.38 + (Math.random() - 0.5) * 0.6; x = Math.cos(a) * d; z = Math.sin(a) * d; y = (Math.random() - 0.5) * (1.6 - d * 0.06);
      }
    }
    void r;
    out[i * 3] = x * scale; out[i * 3 + 1] = y * scale; out[i * 3 + 2] = z * scale;
  }
  return out;
}

// ---------- Moon texture ----------
function moonTextures() {
  const W = 1024, H = 512;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#8e8a99'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { const g = 110 + Math.random() * 60; x.fillStyle = `rgba(${g},${g - 4},${g + 10},0.25)`; x.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 3, 2 + Math.random() * 3); }
  // maria (dark seas)
  for (let i = 0; i < 14; i++) { const cx = Math.random() * W, cy = H * 0.2 + Math.random() * H * 0.6, r = 40 + Math.random() * 120; const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(50,46,66,0.55)'); g.addColorStop(1, 'rgba(50,46,66,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, r * 1.4, r, 0, 0, Math.PI * 2); x.fill(); }
  // craters
  for (let i = 0; i < 520; i++) {
    const cx = Math.random() * W, cy = Math.random() * H, r = Math.pow(Math.random(), 3) * 26 + 1.5;
    x.fillStyle = 'rgba(40,36,52,0.45)'; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(220,216,235,0.35)'; x.lineWidth = Math.max(1, r * 0.18); x.beginPath(); x.arc(cx - r * 0.12, cy - r * 0.12, r, Math.PI * 0.9, Math.PI * 1.9); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export class World {
  constructor(canvas, { low }) {
    this.low = low;
    this.canvas = canvas;
    this.mobile = window.innerWidth < 820;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance', alpha: false });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, low ? 1 : 1.75));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = !low;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#03020a');
    this.scene.fog = new THREE.FogExp2('#05030f', 0.0095);
    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 900);
    this.camera.position.set(0, 60, 140);
    this.look = V(0, 0, -40);
    this.camTarget = this.camera.position.clone();
    this.lookTarget = this.look.clone();
    this.mouse = new THREE.Vector2(0, 0); this.mouseS = new THREE.Vector2(0, 0);
    this.mouseWorld = V(0, 0, 0);
    this.scroll = 0; this.scrollS = 0;
    this.clock = new THREE.Clock();
    this.items = [];
    this.running = true;
    this._build();
    this._events();
  }

  _build() {
    const s = this.scene;
    s.add(new THREE.HemisphereLight('#5d5aa8', '#08060f', 0.55));
    const key = new THREE.DirectionalLight('#cfd4ff', 2.2);
    key.position.set(18, 26, 14); key.castShadow = !this.low;
    key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 80 });
    key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02;
    s.add(key, key.target); this.key = key;
    const rim = new THREE.DirectionalLight('#8b5cf6', 1.6); rim.position.set(-20, 8, -20); s.add(rim);
    this.accentLight = new THREE.PointLight('#8b7bff', 40, 40, 1.5); this.accentLight.position.set(0, 6, 6); s.add(this.accentLight);

    // Nebula sky
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vP; uniform float uTime;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
        float n(vec3 p){ vec3 i=floor(p); vec3 f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        float fbm(vec3 p){ float v=0.,a=.5; for(int i=0;i<5;i++){ v+=a*n(p); p*=2.03; a*=.5;} return v; }
        void main(){ vec3 p = vP*2.2 + vec3(uTime*0.006,0.,uTime*0.004);
          float f = fbm(p); float g = fbm(p*1.7+f*1.4);
          vec3 base = vec3(0.008,0.006,0.022);
          vec3 vio = vec3(0.28,0.12,0.55); vec3 blu = vec3(0.05,0.14,0.38);
          float band = smoothstep(0.55,0.0,abs(vP.y+0.05- (vP.x*0.35)));
          vec3 col = base + vio*pow(g,3.2)*1.25*band + blu*pow(f,3.0)*0.9*band;
          col += vec3(0.06,0.03,0.12)*smoothstep(0.2,1.,1.-abs(vP.y));
          gl_FragColor = vec4(col,1.); }`,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 32), skyMat); s.add(this.sky);

    // Stars
    const N = this.low ? 2500 : 7000;
    const sp = new Float32Array(N * 3), ss = new Float32Array(N), sc = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const t = Math.acos(2 * Math.random() - 1), p = Math.random() * Math.PI * 2, r = 220 + Math.random() * 300;
      sp.set([r * Math.sin(t) * Math.cos(p), r * Math.cos(t), r * Math.sin(t) * Math.sin(p)], i * 3);
      ss[i] = Math.random(); const w = Math.random();
      sc.set(w > 0.85 ? [0.75, 0.7, 1] : w > 0.7 ? [0.7, 0.85, 1] : [1, 1, 1], i * 3);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aS', new THREE.BufferAttribute(ss, 1)); sg.setAttribute('aC', new THREE.BufferAttribute(sc, 3));
    this.starMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { uTime: { value: 0 }, uPR: { value: this.renderer.getPixelRatio() } },
      vertexShader: 'attribute float aS; attribute vec3 aC; varying float vA; varying vec3 vC; uniform float uTime; uniform float uPR; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; float tw = 0.55+0.45*sin(uTime*(0.6+aS*2.)+aS*40.); vA = tw*(0.35+aS*0.65); vC=aC; gl_PointSize = (0.6+pow(aS,6.)*3.2)*uPR*(300./-mv.z)*0.9; }',
      fragmentShader: 'varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,0.,d); gl_FragColor = vec4(vC, a*vA); }',
    });
    s.add(new THREE.Points(sg, this.starMat));

    // Moon
    const mt = moonTextures();
    const moon = new THREE.Mesh(new THREE.SphereGeometry(16, 128, 96), new THREE.MeshStandardMaterial({ map: mt, bumpMap: mt, bumpScale: 1.4, roughness: 1, metalness: 0 }));
    moon.position.copy(MOON_POS); moon.rotation.z = 0.2; s.add(moon); this.moon = moon;
    const moonLight = new THREE.DirectionalLight('#e9e4ff', 2.4); moonLight.position.copy(MOON_POS).add(V(60, 30, -10)); moonLight.target = moon; s.add(moonLight);
    const atm = new THREE.Mesh(new THREE.SphereGeometry(16 * 1.16, 64, 48), new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      uniforms: { uC: { value: new THREE.Color('#8b6bff') } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
      fragmentShader: 'varying vec3 vN; varying vec3 vV; uniform vec3 uC; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.2); float i = smoothstep(0.0,1.0,f)*1.1; gl_FragColor = vec4(uC*i, i); }',
    }));
    atm.position.copy(MOON_POS); s.add(atm);
    const mg = makeGlow('#7c5cff', 120, 0.22); mg.position.copy(MOON_POS).add(V(0, 0, -10)); s.add(mg);

    // Volumetric god-ray cone over home island
    const coneMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 }, uC: { value: new THREE.Color('#9d8cff') } },
      vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU=uv; vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vV; uniform float uTime; uniform vec3 uC; void main(){ float edge = pow(abs(dot(vN,vV)),1.6); float fall = smoothstep(0.,0.9,vU.y)*smoothstep(1.,0.75,vU.y); float stripes = 0.75+0.25*sin(vU.x*40.+uTime*0.6); gl_FragColor = vec4(uC, edge*fall*0.11*stripes); }',
    });
    this.coneMat = coneMat;
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 8, 26, 48, 1, true), coneMat); cone.position.set(2, 12, -1); cone.rotation.z = -0.22; s.add(cone);

    // Dioramas
    const add = (d, pos, rotY = 0) => { d.group.position.copy(pos); d.group.rotation.y = rotY; s.add(d.group); this.items.push(d); return d; };
    add(homeDiorama(), V(0, 0, 0), -0.5);
    add(smpDiorama(), MODE_POS.smp, -0.4);
    add(lifestealDiorama(), MODE_POS.lifesteal, -0.3);
    add(duelsDiorama(), MODE_POS.duels, -0.5);
    add(crystalDiorama(), MODE_POS['crystal-pvp'], -0.6);
    add(botsDiorama('both'), BOT_POS, 0);

    // Interactive particle cloud
    const PN = this.low ? 3500 : 9000; this.PN = PN;
    const pg = new THREE.BufferGeometry();
    const a0 = shapePoints('galaxy', PN, 3);
    const rnd = new Float32Array(PN); for (let i = 0; i < PN; i++) rnd[i] = Math.random();
    pg.setAttribute('position', new THREE.BufferAttribute(a0.slice(), 3));
    pg.setAttribute('aA', new THREE.BufferAttribute(a0.slice(), 3));
    pg.setAttribute('aB', new THREE.BufferAttribute(a0.slice(), 3));
    pg.setAttribute('aR', new THREE.BufferAttribute(rnd, 1));
    pg.boundingSphere = new THREE.Sphere(V(0, 0, 0), 500);
    this.pMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uT: { value: 0 }, uTime: { value: 0 }, uMouse: { value: V(999, 999, 999) }, uCA: { value: new THREE.Color('#a78bfa') }, uCB: { value: new THREE.Color('#7dd3fc') }, uPR: { value: this.renderer.getPixelRatio() }, uAlpha: { value: 1 }, uScatter: { value: 0 } },
      vertexShader: `attribute vec3 aA; attribute vec3 aB; attribute float aR; uniform float uT; uniform float uTime; uniform vec3 uMouse; uniform float uPR; uniform float uScatter; varying float vR; varying float vGlow;
        void main(){ float t = clamp((uT*1.4 - aR*0.4),0.,1.); t = t*t*(3.-2.*t);
          vec3 p = mix(aA,aB,t);
          vec3 mid = vec3(sin(aR*91.)*8., cos(aR*57.)*6., sin(aR*33.)*8.);
          p += mid * sin(t*3.14159) * 0.6 + mid*uScatter;
          p += vec3(sin(uTime*0.6+aR*30.), cos(uTime*0.5+aR*20.), sin(uTime*0.4+aR*12.))*0.12;
          vec4 wp = modelMatrix*vec4(p,1.);
          vec3 d = wp.xyz - uMouse; float L = length(d);
          float f = smoothstep(4.5,0.,L); wp.xyz += normalize(d+vec3(0.0001))*f*2.6; vGlow = f;
          vec4 mv = viewMatrix*wp; gl_Position = projectionMatrix*mv; vR = aR;
          gl_PointSize = (1.1+aR*1.9+f*2.5)*uPR*(26./-mv.z); }`,
      fragmentShader: 'uniform vec3 uCA; uniform vec3 uCB; uniform float uAlpha; varying float vR; varying float vGlow; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.05,d); vec3 c = mix(uCA,uCB,vR) + vGlow*0.6; gl_FragColor=vec4(c, a*(0.55+vGlow*0.45)*uAlpha); }',
    });
    this.particles = new THREE.Points(pg, this.pMat);
    s.add(this.particles);
    this.raycaster = new THREE.Raycaster();
    this.plane = new THREE.Plane();
  }

  _events() {
    this._onResize = () => {
      this.mobile = window.innerWidth < 820;
      this.camera.aspect = window.innerWidth / window.innerHeight; this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
      if (this.route !== undefined) this.go(this.route, { instant: true });
    };
    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', (e) => { this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); });
    document.addEventListener('visibilitychange', () => { this.running = !document.hidden; if (this.running) this.loop(); });
  }

  morph(shape, at, scale, colors) {
    const g = this.particles.geometry;
    const A = g.attributes.aA.array, B = g.attributes.aB.array, R = g.attributes.aR.array;
    const T = this.pMat.uniforms.uT.value;
    for (let i = 0; i < this.PN; i++) {
      let t = Math.min(Math.max(T * 1.4 - R[i] * 0.4, 0), 1); t = t * t * (3 - 2 * t);
      for (let k = 0; k < 3; k++) { const j = i * 3 + k; A[j] = A[j] + (B[j] - A[j]) * t; }
    }
    B.set(shapePoints(shape, this.PN, scale));
    // aA is relative to old position: shift into new local frame
    const delta = this.particles.position.clone().sub(at);
    for (let i = 0; i < this.PN; i++) { A[i * 3] += delta.x; A[i * 3 + 1] += delta.y; A[i * 3 + 2] += delta.z; }
    this.particles.position.copy(at);
    g.attributes.aA.needsUpdate = true; g.attributes.aB.needsUpdate = true;
    this.pMat.uniforms.uT.value = 0;
    gsap.to(this.pMat.uniforms.uT, { value: 1, duration: 2.4, ease: 'power2.inOut' });
    gsap.to(this.pMat.uniforms.uCA.value, { ...hex(colors[0]), duration: 1.6 });
    gsap.to(this.pMat.uniforms.uCB.value, { ...hex(colors[1]), duration: 1.6 });
  }

  go(route, { instant = false, intro = false } = {}) {
    const st = stationFor(route, this.mobile);
    const changed = this.route !== route;
    this.route = route;
    if (instant) { this.camTarget.copy(st.cam); this.lookTarget.copy(st.look); return; }
    if (changed || intro) this.morph(st.particles.shape, st.particles.at, st.particles.scale, st.particles.color);
    const from = this.camTarget.clone(); const lf = this.lookTarget.clone();
    const dist = from.distanceTo(st.cam);
    const proxy = { t: 0 };
    const lift = Math.min(dist * 0.18, 18);
    gsap.killTweensOf(this._proxy || {});
    this._proxy = proxy;
    gsap.to(proxy, {
      t: 1, duration: intro ? 3.6 : Math.min(2.4, 1.2 + dist / 60), ease: intro ? 'expo.inOut' : 'power3.inOut',
      onUpdate: () => {
        const t = proxy.t;
        this.camTarget.lerpVectors(from, st.cam, t); this.camTarget.y += Math.sin(t * Math.PI) * lift;
        this.lookTarget.lerpVectors(lf, st.look, Math.min(1, t * 1.15));
      },
    });
    gsap.to(this.camera, { fov: 52, duration: 0.6, ease: 'power2.in', yoyo: true, repeat: 1, onUpdate: () => this.camera.updateProjectionMatrix() });
    gsap.to(this.accentLight.color, { ...hex(st.accent), duration: 1.5 });
    this.accentLight.position.copy(st.look).add(V(0, 6, 6));
  }

  setScroll(p) { this.scroll = p; }

  loop = () => {
    if (!this.running) return;
    requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05); const t = this.clock.elapsedTime;
    this.mouseS.lerp(this.mouse, 1 - Math.pow(0.001, dt));
    this.scrollS += (this.scroll - this.scrollS) * (1 - Math.pow(0.002, dt));
    // camera: station + parallax + scroll dolly
    const cam = this.camera;
    const sc = this.scrollS;
    const isHome = this.route === '/' || this.route === '';
    const dolly = isHome ? V(sc * 5, sc * 13, sc * 6) : V(0, sc * 4, sc * 3);
    const par = V(this.mouseS.x * 1.4, this.mouseS.y * 0.8, 0);
    cam.position.copy(this.camTarget).add(dolly).add(par);
    const look = this.lookTarget.clone().add(V(this.mouseS.x * 0.4, this.mouseS.y * 0.25 + (isHome ? -sc * 3 : 0), 0));
    cam.lookAt(look);
    // mouse in world on plane through look target
    this.plane.setFromNormalAndCoplanarPoint(cam.getWorldDirection(V(0, 0, 0)).negate(), this.particles.position);
    this.raycaster.setFromCamera(this.mouseS, cam);
    this.raycaster.ray.intersectPlane(this.plane, this.mouseWorld);
    this.pMat.uniforms.uMouse.value.copy(this.mouseWorld);
    this.pMat.uniforms.uTime.value = t;
    this.pMat.uniforms.uAlpha.value = isHome ? 1 - sc * 0.4 : 1;
    this.particles.rotation.y = t * 0.03;
    this.starMat.uniforms.uTime.value = t; this.sky.material.uniforms.uTime.value = t; this.coneMat.uniforms.uTime.value = t;
    this.moon.rotation.y = t * 0.01;
    const look3 = cam.position.clone().lerp(this.mouseWorld, 0.7);
    for (const d of this.items) { const near = d.group.position.distanceTo(cam.position) < 44; d.group.visible = near; if (near) d.update(t, look3); }
    this.items[0].group.rotation.y = -0.5 + this.mouseS.x * 0.12 + (isHome ? sc * 0.8 : 0);
    // keep shadow camera near the action
    this.key.target.position.copy(this.lookTarget); this.key.position.copy(this.lookTarget).add(V(18, 26, 14));
    this.renderer.render(this.scene, cam);
  };
}

function hex(h) { const c = new THREE.Color(h); return { r: c.r, g: c.g, b: c.b }; }

// Render static thumbnails of dioramas (real 3D renders for cards)
export function renderThumbs(list, w = 720, h = 540) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(w, h, false);
  r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const out = {};
  for (const [key, make, color, cam] of list) {
    const s = new THREE.Scene();
    s.add(new THREE.HemisphereLight('#6d6ab8', '#0a0814', 0.8));
    const k = new THREE.DirectionalLight('#e6e8ff', 2.6); k.position.set(10, 18, 12); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); s.add(k);
    const rim = new THREE.DirectionalLight(color, 3.2); rim.position.set(-12, 6, -10); s.add(rim);
    const d = make(); s.add(d.group); d.update(1.2, new THREE.Vector3(0, 2, 20));
    const c = new THREE.PerspectiveCamera(34, w / h, 0.1, 200); c.position.set(...(cam || [13, 9, 15])); c.lookAt(0, cam ? -0.6 : 1.2, 0);
    r.render(s, c);
    out[key] = r.domElement.toDataURL('image/png');
    s.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  }
  r.dispose(); r.forceContextLoss?.();
  return out;
}

export const THUMBS = [
  ['smp', smpDiorama, '#5eead4'],
  ['lifesteal', lifestealDiorama, '#ff3b4e'],
  ['duels', duelsDiorama, '#ffc857'],
  ['crystal-pvp', crystalDiorama, '#d58cff'],
  ['ticket-ai', () => botsDiorama('ticket'), '#8b7bff', [0, 1, 9.5]],
  ['lunar-bot', () => botsDiorama('lunar'), '#5ad1ff', [0, 1, 9.5]],
];
