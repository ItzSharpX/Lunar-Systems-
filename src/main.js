import './fonts.css';
import './style.css';
import gsap from 'gsap';
import Lenis from 'lenis';
import { SITE } from './content.js';
import { resolve, esc } from './pages.js';
import { Audio, Snow, Trail, LS } from './fx.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
gsap.ticker.lagSmoothing(0);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const autoLow = (navigator.hardwareConcurrency || 4) <= 4 || innerWidth < 720 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
let perf = LS.get('ls-perf', autoLow || reduced ? 'on' : 'off') === 'on';
document.documentElement.classList.toggle('perf', perf);
document.documentElement.classList.toggle('reduced', reduced);

const audio = new Audio();
const snow = new Snow($('#snow'), { low: perf });
if (finePointer && !reduced && !perf) new Trail($('#trail'));
let world = null;
let thumbs = {};
let discordData = null;

/* ---------------- Loader with real progress ---------------- */
const loader = { shown: 0, target: 0, el: $('#loader') };
const C = 2 * Math.PI * 92;
$('.ld-bar').style.strokeDasharray = C;
function setProgress(p, status) {
  loader.target = Math.max(loader.target, p);
  if (status) $('.ld-status').textContent = status;
}
(function tick() {
  loader.shown += (loader.target - loader.shown) * 0.08;
  const v = Math.min(100, loader.shown);
  $('.ld-pct').textContent = String(Math.round(v)).padStart(3, '0');
  $('.ld-bar').style.strokeDashoffset = C * (1 - v / 100);
  if (!loader.done) requestAnimationFrame(tick);
})();

async function boot() {
  setProgress(8, 'Caricamento tipografia');
  const fontP = (document.fonts?.ready || Promise.resolve()).then(() => setProgress(28, 'Tipografia pronta'));
  const discP = fetchDiscord().then(() => setProgress(40, 'Sincronizzazione Discord'));
  await Promise.race([Promise.all([fontP, discP]), wait(2500)]);
  setProgress(48, 'Avvio motore 3D');
  await wait(30);
  try {
    const { World, renderThumbs, THUMBS } = await import('./world.js');
    setProgress(62, 'Generazione del mondo voxel');
    await wait(30);
    world = new World($('#world'), { low: perf });
    setProgress(78, 'Rendering modelli 3D');
    await wait(30);
    thumbs = renderThumbs(THUMBS, perf ? 560 : 760, perf ? 420 : 570);
    setProgress(94, 'Calibrazione luci');
    world.loop();
  } catch (e) {
    console.warn('[3D] WebGL non disponibile, modalità statica attiva.');
    document.documentElement.classList.add('no-webgl');
  }
  setProgress(100, 'Pronto');
  await wait(reduced ? 100 : 900);
  loader.done = true;
  intro();
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function intro() {
  const tl = gsap.timeline();
  tl.to('.ld-center', { scale: 1.08, opacity: 0, duration: 0.7, ease: 'power3.in' })
    .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '-=0.25')
    .set('#loader', { display: 'none' });
  route(true);
}

/* ---------------- Discord (public invite API, no token) ---------------- */
async function fetchDiscord() {
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000);
    const r = await fetch(`https://discord.com/api/v10/invites/${encodeURIComponent(SITE.discordCode)}?with_counts=true`, { signal: ctl.signal, credentials: 'omit', referrerPolicy: 'no-referrer' });
    clearTimeout(to);
    if (!r.ok) return;
    const j = await r.json();
    const members = Number(j.approximate_member_count ?? j.profile?.member_count);
    const online = Number(j.approximate_presence_count ?? j.profile?.online_count);
    if (!Number.isFinite(members)) return;
    discordData = { members, online: Number.isFinite(online) ? online : null, name: String(j.guild?.name || 'Lunar Systems').slice(0, 64), verify: Number(j.guild?.verification_level) };
  } catch { /* network unavailable: stats stay hidden */ }
}
function paintDiscord(root) {
  if (!discordData) return;
  const fmt = new Intl.NumberFormat('it-IT');
  const vl = ['Nessuno', 'Basso', 'Medio', 'Alto', 'Massimo'];
  $$('[data-live]', root).forEach((el) => { el.hidden = false; });
  $$('[data-stat="members"]', root).forEach((el) => countUp(el, discordData.members, fmt));
  $$('[data-stat="online"]', root).forEach((el) => (discordData.online == null ? (el.textContent = '—') : countUp(el, discordData.online, fmt)));
  $$('[data-stat="verify"]', root).forEach((el) => (el.textContent = vl[discordData.verify] ?? '—'));
  $$('[data-guild-name]', root).forEach((el) => (el.textContent = discordData.name));
}
function countUp(el, n, fmt) { const o = { v: 0 }; gsap.to(o, { v: n, duration: 1.6, ease: 'power2.out', delay: 0.4, onUpdate: () => (el.textContent = fmt.format(Math.round(o.v))) }); }

