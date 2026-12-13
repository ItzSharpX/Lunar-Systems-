// ============================================================
//  LUNAR SYSTEMS — CONTENUTI MODIFICABILI
//  Modifica qui testi, link e dati. Nessuna statistica è inventata:
//  i numeri Discord vengono letti in tempo reale dall'API pubblica.
// ============================================================

export const SITE = {
  name: 'LUNAR SYSTEMS',
  tagline: 'La tua prossima esperienza Minecraft.',
  // Inserisci l'IP quando il server è pubblico (es. 'play.lunarsystems.it').
  // Se vuoto, il sito mostra un invito a seguire l'annuncio su Discord.
  serverIp: '',
  javaVersion: '',
  discordInvite: 'https://discord.gg/DaaJMkDbbg',
  discordAlt: 'https://dsc.gg/lunarsytems',
  discordCode: 'DaaJMkDbbg',
  season: 'Winter Season',
  // Testo descrittivo breve (hero, footer).
  intro: 'SMP, Lifesteal, Duels e Crystal PvP in un solo network.',
};

export const MODES = [
  {
    slug: 'smp',
    name: 'SMP',
    full: 'Survival Multiplayer',
    index: '01',
    accent: '#5eead4',
    accent2: '#22c55e',
    kicker: 'Costruisci. Esplora. Sopravvivi insieme.',
    short:
      'Il survival classico, condiviso. Un mondo persistente dove la community costruisce, commercia e lascia il segno.',
    pillars: [
      ['Mondo persistente', 'Un mondo condiviso che cresce con i giocatori.'],
      ['Community', 'Collabora, fonda insediamenti e crea alleanze.'],
      ['Progressione', 'Raccogli risorse, crafta e migliora il tuo equipaggiamento.'],
      ['Eventi', 'Iniziative annunciate sul nostro Discord.'],
    ],
    note: 'Regole, plugin e caratteristiche specifiche verranno pubblicate sul Discord ufficiale.',
  },
  {
    slug: 'lifesteal',
    name: 'LIFESTEAL',
    full: 'Lifesteal SMP',
    index: '02',
    accent: '#ff3b4e',
    accent2: '#7f1d1d',
    kicker: 'Ogni cuore conta. Ogni scontro pesa.',
    short:
      'Survival ad alta tensione: sconfiggi un avversario e prendi uno dei suoi cuori. Perdili tutti e la partita cambia.',
    pillars: [
      ['Cuori in palio', 'Ogni uccisione aggiunge un cuore, ogni morte lo toglie.'],
      ['Tensione costante', 'Ogni scontro può cambiare la classifica.'],
      ['Strategia', 'Scegli quando combattere e quando ritirarti.'],
      ['Eventi', 'Iniziative annunciate sul nostro Discord.'],
    ],
    note: 'Valori, limiti e regole specifiche saranno definiti dallo staff e annunciati su Discord.',
  },
  {
    slug: 'duels',
    name: 'DUELS',
    full: 'Competitive Duels',
    index: '03',
    accent: '#ffc857',
    accent2: '#f97316',
    kicker: 'Uno contro uno. Solo abilità.',
    short:
      'Scontri diretti in arena, a parità di condizioni. Reazione, mira e controllo del movimento decidono chi vince.',
    pillars: [
      ['Sfide 1v1', 'Uno contro uno, senza scuse.'],
      ['Competizione', 'Metti alla prova abilità e riflessi.'],
      ['Partite rapide', 'Entra, combatti, rigioca.'],
      ['Tornei', 'Annunci e iscrizioni sul nostro Discord.'],
    ],
    note: 'Kit, arene e sistemi di classifica verranno annunciati dallo staff.',
  },
  {
    slug: 'crystal-pvp',
    name: 'CRYSTAL PVP',
    full: 'End Crystal PvP',
    index: '04',
    accent: '#d58cff',
    accent2: '#38bdf8',
    kicker: 'Velocità, precisione, esplosioni.',
    short:
      'Il PvP moderno con End Crystal, obsidian e respawn anchor. Il formato più tecnico e veloce del combattimento Minecraft.',
    pillars: [
      ['End Crystal', 'Il cuore del combattimento esplosivo.'],
      ['Velocità', 'Ogni frazione di secondo conta.'],
      ['Precisione', 'Posizionamento e mira fanno la differenza.'],
      ['Sfide', 'Annunci e iscrizioni sul nostro Discord.'],
    ],
    note: 'Kit, versione consigliata e regolamento saranno pubblicati sul Discord ufficiale.',
  },
];

