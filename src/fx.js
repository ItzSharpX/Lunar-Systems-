// Audio engine, snowfall, smoke trail cursor
const LS = {
  get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } },
};
export { LS };

/* ================= AUDIO (Web Audio, fully synthesized, no autoplay) ================= */
export class Audio {
  constructor() { this.on = LS.get('ls-audio', 'off') === 'on'; this.ctx = null; this.listeners = new Set(); }
  _init() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    const ctx = (this.ctx = new C());
    this.master = ctx.createGain(); this.master.gain.value = 0; this.master.connect(ctx.destination);
    // reverb-ish delay bus
    this.fx = ctx.createGain(); this.fx.gain.value = 0.5;
    const d1 = ctx.createDelay(1.5); d1.delayTime.value = 0.38; const fb = ctx.createGain(); fb.gain.value = 0.42; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
    this.fx.connect(d1); d1.connect(lp); lp.connect(fb); fb.connect(d1); lp.connect(this.master);
    // ambient pad
    this.amb = ctx.createGain(); this.amb.gain.value = 0.0; this.amb.connect(this.master);
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 520; filt.Q.value = 0.7; filt.connect(this.amb);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05; const lg = ctx.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(filt.frequency); lfo.start();
    [[55, 'sine', 0.5], [82.4, 'triangle', 0.18], [110.3, 'sine', 0.22], [164.8, 'sine', 0.08], [55.4, 'sine', 0.4]].forEach(([f, type, g]) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; const gg = ctx.createGain(); gg.gain.value = g; o.connect(gg); gg.connect(filt); o.start();
    });
    // airy noise bed
    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const data = buf.getChannelData(0); for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    const ns = ctx.createBufferSource(); ns.buffer = buf; ns.loop = true; const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.4; const ng = ctx.createGain(); ng.gain.value = 0.018; ns.connect(nf); nf.connect(ng); ng.connect(this.amb); ns.start();
    // winter sparkles
    const scale = [659.25, 783.99, 880, 987.77, 1174.66, 1318.5];
    const sparkle = () => { if (this.on && !document.hidden) this.bell(scale[Math.floor(Math.random() * scale.length)], 0.035); this._sp = setTimeout(sparkle, 2600 + Math.random() * 4200); };
    sparkle();
  }
  bell(f, g = 0.05) {
    const c = this.ctx; if (!c) return; const t = c.currentTime;
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.76;
    const e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + 0.01); e.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    const e2 = c.createGain(); e2.gain.value = 0.25;
    o.connect(e); o2.connect(e2); e2.connect(e); e.connect(this.master); e.connect(this.fx);
    o.start(t); o2.start(t); o.stop(t + 2.3); o2.stop(t + 2.3);
  }
  toggle() {
    this.on = !this.on; LS.set('ls-audio', this.on ? 'on' : 'off');
    if (this.on) this.unlock(); else if (this.ctx) this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    this.listeners.forEach((f) => f(this.on));
  }
  unlock() {
    if (!this.on) return; this._init(); if (!this.ctx) return;
    this.ctx.resume();
    this.master.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.4);
    this.amb.gain.setTargetAtTime(0.16, this.ctx.currentTime, 1.5);
  }
  _ok() { return this.on && this.ctx && this.ctx.state === 'running'; }
  click() {
    if (!this._ok()) return; const c = this.ctx, t = c.currentTime;
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(330, t + 0.12);
    const g = c.createGain(); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    o.connect(g); g.connect(this.master); g.connect(this.fx); o.start(t); o.stop(t + 0.18);
  }
  hover() {
    if (!this._ok()) return; const c = this.ctx, t = c.currentTime;
    if (this._lh && t - this._lh < 0.06) return; this._lh = t;
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 1900 + Math.random() * 300;
    const g = c.createGain(); g.gain.setValueAtTime(0.018, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.06);
  }
  whoosh() {
    if (!this._ok()) return; const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(2600, t + 0.55); f.frequency.exponentialRampToValueAtTime(180, t + 1.4);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
    s.connect(f); f.connect(g); g.connect(this.master); g.connect(this.fx); s.start(t); s.stop(t + 1.6);
    const sub = c.createOscillator(); sub.frequency.setValueAtTime(70, t); sub.frequency.exponentialRampToValueAtTime(38, t + 1.2); const sg = c.createGain(); sg.gain.setValueAtTime(0.0001, t); sg.gain.exponentialRampToValueAtTime(0.16, t + 0.45); sg.gain.exponentialRampToValueAtTime(0.0001, t + 1.4); sub.connect(sg); sg.connect(this.master); sub.start(t); sub.stop(t + 1.5);
    setTimeout(() => this.bell(1318.5, 0.03), 700);
  }
}