/* ---------------- Smooth scroll ---------------- */
const lenis = reduced ? null : new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
function raf(t) { lenis?.raf(t); requestAnimationFrame(raf); }
requestAnimationFrame(raf);
const scrollTo = (y, o = {}) => (lenis ? lenis.scrollTo(y, o) : window.scrollTo({ top: typeof y === 'number' ? y : y.offsetTop, behavior: reduced ? 'auto' : 'smooth' }));

function onScroll() {
  const y = window.scrollY; const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? y / max : 0;
  $('.progress span').style.transform = `scaleX(${p})`;
  $('#nav').classList.toggle('scrolled', y > 40);
  $('#nav').classList.toggle('hide', y > 400 && y > (onScroll.last || 0) + 2 && !document.body.classList.contains('menu-open'));
  if (y < (onScroll.last || 0) - 2) $('#nav').classList.remove('hide');
  onScroll.last = y;
  const tt = $('[data-totop]'); tt.classList.toggle('show', y > innerHeight * 0.8);
  tt.querySelector('.tt-bar').style.strokeDashoffset = 138.2 * (1 - p);
  world?.setScroll(Math.min(1, y / (innerHeight * 1.3)));
  const scrim = $('.scrim'); if (scrim) scrim.style.opacity = String(Math.min(0.72, (y / innerHeight) * 0.8));
  const hero = $('[data-hero] .hero-inner');
  if (hero && !reduced) { const k = Math.min(1, y / innerHeight); hero.style.transform = `translate3d(0,${k * -80}px,0)`; hero.style.opacity = String(1 - k * 1.1); }
}
window.addEventListener('scroll', onScroll, { passive: true });