export const BOTS = [
  {
    slug: 'ticket-ai',
    code: 'BOT 01',
    name: 'TICKET AI',
    accent: '#8b7bff',
    status: 'Stato: non verificato',
    tagline: 'Sistema di supporto Discord avanzato',
    short:
      'Un sistema di assistenza avanzato per Discord: ticket con pulsanti, risposte assistite dall’AI e strumenti completi per lo staff.',
    features: [
      ['Sistema ticket', 'Canali privati dedicati a ogni richiesta.'],
      ['Creazione tramite pulsanti', 'Apertura immediata con un clic, senza comandi.'],
      ['Gestione richieste', 'Categorie e smistamento delle richieste degli utenti.'],
      ['Risposte AI', 'Prime risposte generate dall’intelligenza artificiale.'],
      ['Assistenza automatizzata', 'Supporto immediato sulle domande frequenti.'],
      ['Gestione staff', 'Presa in carico e assegnazione dei ticket.'],
      ['Log attività', 'Storico e transcript delle conversazioni.'],
      ['Chiusura ticket', 'Flusso di chiusura con archiviazione.'],
      ['Configurazione', 'Impostazioni personalizzabili per il server.'],
      ['Permessi', 'Controllo granulare di ruoli e accessi.'],
    ],
    // Inserisci il link OAuth2 di invito quando pubblico.
    invite: '',
  },
  {
    slug: 'lunar-bot',
    code: 'BOT 02',
    name: 'LUNAR SYSTEMS BOT',
    accent: '#5ad1ff',
    status: 'In sviluppo',
    tagline: 'Il bot ufficiale della community',
    short:
      'Il bot ufficiale del network, progettato in modo modulare. Le funzionalità vengono rilasciate per moduli man mano che sono pronte.',
    features: [
      ['Moderazione', 'Strumenti per mantenere il server sicuro.'],
      ['Comandi personalizzati', 'Comandi su misura per la community.'],
      ['Automazioni', 'Azioni ripetitive gestite in automatico.'],
      ['Gestione community', 'Ruoli, benvenuti e organizzazione.'],
      ['Notifiche', 'Avvisi su annunci ed eventi.'],
      ['Funzionalità aggiuntive', 'Nuovi strumenti in arrivo.'],
    ],
    invite: '',
  },
];

export const FAQ = [
  ['Come entro nel server?', 'L’indirizzo del server viene annunciato sul nostro Discord. Entra nel server Discord per riceverlo appena è disponibile; poi usa il pulsante PLAY NOW per copiarlo.'],
  ['Versioni supportate?', 'Le versioni di Minecraft supportate vengono comunicate sul nostro Discord insieme all’indirizzo del server.'],
  ['È gratuito?', 'Ogni informazione su accesso ed eventuali contenuti opzionali viene pubblicata sul nostro Discord. Chiedi pure allo staff tramite ticket.'],
  ['Quali modalità sono previste?', 'SMP, Lifesteal, Duels e Crystal PvP. Ogni modalità ha una pagina dedicata.'],
  ['Come apro un ticket?', 'Sul nostro Discord, nel canale dedicato al supporto: premi il pulsante per creare un ticket e descrivi la tua richiesta.'],
  ['Come segnalo un giocatore?', 'Apri un ticket sul Discord indicando nome del giocatore, modalità e, se possibile, prove come screenshot o video.'],
  ['Come entro nello staff?', 'Eventuali candidature vengono annunciate sul nostro Discord. Tieni d’occhio il canale annunci.'],
  ['Il sito usa cookie o tracciamento?', 'No. Il sito salva solo preferenze locali (audio, neve, prestazioni) nel tuo browser. Nessun tracker, nessun cookie di profilazione.'],
  ['Il sito usa suoni?', 'Sì, ma solo se li attivi: il sito parte senza audio. I suoni sono generati dal browser e si disattivano con lo stesso pulsante nella barra in alto. La preferenza viene ricordata.'],
  ['Il mio dispositivo è lento, cosa faccio?', 'Attiva la modalità prestazioni dal pulsante in basso: riduce particelle e qualità 3D. Il sito rispetta anche la preferenza di sistema “riduci animazioni”.'],
  ['I numeri del Discord sono reali?', 'Sì. Membri e utenti online vengono letti in tempo reale dall’API pubblica di Discord. Se la lettura fallisce, i numeri non vengono mostrati.'],
  ['Affiliato con Mojang?', 'No. LUNAR SYSTEMS non è affiliato con Mojang Studios o Microsoft. Minecraft è un marchio dei rispettivi proprietari.'],
];
