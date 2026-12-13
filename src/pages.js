import { SITE, MODES, BOTS, FAQ } from './content.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ext = (href, label, cls = 'btn btn-ghost') => `<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer" data-sfx>${label}</a>`;
const arrow = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const discordIco = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.9 19.9 0 0 0 6 3l1.3-2a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4-2 1 1.3 2a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8 15.4c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.6 8 10.6s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/></svg>`;

const playBtn = (cls = 'btn btn-primary') => `<button class="${cls}" data-play data-sfx><span class="btn-shine"></span><span>PLAY NOW</span>${arrow}</button>`;
const discordBtn = (label = 'JOIN DISCORD', cls = 'btn btn-discord') => `<a class="${cls}" href="${SITE.discordInvite}" target="_blank" rel="noopener noreferrer" data-sfx>${discordIco}<span>${label}</span></a>`;

const sectionHead = (kicker, title, sub = '') => `
  <header class="sec-head" data-reveal>
    <p class="kicker"><span class="kdot"></span>${kicker}</p>
    <h2 class="h2" data-split>${title}</h2>
    ${sub ? `<p class="lead">${sub}</p>` : ''}
  </header>`;

const ipChip = (cls = '') => `
  <button class="ip-chip ${cls}" data-play data-sfx aria-label="Indirizzo del server">
    <span class="ipc-k">IP</span><span class="ipc-v ${SITE.serverIp ? '' : 'soon'}">${SITE.serverIp ? esc(SITE.serverIp) : 'IP in arrivo'}</span>
    <svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>
  </button>`;

const statusBadge = (b) => `<span class="status ${b.status === 'In sviluppo' ? 'is-dev' : 'is-unv'}"><i></i>${esc(b.status)}</span>`;

const liveStats = (cls = '') => `
  <div class="live ${cls}" data-live hidden>
    <div class="live-item"><span class="pulse"></span><b data-stat="online">—</b><small>online su Discord</small></div>
    <div class="live-sep"></div>
    <div class="live-item"><b data-stat="members">—</b><small>membri della community</small></div>
  </div>`;

function modeCard(m, big) {
  return `
  <a class="mode-card ${big ? 'is-big' : ''}" href="#/modes/${m.slug}" style="--ac:${m.accent};--ac2:${m.accent2}" data-tilt data-sfx data-reveal>
    <div class="mc-media"><img data-thumb="${m.slug}" alt="Render 3D della modalità ${esc(m.name)}" /><div class="mc-shade"></div></div>
    <div class="mc-glare"></div>
    <div class="mc-top"><span class="mc-idx">${m.index}</span><span class="mc-full">${esc(m.full)}</span></div>
    <div class="mc-body">
      <h3 class="mc-name">${esc(m.name)}</h3>
      <p class="mc-text">${esc(m.short)}</p>
      <span class="mc-cta">Scopri la modalità ${arrow}</span>
    </div>
    <span class="mc-border"></span>
  </a>`;
}

function botCard(b) {
  return `
  <a class="bot-card" href="#/bots/${b.slug}" style="--ac:${b.accent}" data-tilt data-sfx data-reveal>
    <div class="bc-media"><img data-thumb="${b.slug}" alt="Mascotte 3D di ${esc(b.name)}" /></div>
    <div class="bc-body">
      <div class="bc-tags"><span class="tag">${b.code}</span>${statusBadge(b)}</div>
      <h3>${esc(b.name)}</h3>
      <p class="bc-tagline">${esc(b.tagline)}</p>
      <p>${esc(b.short)}</p>
      <ul class="chips">${b.features.slice(0, 4).map(([f]) => `<li>${esc(f)}</li>`).join('')}</ul>
      <span class="mc-cta">Apri la scheda ${arrow}</span>
    </div>
    <span class="mc-border"></span>
  </a>`;
}

const cta = (title = 'Pronto a giocare?', sub = 'L’indirizzo del server viene annunciato sul nostro Discord. Entra nella community e preparati al lancio di LUNAR SYSTEMS.') => `
  <section class="final-cta wrap" data-reveal>
    <div class="fc-inner glass">
      <div class="fc-orb"></div>
      <p class="kicker"><span class="kdot"></span>Pronto al lancio</p>
      <h2 class="h2" data-split>${title}</h2>
      <p class="lead">${sub}</p>
      <div class="btn-row">${playBtn()}${discordBtn()}</div>
    </div>
  </section>`;

/* ===================== HOME ===================== */
function home() {
  return `
  <section class="hero" data-hero>
    <div class="hero-inner wrap">
      <div class="hero-copy">
        <div class="hero-pill" data-hero-in><span class="snowflake" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 2v20M4.9 6.5l14.2 11M4.9 17.5l14.2-11M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </span>Buone Feste <i></i> Network Minecraft italiano</div>
        <h1 class="hero-title" aria-label="${SITE.name}">
          <span class="ht-line"><span class="ht-word" data-chars>LUNAR</span></span>
          <span class="ht-line"><span class="ht-word ht-outline" data-chars>SYSTEMS</span></span>
        </h1>
        <p class="hero-sub" data-hero-in>${SITE.tagline} <span>${SITE.intro}</span></p>
        <div class="btn-row" data-hero-in>
          ${playBtn()}
          ${discordBtn()}
          <a class="btn btn-ghost" href="#/modes" data-sfx><span>EXPLORE MODES</span>${arrow}</a>
        </div>
        <div class="hero-meta" data-hero-in>${ipChip()}${liveStats('hero-live')}</div>
      </div>
    </div>
    <div class="hero-foot wrap" data-hero-in>
      <div class="scroll-cue"><span class="sc-mouse"><i></i></span><span>Scorri per entrare nella scena</span></div>
      <div class="hero-modes">${MODES.map((m) => `<a href="#/modes/${m.slug}" style="--ac:${m.accent}" data-sfx>${m.index} <b>${m.name}</b></a>`).join('')}</div>
    </div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="mq-track">${Array(2).fill(MODES.map((m) => `<span>${m.name}</span><i>✦</i>`).join('')).join('')}</div></div>

  <section class="section wrap" id="modes">
    ${sectionHead('Game Modes', 'Scegli dove<br/>atterrare.', 'Quattro modalità curate, un solo network: dalla sopravvivenza in compagnia al PvP più tecnico. Ognuna con la sua scena 3D e una pagina dedicata.')}
    <div class="modes-grid">${MODES.map((m, i) => modeCard(m, i === 0)).join('')}</div>
  </section>

  <section class="section wrap join">
    ${sectionHead('Come entrare', 'Tre passi<br/>e sei dentro.', 'L’indirizzo arriva dal nostro Discord: il resto si fa in Minecraft.')}
    <div class="steps">
      ${[
        ['01', 'Copia l’IP', 'Lo annunciamo sul nostro Discord. Quando è pubblico, PLAY NOW lo copia negli appunti.'],
        ['02', 'Aggiungi server', 'Apri Minecraft: Multigiocatore, poi “Aggiungi server”.'],
        ['03', 'Gioca', 'Incolla l’IP, entra e scegli la tua modalità.'],
      ].map(([n, t, d]) => `<article class="step glass" data-reveal><span class="step-n">${n}</span><h3>${t}</h3><p>${d}</p></article>`).join('')}
      <article class="ip-card glass" data-reveal>
        <span class="tag">Server address</span>
        <div class="ip-box" data-ipbox></div>
        ${playBtn('btn btn-primary btn-wide')}
      </article>
    </div>
  </section>

  <section class="section wrap">
    <div class="discord-band glass" data-reveal>
      <div class="db-left">
        <p class="kicker"><span class="kdot"></span>La nostra casa</p>
        <h2 class="h2" data-split>Entra nella<br/>community Discord.</h2>
        <p class="lead">Qui annunciamo l’indirizzo del server, organizziamo gli eventi e rispondiamo alle richieste. Contatto diretto con lo staff, tutto in un unico posto.</p>
        <ul class="chips db-chips"><li>Annunci</li><li>Eventi</li><li>Supporto ticket</li></ul>
        <div class="btn-row">${discordBtn('JOIN OUR DISCORD')}<a class="btn btn-ghost" href="#/discord" data-sfx><span>Scopri la community</span>${arrow}</a></div>
      </div>
      <div class="db-right">
        <div class="guild" data-guild>
          <div class="guild-orbit"><span></span><span></span><span></span></div>
          <img class="guild-icon" src="./logo.png" alt="Icona del server Discord Lunar Systems" />
        </div>
        ${liveStats('db-live')}
      </div>
    </div>
  </section>

  <section class="section wrap">
    ${sectionHead('LUNAR SYSTEMS — Bots', 'Strumenti costruiti<br/>in casa.', 'Due bot Discord sviluppati dal team: uno per il supporto, uno per la community.')}
    <div class="bots-grid">${BOTS.map(botCard).join('')}</div>
  </section>
  ${cta()}`;
}

/* ===================== MODES ===================== */
function modes() {
  return `
  <section class="page-hero wrap">
    <p class="kicker" data-hero-in><span class="kdot"></span>Game Modes</p>
    <h1 class="h1" data-split>Scegli il tuo mondo.</h1>
    <p class="lead" data-hero-in>Quattro modalità, un solo network. Dalla sopravvivenza in compagnia al PvP più tecnico: passa il mouse su una modalità per vederla, clicca per entrarci.</p>
  </section>
  <section class="wrap mode-list" data-modelist>
    ${MODES.map((m) => `
      <a class="ml-row" href="#/modes/${m.slug}" style="--ac:${m.accent}" data-sfx data-reveal data-preview="${m.slug}">
        <span class="ml-idx">${m.index}</span>
        <span class="ml-name">${esc(m.name)}</span>
        <span class="ml-desc">${esc(m.kicker)}</span>
        <span class="ml-go">${arrow}</span>
      </a>`).join('')}
    <div class="ml-float" aria-hidden="true"><img alt="" /></div>
  </section>
  <section class="section wrap"><div class="modes-grid">${MODES.map((m) => modeCard(m, false)).join('')}</div></section>
  ${cta('Hai scelto<br/>la tua modalità?')}`;
}

function modeDetail(slug) {
  const i = MODES.findIndex((m) => m.slug === slug); const m = MODES[i]; if (!m) return null;
  const next = MODES[(i + 1) % MODES.length]; const prev = MODES[(i + MODES.length - 1) % MODES.length];
  return `
  <section class="detail-hero wrap" style="--ac:${m.accent};--ac2:${m.accent2}">
    <div class="dh-copy">
      <a class="crumb" href="#/modes" data-sfx data-hero-in>← Game Modes</a>
      <p class="kicker" data-hero-in><span class="kdot"></span>Modalità ${m.index} · ${esc(m.full)}</p>
      <h1 class="h-mode" data-chars>${esc(m.name)}</h1>
      <p class="dh-kicker" data-hero-in>${esc(m.kicker)}</p>
      <p class="lead" data-hero-in>${esc(m.short)}</p>
      <div class="btn-row" data-hero-in>${playBtn()}${discordBtn('JOIN DISCORD')}</div>
    </div>
    <div class="dh-hint" data-hero-in><span></span>Scena 3D interattiva · muovi il mouse</div>
  </section>
  <section class="section wrap" style="--ac:${m.accent}">
    ${sectionHead('Cosa ti aspetta', 'Pronto a giocare<br/>' + esc(m.name) + '?')}
    <div class="pillars four">${m.pillars.map(([t, d], k) => `<article class="pillar glass" data-reveal data-tilt><span class="p-n">0${k + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p><span class="mc-border"></span></article>`).join('')}</div>
    <div class="note glass" data-reveal><span class="tag">Aggiornamenti</span><p>${esc(m.note)}</p>${ext(SITE.discordInvite, 'Segui gli annunci')}</div>
  </section>
  <nav class="pager wrap" aria-label="Altre modalità">
    <a href="#/modes/${prev.slug}" style="--ac:${prev.accent}" data-sfx data-reveal><small>Modalità precedente</small><b>${esc(prev.name)}</b></a>
    <a href="#/modes/${next.slug}" style="--ac:${next.accent}" data-sfx data-reveal class="pg-next"><small>Prossima modalità</small><b>${esc(next.name)}</b></a>
  </nav>`;
}

/* ===================== DISCORD ===================== */
function discord() {
  return `
  <section class="detail-hero wrap" style="--ac:#7c83ff">
    <div class="dh-copy">
      <p class="kicker" data-hero-in><span class="kdot"></span>Discord Community</p>
      <h1 class="h1" data-split>Unisciti alla<br/>community lunare.</h1>
      <p class="lead" data-hero-in>Il Discord ufficiale è il centro di LUNAR SYSTEMS: annunci, supporto via ticket, novità sul network e contatto diretto con lo staff.</p>
      <div class="btn-row" data-hero-in>${discordBtn('JOIN OUR DISCORD', 'btn btn-discord btn-xl')}${ext(SITE.discordAlt, '<span>Invito alternativo</span>')}</div>
      ${liveStats('hero-live')}
    </div>
  </section>
  <section class="section wrap">
    <div class="guild-card glass" data-reveal>
      <div class="gc-banner"></div>
      <div class="gc-row">
        <img class="gc-icon" src="./logo.png" alt="Icona del server" />
        <div><h3 data-guild-name>Lunar Systems</h3><p class="muted">Server Discord ufficiale · invito <code>${SITE.discordCode}</code></p></div>
        ${discordBtn('Entra', 'btn btn-discord')}
      </div>
      <div class="gc-stats" data-live hidden>
        <div><b data-stat="online">—</b><small>Online ora</small></div>
        <div><b data-stat="members">—</b><small>Membri</small></div>
        <div><b data-stat="verify">—</b><small>Livello di verifica</small></div>
      </div>
      <p class="tiny muted">Dati letti in tempo reale dall’API pubblica degli inviti Discord. Nessun numero è stimato o inventato.</p>
    </div>
  </section>
  <section class="section wrap">
    ${sectionHead('Vantaggi', 'Perché entrare.')}
    <div class="pillars four">
      ${[
        ['Annunci ufficiali', 'Lancio, aggiornamenti e novità del network arrivano prima su Discord.'],
        ['Supporto via ticket', 'Assistenza privata con il bot Ticket AI e lo staff.'],
        ['Community', 'Canali per parlare, trovare compagni di squadra e condividere build.'],
        ['Feedback diretto', 'Le tue idee arrivano direttamente a chi costruisce il network.'],
      ].map(([t, d], k) => `<article class="pillar glass" data-reveal data-tilt><span class="p-n">0${k + 1}</span><h3>${t}</h3><p>${d}</p><span class="mc-border"></span></article>`).join('')}
    </div>
  </section>
  ${cta()}`;
}

/* ===================== BOTS ===================== */
function bots() {
  return `
  <section class="detail-hero wrap" style="--ac:#8b7bff">
    <div class="dh-copy">
      <p class="kicker" data-hero-in><span class="kdot"></span>Discord Bots</p>
      <h1 class="h1"><span data-split>LUNAR SYSTEMS</span><span class="h1-sub" data-hero-in>— BOTS</span></h1>
      <p class="lead" data-hero-in>Due bot Discord sviluppati dal team LUNAR SYSTEMS: un sistema di supporto con intelligenza artificiale e il bot ufficiale della community. I link di invito e la documentazione vengono condivisi sul nostro Discord.</p>
      <div class="btn-row" data-hero-in><a class="btn btn-primary" href="#/bots/ticket-ai" data-sfx><span class="btn-shine"></span><span>TICKET AI</span>${arrow}</a><a class="btn btn-ghost" href="#/bots/lunar-bot" data-sfx><span>LUNAR SYSTEMS BOT</span>${arrow}</a></div>
    </div>
  </section>
  <section class="section wrap"><div class="bots-grid">${BOTS.map(botCard).join('')}</div></section>
  ${cta()}`;
}

function ticketDemo(b) {
  const ch = (name, cls = '') => `<li class="dm-ch ${cls}" data-ch="${name}"><span>#</span>${name}</li>`;
  return `
  <section class="section wrap" style="--ac:${b.accent}">
    ${sectionHead('Come funziona', 'Dal pulsante<br/>alla chiusura.', 'Prova il flusso di un ticket in questa simulazione. È un’anteprima illustrativa: non è collegata al bot reale e non invia dati.')}
    <div class="dmock glass" data-reveal data-dmock>
      <aside class="dm-side">
        <div class="dm-guild"><img src="./logo.png" alt="" /><b>LUNAR SYSTEMS</b></div>
        <p class="dm-cat">Community</p>
        <ul>${ch('annunci')}${ch('eventi')}</ul>
        <p class="dm-cat">Supporto</p>
        <ul data-dm-list>${ch('supporto', 'on')}</ul>
      </aside>
      <div class="dm-main">
        <header class="dm-head"><span>#</span><b data-dm-title>supporto</b><span class="dm-badge">Anteprima illustrativa</span></header>
        <div class="dm-feed" data-dm-feed>
          <div class="dm-msg">
            <div class="dm-av" style="--ac:${b.accent}">AI</div>
            <div class="dm-c"><p class="dm-who">Ticket AI <span class="dm-bot">BOT</span></p>
              <div class="dm-embed"><b>Supporto</b><p>Premi «Apri ticket» per contattare il supporto.</p></div>
              <button class="dm-btn" data-dm-open data-sfx>Apri ticket</button>
            </div>
          </div>
        </div>
        <footer class="dm-foot"><span data-dm-hint>Premi «Apri ticket» per iniziare</span><button class="dm-reset" data-dm-reset hidden data-sfx>Ricomincia</button></footer>
      </div>
    </div>
  </section>`;
}