/* ---------------- Router + cinematic transitions ---------------- */
let current = null; let busy = false;
const getPath = () => { const h = location.hash.replace(/^#/, ''); return h.startsWith('/') ? h.replace(/\/+$/, '') || '/' : '/'; };

async function route(first = false) {
  const path = getPath();
  if (!first && current === path) return;
  const anchor = location.hash.startsWith('#/') ? null : location.hash.slice(1);
  if (anchor) return; // in-page anchors handled by scroll buttons
  if (busy) { await wait(50); return route(first); }
  busy = true;
  const r = resolve(path);
  const app = $('#app');
  closeMenu();
  if (!first && !reduced) {
    audio.whoosh();
    $('.cu-idx').textContent = r.idx; $('.cu-name').textContent = r.label.toUpperCase();
    $('.curtain').style.setProperty('--ac', r.accent || '#8b7bff');
    const tl = gsap.timeline();
    tl.to([...app.children], { y: -40, opacity: 0, filter: 'blur(8px)', duration: 0.45, ease: 'power2.in', stagger: 0.03 }, 0)
      .set('.curtain', { display: 'grid' }, 0)
      .fromTo('.cu-panel', { clipPath: 'polygon(0 100%,100% 100%,100% 100%,0 100%)' }, { clipPath: 'polygon(0 0%,100% 0%,100% 100%,0 100%)', duration: 0.65, ease: 'expo.inOut' }, 0.05)
      .fromTo('.cu-label > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.06, ease: 'power3.out' }, 0.35)
      .fromTo('.cu-line', { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'power2.inOut' }, 0.4);
    world?.go(path === '/404' ? '/about' : path);
    await new Promise((res) => tl.eventCallback('onComplete', res));
    await wait(180);
  } else if (first) {
    world?.go(path === '/404' ? '/about' : path, { intro: true });
  } else world?.go(path === '/404' ? '/about' : path);

  render(r);
  window.scrollTo(0, 0); lenis?.scrollTo(0, { immediate: true });
  current = path;
  if (!first && !reduced) {
    const tl2 = gsap.timeline();
    tl2.to('.cu-label > *', { y: -30, opacity: 0, duration: 0.35, stagger: 0.04, ease: 'power2.in' }, 0)
      .to('.cu-panel', { clipPath: 'polygon(0 0,100% 0,100% 0%,0 0%)', duration: 0.75, ease: 'expo.inOut' }, 0.15)
      .set('.curtain', { display: 'none' });
    enter(0.45);
  } else enter(first ? 1.2 : 0);
  busy = false;
}

function render(r) {
  const app = $('#app');
  const html = r.render();
  app.innerHTML = html;
  document.title = r.path === '/' ? 'LUNAR SYSTEMS — Premium Minecraft Network' : `${r.title} — LUNAR SYSTEMS`;
  document.body.dataset.route = r.path.split('/')[1] || 'home';
  $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === '/' ? r.path === '/' : r.path.startsWith(a.dataset.nav)));
  $$('img[data-thumb]', app).forEach((img) => { const t = thumbs[img.dataset.thumb]; if (t) img.src = t; else img.closest('.mc-media,.bc-media')?.classList.add('no-thumb'); });
  paintIp(app); paintDiscord(app); bindPage(app);
  app.focus({ preventScroll: true });
}

function splitChars(el) {
  if (el.dataset.done) return; el.dataset.done = '1';
  const txt = el.textContent; el.setAttribute('aria-label', txt);
  el.innerHTML = [...txt].map((c) => `<span class="ch" aria-hidden="true">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
}
function splitWords(el) {
  if (el.dataset.done) return; el.dataset.done = '1';
  el.innerHTML = el.innerHTML.split(/(<br\s*\/?>)/).map((part) => (part.startsWith('<br') ? part : part.split(' ').filter(Boolean).map((w) => `<span class="w"><span class="wi">${w}</span></span>`).join(' '))).join('');
}

function enter(delay = 0) {
  const app = $('#app');
  $$('[data-chars]', app).forEach(splitChars);
  $$('[data-split]', app).forEach(splitWords);
  if (reduced) return;
  const tl = gsap.timeline({ delay });
  const chars = $$('.ch', app).filter((c) => c.closest('.hero, .detail-hero, .nf'));
  const ins = $$('[data-hero-in]', app); const hw = $$('.page-hero .wi, .detail-hero .wi', app);
  if (chars.length) tl.from(chars, { yPercent: 110, rotateX: -80, opacity: 0, duration: 1.1, stagger: 0.035, ease: 'expo.out' }, 0);
  if (ins.length) tl.from(ins, { y: 24, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out' }, 0.25);
  if (hw.length) tl.from(hw, { yPercent: 110, duration: 1, stagger: 0.05, ease: 'expo.out' }, 0.1);
  // scroll reveals
  const io = new IntersectionObserver((ents) => ents.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const t = e.target;
    const words = $$('.wi', t);
    if (words.length) gsap.fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.05, ease: 'expo.out' });
    if (t.matches('[data-reveal]')) gsap.fromTo(t, { y: 50, opacity: 0, rotateX: 6 }, { y: 0, opacity: 1, rotateX: 0, duration: 1.1, ease: 'expo.out', delay: (t.dataset.i || 0) * 0.08 });
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('[data-reveal]', app).forEach((el) => {
    const sib = el.parentElement ? $$(':scope > [data-reveal]', el.parentElement) : [];
    el.dataset.i = Math.max(0, sib.indexOf(el)) % 4;
    if (!el.closest('.hero, .detail-hero, .page-hero')) gsap.set(el, { opacity: 0 });
    io.observe(el);
  });
}

/* ---------------- Page bindings ---------------- */
function bindPage(root) {
  // tilt + light-follow cards
  if (finePointer && !reduced) $$('[data-tilt]', root).forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
      gsap.to(el, { rotateY: (x - 0.5) * 9, rotateX: (0.5 - y) * 9, duration: 0.5, ease: 'power2.out', transformPerspective: 900 });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.8, ease: 'elastic.out(1,0.6)' }));
  });
  // mode list floating preview
  const ml = $('[data-modelist]', root);
  if (ml && finePointer) {
    const fl = $('.ml-float', ml); const img = $('img', fl);
    const xTo = gsap.quickTo(fl, 'x', { duration: 0.6, ease: 'power3' }); const yTo = gsap.quickTo(fl, 'y', { duration: 0.6, ease: 'power3' });
    ml.addEventListener('pointermove', (e) => { const r = ml.getBoundingClientRect(); xTo(e.clientX - r.left); yTo(e.clientY - r.top); });
    $$('[data-preview]', ml).forEach((row) => {
      row.addEventListener('pointerenter', () => { const t = thumbs[row.dataset.preview]; if (t) img.src = t; fl.style.setProperty('--ac', getComputedStyle(row).getPropertyValue('--ac')); fl.classList.add('on'); });
      row.addEventListener('pointerleave', () => fl.classList.remove('on'));
    });
  }
  // in-page scroll
  $$('[data-scroll]', root).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const t = document.getElementById(a.dataset.scroll); if (t) scrollTo(t, { offset: -90 }); }));
  // invite buttons without public link
  $$('[data-invite]', root).forEach((b) => b.addEventListener('click', () => openModal('invite', b.dataset.invite)));
  // Ticket AI illustrative demo
  const dm = $('[data-dmock]', root); if (dm) ticketDemo(dm);
  // FAQ animation
  $$('details.qa', root).forEach((d) => d.addEventListener('toggle', () => { if (d.open && !reduced) gsap.from($('.qa-a', d), { height: 0, opacity: 0, duration: 0.5, ease: 'power3.out' }); }));
}

/* ---------------- Ticket AI illustrative demo (no network, no data) ---------------- */
function ticketDemo(dm) {
  const feed = $('[data-dm-feed]', dm); const list = $('[data-dm-list]', dm); const title = $('[data-dm-title]', dm);
  const hint = $('[data-dm-hint]', dm); const reset = $('[data-dm-reset]', dm); const initial = feed.innerHTML;
  let timers = []; const later = (fn, ms) => timers.push(setTimeout(fn, reduced ? 0 : ms));
  const who = { ai: ['AI', 'Ticket AI', true], me: ['TU', 'Tu', false], st: ['ST', 'Staff', false] };
  const add = (html) => { const el = document.createElement('div'); el.innerHTML = html; const n = el.firstElementChild; feed.appendChild(n); if (!reduced) gsap.from(n, { y: 14, opacity: 0, duration: 0.5, ease: 'expo.out' }); feed.scrollTop = feed.scrollHeight; return n; };
  const msg = (k, text, extra = '') => add(`<div class="dm-msg is-${k}"><div class="dm-av">${who[k][0]}</div><div class="dm-c"><p class="dm-who">${who[k][1]}${who[k][2] ? ' <span class="dm-bot">BOT</span>' : ''}</p><p>${text}</p>${extra}</div></div>`);
  const sys = (text) => add(`<div class="dm-sys"><span></span>${text}</div>`);
  const typing = (k) => add(`<div class="dm-msg is-${k} dm-typing"><div class="dm-av">${who[k][0]}</div><div class="dm-c"><p class="dm-who">${who[k][1]} sta scrivendo</p><p class="dots"><i></i><i></i><i></i></p></div></div>`);
  const setHint = (t) => { hint.textContent = t; };
  function open() {
    if (dm.dataset.state) return; dm.dataset.state = 'open';
    $$('.dm-ch', dm).forEach((c) => c.classList.remove('on'));
    const c = document.createElement('li'); c.className = 'dm-ch on is-new'; c.innerHTML = '<span>#</span>ticket-utente'; list.appendChild(c);
    title.textContent = 'ticket-utente'; feed.innerHTML = ''; reset.hidden = false;
    sys('Ticket creato · visibile solo a te e allo staff');
    later(() => msg('me', 'Ciao, quando viene pubblicato l’IP del server?'), 600);
    later(() => { const t = typing('ai'); later(() => { t.remove(); msg('ai', 'L’indirizzo del server viene annunciato nel canale <b>#annunci</b> del nostro Discord. Vuoi parlare con lo staff?', '<div class="dm-actions"><button class="dm-btn" data-dm-staff>Parla con lo staff</button><button class="dm-btn ghost" data-dm-close>Chiudi ticket</button></div>'); setHint('Scegli un’azione'); }, 1300); }, 1200);
    setHint('L’AI sta rispondendo…');
  }
  function staff(btn) {
    btn.closest('.dm-actions').querySelectorAll('button').forEach((b) => (b.disabled = true));
    sys('Ticket preso in carico dallo staff');
    later(() => { const t = typing('st'); later(() => { t.remove(); msg('st', 'Ciao! Ti avvisiamo qui appena l’IP è pubblico. Posso aiutarti con altro?', '<div class="dm-actions"><button class="dm-btn ghost" data-dm-close>Chiudi ticket</button></div>'); setHint('Chiudi il ticket per terminare'); }, 1100); }, 500);
  }
  function close(btn) {
    btn.closest('.dm-actions').querySelectorAll('button').forEach((b) => (b.disabled = true));
    sys('Ticket chiuso · log attività salvato'); dm.dataset.state = 'closed'; setHint('Simulazione completata');
  }
  function restart() {
    timers.forEach(clearTimeout); timers = []; delete dm.dataset.state;
    $$('.dm-ch.is-new', dm).forEach((c) => c.remove()); $('[data-ch="supporto"]', dm).classList.add('on');
    title.textContent = 'supporto'; feed.innerHTML = initial; reset.hidden = true; setHint('Premi «Apri ticket» per iniziare');
  }
  dm.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.matches('[data-dm-open]')) open(); else if (b.matches('[data-dm-staff]')) staff(b); else if (b.matches('[data-dm-close]')) close(b); else if (b.matches('[data-dm-reset]')) restart();
  });
}

function paintIp(root) {
  const f = document.querySelector('[data-ft-ip]'); if (f && SITE.serverIp) { f.textContent = SITE.serverIp; f.classList.remove('soon'); }
  $$('[data-ipbox]', root).forEach((box) => {
    box.innerHTML = SITE.serverIp
      ? `<code>${esc(SITE.serverIp)}</code><span class="muted">${SITE.javaVersion ? 'Java ' + esc(SITE.javaVersion) : 'Minecraft Java Edition'}</span>`
      : `<code class="soon">IP in arrivo</code><span class="muted">L’indirizzo verrà annunciato sul Discord ufficiale.</span>`;
  });
}

/* ---------------- Modal / toast ---------------- */
function openModal(kind, name) {
  const m = $('#playModal'); const body = $('.pm-body', m);
  if (kind === 'invite') {
    $('#pmTitle').textContent = `Invita ${name}`;
    body.innerHTML = `<p class="lead">Il link di invito pubblico di questo bot non è ancora disponibile. Richiedilo allo staff aprendo un ticket sul Discord ufficiale.</p><div class="btn-row"><a class="btn btn-discord" href="${SITE.discordInvite}" target="_blank" rel="noopener noreferrer"><span>Apri un ticket su Discord</span></a></div>`;
  } else if (SITE.serverIp) {
    $('#pmTitle').textContent = 'Entra in LUNAR SYSTEMS';
    body.innerHTML = `<p class="lead">Indirizzo copiato negli appunti. Incollalo in Minecraft → Multiplayer → Aggiungi server.</p><div class="ip-box big"><code>${esc(SITE.serverIp)}</code></div>`;
    navigator.clipboard?.writeText(SITE.serverIp).catch(() => {});
  } else {
    $('#pmTitle').textContent = 'Il lancio è vicino';
    body.innerHTML = `<p class="lead">L’IP del server non è ancora pubblico. Entra nel Discord ufficiale per ricevere l’annuncio di apertura per primo.</p><div class="btn-row"><a class="btn btn-discord" href="${SITE.discordInvite}" target="_blank" rel="noopener noreferrer"><span>JOIN DISCORD</span></a><a class="btn btn-ghost" href="${SITE.discordAlt}" target="_blank" rel="noopener noreferrer"><span>Invito alternativo</span></a></div>`;
  }
  m.hidden = false; lenis?.stop();
  gsap.fromTo('.modal-card', { y: 30, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out' });
  gsap.fromTo('.modal-bg', { opacity: 0 }, { opacity: 1, duration: 0.4 });
  $('.modal-x', m).focus();
}
function closeModal() { const m = $('#playModal'); if (m.hidden) return; gsap.to('.modal-card', { y: 20, opacity: 0, duration: 0.3, onComplete: () => { m.hidden = true; lenis?.start(); } }); }
function toast(msg) { const t = $('.toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400); }

/* ---------------- Mobile menu ---------------- */
function openMenu() {
  document.body.classList.add('menu-open'); $('[data-burger]').setAttribute('aria-expanded', 'true'); $('#mmenu').setAttribute('aria-hidden', 'false'); lenis?.stop();
  if (!reduced) gsap.fromTo('#mmenu nav > *', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.04, ease: 'expo.out', delay: 0.15 });
}
function closeMenu() { if (!document.body.classList.contains('menu-open')) return; document.body.classList.remove('menu-open'); $('[data-burger]').setAttribute('aria-expanded', 'false'); $('#mmenu').setAttribute('aria-hidden', 'true'); lenis?.start(); }

/* ---------------- Global events ---------------- */
document.addEventListener('click', (e) => {
  const t = e.target.closest('a,button,summary');
  if (t) audio.click();
  if (e.target.closest('[data-play]')) { e.preventDefault(); openModal('play'); }
  if (e.target.closest('[data-close]')) closeModal();
  const a = e.target.closest('a[href^="#/"]');
  if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); scrollTo(0); closeMenu(); }
});
document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closeMenu(); } });
document.addEventListener('pointerover', (e) => { if (e.target.closest?.('a,button,[data-tilt]') && !e.target.closest('a,button,[data-tilt]').contains(e.relatedTarget)) audio.hover(); });
window.addEventListener('hashchange', () => route());
$('[data-burger]').addEventListener('click', () => (document.body.classList.contains('menu-open') ? closeMenu() : openMenu()));
$('[data-totop]').addEventListener('click', () => scrollTo(0));

const aBtn = $('[data-audio]');
const paintAudio = (on) => { aBtn.classList.toggle('on', on); aBtn.setAttribute('aria-pressed', String(on)); };
paintAudio(audio.on); audio.listeners.add(paintAudio);
aBtn.addEventListener('click', () => { audio.toggle(); toast(audio.on ? 'Suoni attivati' : 'Suoni disattivati'); });

const sBtn = $('[data-snow]'); sBtn.setAttribute('aria-pressed', String(snow.on)); sBtn.classList.toggle('on', snow.on);
sBtn.addEventListener('click', () => { const on = snow.toggle(); sBtn.classList.toggle('on', on); sBtn.setAttribute('aria-pressed', String(on)); toast(on ? 'Neve attivata' : 'Neve disattivata'); });
const pBtn = $('[data-perf]'); pBtn.classList.toggle('on', perf); pBtn.setAttribute('aria-pressed', String(perf));
pBtn.addEventListener('click', () => { perf = !perf; LS.set('ls-perf', perf ? 'on' : 'off'); toast(perf ? 'Modalità prestazioni attiva · ricarico' : 'Qualità massima · ricarico'); setTimeout(() => location.reload(), 900); });

// custom cursor + magnetic buttons
if (finePointer && !reduced) {
  document.documentElement.classList.add('has-cursor');
  const ring = $('.c-ring'), dot = $('.c-dot');
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => { rx(e.clientX); ry(e.clientY); gsap.set(dot, { x: e.clientX, y: e.clientY }); });
  document.addEventListener('pointerover', (e) => { const h = e.target.closest?.('a,button,summary,[data-tilt]'); document.documentElement.classList.toggle('c-hover', !!h); });
  document.addEventListener('pointermove', (e) => {
    const b = e.target.closest?.('.btn'); if (!b) return; const r = b.getBoundingClientRect();
    gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.18, y: (e.clientY - r.top - r.height / 2) * 0.28, duration: 0.4, ease: 'power3.out' });
  });
  document.addEventListener('pointerout', (e) => { const b = e.target.closest?.('.btn'); if (b && !b.contains(e.relatedTarget)) gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1,0.5)' }); });
}

boot();
