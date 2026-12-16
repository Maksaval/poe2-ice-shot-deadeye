window.PoE2 = window.PoE2 || {};

const paths = {
  camp: 'M10 4 3 2v17l7 3 5-3 6 2V5l-6-2-5 2Zm0 1v16m5-18v16',
  skills: 'M3 9 7 4h10l4 5-9 12ZM3 9h18M7 4l5 17 5-17M9 9l3-5 3 5',
  supports: 'm12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5V15',
  spiritPage:
    'M13 2c3 6-3 7 1 11 3-1 4-4 4-6 6 8 1 15-6 15-5 0-9-4-8-10 1-3 3-5 5-6-1 4 0 6 1 6 0-4 4-5 3-10ZM10 21c-2-2-1-5 1-7 0 2 3 2 3 5l-1 2',
  atlas:
    'M11 5a2 2 0 1 0 0-.1M5 16a2 2 0 1 0 0-.1m12 0a2 2 0 1 0 0-.1M10 12a3 3 0 1 0 0-.1m3-3V7m-2 7-2 1m6-1 2 1M7 18l5 4 6-4M5 6l-2 5m16-5 2 5',
  weapon: 'M3 3c10 0 18 8 18 18L3 3ZM3 21 21 3m-5 0h5v5M3 18l3 3',
  armour: 'M12 2 3 6v6c0 5 5 8 9 10 4-2 9-5 9-10V6ZM12 3v18M4 7l8 4 8-4',
  flasks: 'M8 3h8m-7 0v6L4 16q-2 5 3 5h10q5 0 3-5l-5-7V3M7 13l10 1M8 6h8',
  craft: 'M14 4 4 14l6 6 10-10ZM7 11l6 6M15 3l6 6M3 21h6',
  loot: 'M3 9l2-4h14l2 4v10H3V9Zm0 2h18m-11 0h4v4h-4Z',
  combat:
    'M4 3h4l12 14-3 3L4 7ZM15 21l6-6M20 20l2 2M20 3h-4l-3 4m7-4v4l-4 4M8 12l-5 5 4 4 5-6M2 15l7 7M2 22l3-3',
  tools: 'M4 4h16v16H4ZM8 8h8M8 12h3M13 12h3M8 16h3M13 16h3',
  endgame: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 4 3 6-3 6-3-6Zm-8 6h16',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  upload: 'M12 16V3M7 8l5-5 5 5M4 16v4h16v-4',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.5',
  right: 'm9 6 6 6-6 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  check: 'm4 12 5 5L20 6',
  undo: 'M4 10h11a6 6 0 0 1 0 12h-4M4 10l6-6m-6 6 6 6',
  skip: 'M4 5l10 7-10 7ZM19 5v14',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  reward: 'M3 10 5 5h14l2 5v10H3Zm0 2h7m4 0h7M8 5v6M16 5v6m-6 0h4v4h-4Z',
  list: 'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2q0-6 8-6t8 6v2',
  users: 'M15 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0ZM3 20v-1.5c0-4 4-5.5 8.5-5.5s8.5 1.5 8.5 5.5V20M18 5a3 3 0 0 1 0 6',
  menu: 'M3 6h18M3 12h18M3 18h18',
  close: 'm6 6 12 12M18 6 6 18',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-4.35-4.35',
  keyboard: 'M2 6h20v12H2ZM6 10h1m3 0h1m3 0h1m3 0h1M6 14h12',
  hud: 'M3 4h18v16H3ZM3 9h18M9 9v11',
  reset: 'M4 12a8 8 0 1 0 2.3-5.6L4 9m0-5v5h5',
  zoomIn: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-4.35-4.35M11 8v6M8 11h6',
  zoomOut: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-4.35-4.35M8 11h6',
  center: 'M12 2v4m0 12v4M2 12h4m12 0h4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  copy: 'M8 8h11v12H8ZM5 16H4V4h11v1',
  warn: 'M12 3 2 20h20ZM12 9v5m0 3v.5',
  shield: 'M12 2 4 5v6c0 5.5 3.4 9.7 8 11 4.6-1.3 8-5.5 8-11V5Z',
  trash: 'M4 6h16M9 6V4h6v2m-8 0 1 14h8l1-14M10 10v6m4-6v6',
  plus: 'M12 5v14M5 12h14',
  spark: 'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z',
};

function icon(id) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id] || paths.info}"/></svg>`;
}

function jewel(name) {
  const palette = {
    skills: ['#85e8ff', '#1a99cf', '#164fa2'],
    supports: ['#c6b9ff', '#976ce1', '#473492'],
    spiritPage: ['#a2ffdb', '#2dbd94', '#0f5a58'],
    atlas: ['#ffde94', '#c48946', '#754223'],
    tools: ['#ffb894', '#d96b43', '#6e2c1a'],
  };
  const [light, mid, dark] = palette[name] || palette.skills;
  return `<svg viewBox="0 0 48 48" class="jewel" aria-hidden="true"><defs><linearGradient id="${name}g" x2="0.65" y2="1"><stop stop-color="${light}"/><stop offset=".54" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs><path d="M24 1 42 11 44 32 24 47 4 32 6 11Z" fill="${dark}" fill-opacity=".33" stroke="${light}" stroke-opacity=".42"/><path fill="url(#${name}g)" d="M24 4 40 13 41 31 24 44 7 31 8 13Z"/><path d="m24 4 6 7 10 2-16 12L8 13l10-2Z" fill="white" opacity=".34"/><path d="M24 44-9-10-8-3 7-11 10 5 10-5 7 11-8 3Z" fill="${dark}" opacity=".77"/><path d="m24 9 12 8-1 13-11 9-11-9-1-13Z" stroke="${light}" fill="${dark}"/><path transform="translate(12 12)" d="${paths[name] || paths.skills}" stroke="${light}" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/><path fill="${light}" d="m8 13 9-5 2 2-6 4-3 7Zm17 30 9-8 5-3-5 1Z"/></svg>`;
}

window.PoE2.icons = { paths, icon, jewel };