function botDetail(slug) {
  const b = BOTS.find((x) => x.slug === slug); if (!b) return null;
  const isTicket = slug === 'ticket-ai';
  const invite = b.invite
    ? `<a class="btn btn-primary" href="${b.invite}" target="_blank" rel="noopener noreferrer" data-sfx><span class="btn-shine"></span><span>INVITE BOT</span>${arrow}</a>`
    : `<button class="btn btn-primary btn-sub" data-invite="${esc(b.name)}" data-sfx><span class="btn-shine"></span><span class="bs-t"><span>INVITE BOT</span><small>Link in arrivo</small></span>${arrow}</button>`;
  const other = BOTS.find((x) => x.slug !== slug);
  const flow = isTicket
    ? [['Apertura', 'L’utente preme il pulsante del pannello ticket e sceglie la categoria.'], ['Risposta AI', 'Il bot analizza la richiesta e propone una prima risposta.'], ['Presa in carico', 'Lo staff autorizzato prende in carico il ticket e continua la conversazione.'], ['Chiusura e log', 'Il ticket viene chiuso, archiviato e registrato nel canale dei log.']]
    : [['Architettura modulare', 'Ogni funzionalità è un modulo indipendente, attivabile separatamente.'], ['Rilascio progressivo', 'I moduli vengono pubblicati solo quando sono pronti e testati.'], ['Configurazione', 'Ogni modulo avrà impostazioni dedicate per il server.'], ['Annunci', 'Le nuove funzionalità vengono annunciate sul Discord ufficiale.']];
  return `
  <section class="detail-hero wrap" style="--ac:${b.accent}">
    <div class="dh-copy">
      <a class="crumb" href="#/bots" data-sfx data-hero-in>← Bots</a>
      <div class="dh-tags" data-hero-in><span class="kicker"><span class="kdot"></span>${b.code}</span>${statusBadge(b)}</div>
      <h1 class="h-mode" data-chars>${esc(b.name)}</h1>
      <p class="dh-kicker" data-hero-in>${esc(b.tagline)}</p>
      <p class="lead" data-hero-in>${esc(b.short)}</p>
      <div class="btn-row" data-hero-in>${invite}<a class="btn btn-ghost btn-sub" href="#docs" data-scroll="docs" data-sfx><span class="bs-t"><span>DOCUMENTATION</span><small>Link in arrivo · anteprima qui sotto</small></span>${arrow}</a></div>
    </div>
  </section>
  <section class="section wrap" style="--ac:${b.accent}">
    ${sectionHead(isTicket ? 'Funzionalità' : 'Moduli previsti', isTicket ? 'Tutto il supporto,<br/>in un solo bot.' : 'In costruzione,<br/>un modulo alla volta.', isTicket ? '' : 'Questi moduli sono in fase di sviluppo e non sono ancora operativi.')}
    <div class="feat-grid">${b.features.map(([t, d], k) => `<article class="feat glass" data-reveal><span class="f-n">${String(k + 1).padStart(2, '0')}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
  </section>
  ${isTicket ? ticketDemo(b) : ''}
  <section class="section wrap" id="docs" style="--ac:${b.accent}">
    ${sectionHead('Documentation', isTicket ? 'Come funziona un ticket.' : 'Come è progettato.')}
    <ol class="flow">${flow.map(([t, d], k) => `<li class="glass" data-reveal><span>${k + 1}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}</ol>
    <div class="note glass" data-reveal><span class="tag">Sicurezza</span><p>I token dei bot sono conservati esclusivamente lato server e non vengono mai esposti in questo sito. Le azioni dello staff sono soggette ai permessi dei ruoli Discord.</p></div>
  </section>
  <nav class="pager wrap pager-one" aria-label="Altro bot">
    <a href="#/bots/${other.slug}" style="--ac:${other.accent}" data-sfx data-reveal class="pg-next"><small>Prossimo bot</small><b>${esc(other.name)}</b></a>
  </nav>`;
}

/* ===================== ABOUT / FAQ / LEGAL / 404 ===================== */
function about() {
  const values = [
    ['Qualità', 'Ogni modalità viene curata e rifinita prima di arrivare ai giocatori. Niente fretta, niente compromessi.'],
    ['Community', 'Le decisioni partono dall’ascolto dei giocatori su Discord.'],
    ['Innovazione', 'Strumenti e bot sviluppati in casa, pensati per le esigenze reali del network.'],
    ['Sicurezza', 'Regole chiare, anti-cheat e dati trattati con attenzione.'],
  ];
  const steps = [
    ['L’idea', 'Nasce il progetto: un network Minecraft curato nei dettagli.'],
    ['La community', 'Apre il server Discord, punto di ritrovo dei giocatori.'],
    ['Le modalità', 'Prendono forma SMP, Lifesteal, Duels e Crystal PvP.'],
    ['I bot', 'Ticket AI e Lunar Systems Bot entrano in sviluppo.'],
    ['Il lancio', 'Il prossimo passo, annunciato sul nostro Discord.'],
  ];
  return `
  <section class="page-hero wrap">
    <p class="kicker" data-hero-in><span class="kdot"></span>About Us</p>
    <h1 class="h1" data-split>La nostra<br/>missione.</h1>
    <p class="lead" data-hero-in>Pochi compromessi, molta cura, e un team che ascolta chi gioca. LUNAR SYSTEMS è un network Minecraft in costruzione, con modalità curate, strumenti proprietari e una community al centro di ogni decisione.</p>
  </section>
  <section class="section wrap">
    <figure class="manifesto glass" data-reveal>
      <span class="tag">Manifesto</span>
      <blockquote data-split>Costruire un network Minecraft dove qualità, correttezza e community vengono prima di tutto.</blockquote>
      <figcaption>— Il team LUNAR SYSTEMS</figcaption>
    </figure>
  </section>
  <section class="section wrap">
    ${sectionHead('Valori', 'Quello in cui<br/>crediamo.')}
    <div class="pillars four">
      ${values.map(([t, d], k) => `<article class="pillar glass" data-reveal data-tilt><span class="p-n">0${k + 1}</span><h3>${t}</h3><p>${d}</p><span class="mc-border"></span></article>`).join('')}
    </div>
  </section>
  <section class="section wrap">
    ${sectionHead('Percorso', 'Le tappe<br/>del viaggio.')}
    <ol class="timeline">
      ${steps.map(([t, d], k) => `<li class="${k === steps.length - 1 ? 'is-next' : ''}" data-reveal><span class="tl-dot"><i></i></span><span class="tl-n">${String(k + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}
    </ol>
  </section>
  ${cta('Unisciti<br/>all’equipaggio.', 'Segui il progetto da vicino sul nostro Discord.')}`;
}
function faq() {
  return `
  <section class="page-hero wrap">
    <p class="kicker" data-hero-in><span class="kdot"></span>FAQ</p>
    <h1 class="h1" data-split>Domande frequenti.</h1>
    <p class="lead" data-hero-in>Non trovi la risposta? Chiedi sul nostro Discord o apri un ticket.</p>
    <div class="btn-row" data-hero-in style="margin-top:28px">${discordBtn()}</div>
  </section>
  <section class="section wrap faq">
    ${FAQ.map(([q, a]) => `<details class="qa glass" data-reveal><summary data-sfx><span>${esc(q)}</span><i></i></summary><div class="qa-a"><p>${esc(a)}</p></div></details>`).join('')}
  </section>
  ${cta()}`;
}
function legal(kind) {
  const privacy = kind === 'privacy';
  const blocks = privacy
    ? [
        ['Questo sito', 'Il sito non usa cookie, non usa strumenti di tracciamento o analisi e non richiede registrazione. Nel tuo browser (localStorage) salviamo solo le preferenze tecniche: audio attivo/disattivo, neve e modalità prestazioni. Puoi cancellarle in qualsiasi momento dalle impostazioni del browser. I caratteri tipografici sono ospitati direttamente sul sito.'],
        ['Discord API pubblica', 'Per mostrare membri e utenti online, il tuo browser richiede a discord.com i conteggi pubblici del nostro invito. La richiesta va direttamente a Discord, che la tratta secondo la propria informativa; noi non riceviamo i tuoi dati.'],
        ['Dati trattati dai bot', ['ID utente Discord, per associare richieste e ticket.', 'Contenuto dei ticket, cioè i messaggi che scrivi al supporto.', 'Log delle attività, come apertura, assegnazione e chiusura dei ticket e azioni di moderazione.']],
        ['Finalità', ['Fornire supporto e gestire le richieste.', 'Generare risposte assistite dall’AI ai ticket.', 'Moderare la community e far rispettare i Termini.', 'Proteggere il servizio da abusi.']],
        ['Conservazione', 'Conserviamo i dati solo per il tempo necessario alle finalità indicate. I ticket chiusi e i relativi log vengono eliminati o resi anonimi quando non servono più; puoi chiederne la cancellazione anticipata.'],
        ['Sicurezza', ['Connessioni protette tramite HTTPS.', 'Token e credenziali conservati solo lato server, mai nel sito o nel client.', 'Rate limiting e validazione degli input nel backend dei bot.', 'Accesso ai dati limitato allo staff autorizzato.']],
        ['I tuoi diritti (GDPR)', 'Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità dei dati e opporti al trattamento. Hai anche diritto di presentare reclamo all’autorità di controllo competente.'],
        ['Contatti', 'Il sito è gestito dal team LUNAR SYSTEMS. Per qualsiasi richiesta sulla privacy apri un ticket sul nostro server Discord.'],
      ]
    : [
        ['Condotta', ['Rispetta gli altri giocatori e lo staff.', 'Niente insulti, discriminazioni, minacce o spam.', 'Segui le indicazioni dello staff in gioco e su Discord.']],
        ['Account', 'Sei responsabile del tuo account Minecraft e Discord e di ciò che accade tramite essi. Non condividere le credenziali; account usati per violare le regole possono essere sanzionati con avvertimenti, sospensioni o ban. Le contestazioni possono essere presentate tramite ticket.'],
        ['Cheat vietati', 'Sono vietati client modificati che danno vantaggi, hack, macro, sfruttamento di bug e qualsiasi strumento che alteri il gioco in modo scorretto. Le violazioni comportano sanzioni fino al ban permanente.'],
        ['Contenuti', 'Non pubblicare contenuti illegali, offensivi, sessualmente espliciti o che violano diritti altrui. Lo staff può rimuovere contenuti e costruzioni non conformi. Testi, grafiche, modelli 3D e codice del sito sono di proprietà di LUNAR SYSTEMS, salvo dove diversamente indicato.'],
        ['Bot', 'Usa i bot per gli scopi previsti. È vietato abusarne, aggirarne i limiti o tentare di comprometterli. Le funzionalità indicate come in sviluppo potrebbero cambiare o non essere disponibili. Le risposte AI sono un supporto e possono contenere errori: per decisioni importanti fa fede lo staff.'],
        ['Responsabilità', 'I servizi sono offerti così come sono. Facciamo il possibile per garantirne la disponibilità, ma non rispondiamo di interruzioni, perdite di dati di gioco o danni indiretti, nei limiti consentiti dalla legge.'],
        ['Non affiliazione', 'LUNAR SYSTEMS non è affiliato, approvato o collegato a Mojang Studios o Microsoft. Minecraft è un marchio dei rispettivi proprietari.'],
        ['Modifiche', 'Possiamo aggiornare questi termini. Le modifiche rilevanti vengono annunciate sul nostro Discord; continuare a usare i servizi significa accettarle.'],
        ['Contatti', 'Per domande sui termini apri un ticket sul nostro server Discord.'],
      ];
  const body = (d) => Array.isArray(d) ? `<ul class="legal-list">${d.map((x) => `<li>${x}</li>`).join('')}</ul>` : `<p>${d}</p>`;
  return `
  <section class="page-hero wrap">
    <p class="kicker" data-hero-in><span class="kdot"></span>Legal</p>
    <h1 class="h1" data-split>${privacy ? 'Privacy Policy' : 'Terms of Service'}</h1>
    <p class="lead" data-hero-in>${privacy ? 'Quali dati tratta LUNAR SYSTEMS tramite questo sito e i propri bot Discord, e come li proteggiamo.' : 'Usando il sito, il server di gioco, il Discord o i bot di LUNAR SYSTEMS accetti questi termini.'}</p>
    <p class="kicker legal-date" data-hero-in>Ultimo aggiornamento · 11 dicembre 2026</p>
  </section>
  <section class="section wrap legal">
    <aside class="legal-toc glass">${blocks.map(([t], k) => `<a href="#l${k}" data-scroll="l${k}">${String(k + 1).padStart(2, '0')} ${t}</a>`).join('')}</aside>
    <div class="legal-body">${blocks.map(([t, d], k) => `<article id="l${k}" class="glass" data-reveal><h2><span>${String(k + 1).padStart(2, '0')}</span>${t}</h2>${body(d)}</article>`).join('')}</div>
  </section>`;
}
function notFound() {
  return `
  <section class="nf wrap">
    <p class="kicker" data-hero-in><span class="kdot"></span>Errore 404</p>
    <h1 class="nf-code" data-chars>404</h1>
    <p class="lead" data-hero-in>Questa coordinata non esiste nello spazio di LUNAR SYSTEMS. Torna in orbita.</p>
    <div class="btn-row" data-hero-in><a class="btn btn-primary" href="#/" data-sfx><span class="btn-shine"></span><span>Torna alla Home</span>${arrow}</a><a class="btn btn-ghost" href="#/modes" data-sfx><span>Game Modes</span></a></div>
  </section>`;
}

export const ROUTES = {
  '/': { title: 'Home', render: home, label: 'Home', idx: '00' },
  '/modes': { title: 'Game Modes', render: modes, label: 'Game Modes', idx: '01' },
  '/discord': { title: 'Discord Community', render: discord, label: 'Discord', idx: '02' },
  '/bots': { title: 'Bots', render: bots, label: 'Bots', idx: '03' },
  '/about': { title: 'About Us', render: about, label: 'About', idx: '04' },
  '/faq': { title: 'FAQ', render: faq, label: 'FAQ', idx: '05' },
  '/privacy': { title: 'Privacy Policy', render: () => legal('privacy'), label: 'Privacy', idx: '06' },
  '/terms': { title: 'Terms of Service', render: () => legal('terms'), label: 'Terms', idx: '07' },
};

export function resolve(path) {
  if (ROUTES[path]) return { ...ROUTES[path], path };
  const [a, b] = path.split('/').filter(Boolean);
  if (a === 'modes' && b) { const m = MODES.find((x) => x.slug === b); if (m) return { title: m.name, render: () => modeDetail(b), label: m.name, idx: m.index, path, accent: m.accent }; }
  if (a === 'bots' && b) { const x = BOTS.find((y) => y.slug === b); if (x) return { title: x.name, render: () => botDetail(b), label: x.name, idx: x.code.replace('BOT ', ''), path, accent: x.accent }; }
  return { title: '404', render: notFound, label: 'Lost in space', idx: '404', path: '/404' };
}