/* ================= SNOW ================= */
export class Snow {
  constructor(canvas, { low }) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.low = low;
    this.on = LS.get('ls-snow', 'on') === 'on';
    this.mx = -999; this.my = -999; this.wind = 0;
    this.resize(); window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => { this.mx = e.clientX; this.my = e.clientY; });
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    this.apply();
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio, 1.5); this.dpr = dpr;
    this.w = window.innerWidth; this.h = window.innerHeight;
    this.c.width = this.w * dpr; this.c.height = this.h * dpr; this.x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round((this.w * this.h) / (this.low ? 16000 : 8500));
    this.flakes = Array.from({ length: Math.min(n, 260) }, () => this.spawn(true));
  }
  spawn(any) {
    const z = Math.random();
    return { x: Math.random() * this.w, y: any ? Math.random() * this.h : -10, z, r: 0.6 + z * z * 2.6, vy: 0.25 + z * 0.9, ph: Math.random() * 6.28, vx: 0 };
  }
  apply() { this.c.style.opacity = this.on ? '1' : '0'; }
  toggle() { this.on = !this.on; LS.set('ls-snow', this.on ? 'on' : 'off'); this.apply(); return this.on; }
  loop(t) {
    requestAnimationFrame(this.loop);
    if (!this.on || document.hidden) return;
    const x = this.x; x.clearRect(0, 0, this.w, this.h);
    this.wind = Math.sin(t * 0.00012) * 0.35;
    for (const f of this.flakes) {
      f.ph += 0.01 + f.z * 0.01;
      const dx = f.x - this.mx, dy = f.y - this.my, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { const k = (1 - d2 / 9000) * 0.6; f.vx += (dx / 95) * k; }
      f.vx *= 0.96;
      f.x += Math.sin(f.ph) * 0.35 * (0.4 + f.z) + this.wind * (0.5 + f.z) + f.vx;
      f.y += f.vy;
      if (f.y > this.h + 10) Object.assign(f, this.spawn(false));
      if (f.x > this.w + 10) f.x = -10; if (f.x < -10) f.x = this.w + 10;
      x.globalAlpha = 0.35 + f.z * 0.6;
      x.fillStyle = '#eef2ff';
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, 6.283); x.fill();
      if (f.z > 0.85) { x.globalAlpha = 0.08; x.beginPath(); x.arc(f.x, f.y, f.r * 3, 0, 6.283); x.fill(); }
    }
    x.globalAlpha = 1;
  }
}

/* ================= SMOKE TRAIL + CURSOR ================= */
export class Trail {
  constructor(canvas) {
    this.c = canvas; this.x = canvas.getContext('2d'); this.p = []; this.last = null;
    this.resize(); window.addEventListener('resize', () => this.resize());
    window.addEventListener('pointermove', (e) => this.move(e.clientX, e.clientY, e.pointerType));
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  resize() { const d = Math.min(window.devicePixelRatio, 1.5); this.c.width = innerWidth * d; this.c.height = innerHeight * d; this.x.setTransform(d, 0, 0, d, 0, 0); }
  move(mx, my, type) {
    if (type === 'touch') return;
    if (!this.last) { this.last = [mx, my]; return; }
    const [lx, ly] = this.last; const dist = Math.hypot(mx - lx, my - ly); const steps = Math.min(8, Math.ceil(dist / 9));
    for (let i = 0; i < steps; i++) {
      const t = i / steps; const hue = Math.random();
      this.p.push({ x: lx + (mx - lx) * t, y: ly + (my - ly) * t, vx: (Math.random() - 0.5) * 0.6 + (mx - lx) * 0.02, vy: (Math.random() - 0.5) * 0.6 - 0.25 + (my - ly) * 0.02, life: 1, r: 6 + Math.random() * 8, c: hue > 0.55 ? '139,123,255' : hue > 0.2 ? '90,209,255' : '213,140,255', sq: Math.random() > 0.82 });
    }
    if (this.p.length > 320) this.p.splice(0, this.p.length - 320);
    this.last = [mx, my];
  }
  loop() {
    requestAnimationFrame(this.loop);
    const x = this.x; x.clearRect(0, 0, innerWidth, innerHeight);
    if (!this.p.length) return;
    x.globalCompositeOperation = 'lighter';
    for (let i = this.p.length - 1; i >= 0; i--) {
      const p = this.p[i]; p.life -= 0.022; if (p.life <= 0) { this.p.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.vx *= 0.97; p.vy *= 0.97; p.r += 0.55;
      const a = p.life * p.life * 0.16;
      if (p.sq) { x.fillStyle = `rgba(${p.c},${a * 3})`; const s = 2.2; x.fillRect(Math.round(p.x / 4) * 4, Math.round(p.y / 4) * 4, s, s); }
      else { const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); g.addColorStop(0, `rgba(${p.c},${a})`); g.addColorStop(1, `rgba(${p.c},0)`); x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
    }
    x.globalCompositeOperation = 'source-over';
  }
}
