const el = (id) => document.getElementById(id);

const LEGACY_MAIN_KEY = 'iceShot-v1-1212';
const LEGACY_TREE_KEY = 'iceTree_100_12_dec';
const PROFILES_KEY = 'iceShot-profiles-v2';

function makeEmptyState() {
  const B = window.PoE2.build;
  return {
    lvl: 1,
    done: {},
    spirit: 0,
    active: [],
    dist: 'far',
    boss: false,
    guide: {
      act: 0,
      pos: [0, 0, 0, 0, 0, 0],
      marks: {},
      topic: 'camp',
      bench: 'skills',
      history: null,
    },
    walk: {
      mode: 'auto',
      gem: 1,
      levels: B.skills.map((s, i) => (i === 0 ? 1 : 0)),
      sup: B.earlySupports.map(() => false),
      undo: null,
      alt: -1,
      follow: true,
      tier: 1,
      links: {},
    },
    endgame: {},
    gear: { str: 0, dex: 0, int: 0, fire: 0, cold: 0, light: 0, chaos: 0 },
    tattoos: ['none', 'none', 'none'],
    wardrobe: {},
    hud: false,
  };
}

function makeEmptyTree() {
  return {
    m: 0,
    d: [0, 0],
    i: [1, 1],
    taken: [[], []],
    attrChoices: {},
  };
}

function range1(n) {
  const out = [];
  for (let k = 1; k <= n; k++) out.push(k);
  return out;
}

function normalizeTree(raw) {
  const t = Object.assign(makeEmptyTree(), raw || {});
  t.m = t.m === 1 ? 1 : 0;
  t.d = [
    Math.max(0, Math.min(123, Math.floor(+t.d?.[0]) || 0)),
    Math.max(0, Math.min(8, Math.floor(+t.d?.[1]) || 0)),
  ];
  t.i = [
    Math.max(1, Math.min(123, Math.floor(+t.i?.[0]) || 1)),
    Math.max(1, Math.min(8, Math.floor(+t.i?.[1]) || 1)),
  ];
  const maxes = [123, 8];
  if (Array.isArray(raw?.taken) && raw.taken.length === 2) {
    t.taken = [0, 1].map((m) =>
      [...new Set((raw.taken[m] || []).filter((x) => Number.isInteger(x) && x >= 1 && x <= maxes[m]))].sort(
        (a, b) => a - b,
      ),
    );
  } else {
    t.taken = [range1(t.d[0]), range1(t.d[1])];
  }
  t.d = [t.taken[0].length, t.taken[1].length];
  t.attrChoices = {};
  if (raw?.attrChoices && typeof raw.attrChoices === 'object') {
    for (const [k, v] of Object.entries(raw.attrChoices)) {
      if (/^\d+$/.test(k) && ['Strength', 'Dexterity', 'Intelligence'].includes(v)) {
        t.attrChoices[k] = v;
      }
    }
  }
  return t;
}

function normalizeState(raw) {
  const B = window.PoE2.build;
  const base = makeEmptyState();
  const s = Object.assign(base, raw || {});
  s.lvl = Math.max(1, Math.min(100, Math.floor(+s.lvl) || 1));
  s.spirit = Math.max(0, Math.min(999, Math.floor(+s.spirit) || 0));
  s.dist = ['far', 'near', 'mix'].includes(s.dist) ? s.dist : 'far';
  s.boss = !!s.boss;
  s.hud = !!s.hud;
  s.done = s.done && typeof s.done === 'object' ? Object.assign({}, s.done) : {};
  s.active = Array.isArray(s.active)
    ? [...new Set(s.active.filter((x) => Number.isInteger(x) && x >= 0 && x < B.spiritSkills.length))]
    : [];
  s.guide = Object.assign(makeEmptyState().guide, raw?.guide || {});
  s.guide.act = Math.max(0, Math.min(5, Math.floor(+s.guide.act) || 0));
  if (!Array.isArray(s.guide.pos) || s.guide.pos.length !== 6) s.guide.pos = [0, 0, 0, 0, 0, 0];
  s.guide.pos = s.guide.pos.map((p, idx) => Math.max(0, Math.min(B.acts[idx].length - 1, Math.floor(+p) || 0)));
  if (!Object.hasOwn(B.topics, s.guide.topic)) s.guide.topic = 'camp';
  if (!Object.hasOwn(B.topics, s.guide.bench) || s.guide.bench === 'camp') s.guide.bench = 'skills';
  s.guide.marks = s.guide.marks && typeof s.guide.marks === 'object' ? Object.assign({}, s.guide.marks) : {};
  s.guide.history = null;

  s.walk = Object.assign(makeEmptyState().walk, raw?.walk || {});
  s.walk.mode = ['auto', 'light', 'ice'].includes(s.walk.mode) ? s.walk.mode : 'auto';
  s.walk.gem = Math.max(1, Math.min(20, Math.floor(+s.walk.gem) || 1));
  s.walk.tier = Math.max(1, Math.min(5, Math.floor(+s.walk.tier) || 1));
  s.walk.alt = Number.isInteger(s.walk.alt) ? s.walk.alt : -1;
  s.walk.follow = s.walk.follow !== undefined ? !!s.walk.follow : true;
  s.walk.levels = B.skills.map((sk, i) => {
    const v = Math.floor(+(s.walk.levels?.[i] || 0));
    return v === 0 ? 0 : Math.max(sk.minGem, Math.min(20, v));
  });
  s.walk.sup = B.earlySupports.map((_, i) => !!s.walk.sup?.[i]);
  s.walk.undo = Array.isArray(s.walk.undo)
    ? B.skills.map((sk, i) => {
        const v = Math.floor(+(s.walk.undo[i] || 0));
        return v === 0 ? 0 : Math.max(sk.minGem, Math.min(20, v));
      })
    : null;
  s.walk.links = s.walk.links && typeof s.walk.links === 'object' ? Object.assign({}, s.walk.links) : {};

  s.endgame = s.endgame && typeof s.endgame === 'object' ? Object.assign({}, s.endgame) : {};
  const g = Object.assign({ str: 0, dex: 0, int: 0, fire: 0, cold: 0, light: 0, chaos: 0 }, raw?.gear || {});
  for (const k of Object.keys(g)) g[k] = Math.max(-200, Math.min(999, Math.floor(+g[k]) || 0));
  s.gear = g;

  const validTats = new Set(B.tattoosList.map((t) => t.id));
  s.tattoos = [0, 1, 2].map((i) => (validTats.has(raw?.tattoos?.[i]) ? raw.tattoos[i] : 'none'));
  s.wardrobe = {};
  if (raw?.wardrobe && typeof raw.wardrobe === 'object' && !Array.isArray(raw.wardrobe)) {
    for (const [k, v] of Object.entries(raw.wardrobe)) {
      if (/^[a-zA-Z0-9]{2,16}$/.test(k) && typeof v === 'string' && v.trim()) {
        s.wardrobe[k] = v.slice(0, 2500);
      }
    }
  }
  return s;
}

let local = true;
let profileStore = null;

function loadProfiles() {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.list) && parsed.list.length) {
        return parsed;
      }
    }
  } catch {
    local = false;
  }
  // Migrate seamlessly from legacy v1 storage if present
  let legacyMain = null;
  let legacyTree = null;
  try {
    const rm = localStorage.getItem(LEGACY_MAIN_KEY);
    const rt = localStorage.getItem(LEGACY_TREE_KEY);
    if (rm) legacyMain = JSON.parse(rm);
    if (rt) legacyTree = JSON.parse(rt);
  } catch {
    local = false;
  }
  const st = normalizeState(legacyMain);
  const tr = normalizeTree(legacyTree);
  if (!legacyMain?.guide && st.lvl > 1) {
    st.guide.act = [1, 16, 33, 46, 54, 61].findLastIndex((n) => n <= st.lvl);
  }
  // Legacy support migration
  if (legacyMain && !legacyMain.walk?.links && Array.isArray(st.walk.sup)) {
    window.PoE2.build.earlySupports.forEach((sup, idx) => {
      if (sup.syncKey && st.walk.sup[idx]) st.walk.links[sup.syncKey] = true;
    });
  }
  return {
    activeId: 'default',
    list: [{ id: 'default', name: 'Основной персонаж', state: st, tree: tr }],
  };
}

profileStore = loadProfiles();
function getActiveProfile() {
  return profileStore.list.find((p) => p.id === profileStore.activeId) || profileStore.list[0];
}

let activeProfile = getActiveProfile();
const state = normalizeState(activeProfile.state);
const c = state.guide;
const w = state.walk;
const treeApi = {
  ss: normalizeTree(activeProfile.tree),
  ready: false,
  render() {},
  getTakenSet(m = 0) {
    return new Set(this.ss.taken[m] || []);
  },
  isTaken(m, step) {
    return (this.ss.taken[m] || []).includes(step);
  },
  nextUntaken(m = 0) {
    const max = m === 0 ? 123 : 8;
    const set = this.getTakenSet(m);
    for (let k = 1; k <= max; k++) if (!set.has(k)) return k;
    return max + 1;
  },
};

let running = false;
let lastSavedSnapshot = '';
let saveQueued = false;

function writeStorageNow() {
  activeProfile.state = state;
  activeProfile.tree = treeApi.ss;
  const payload = JSON.stringify(profileStore);
  if (payload !== lastSavedSnapshot) {
    try {
      localStorage.setItem(PROFILES_KEY, payload);
      // Keep legacy keys updated for default profile so downgrading never loses progress
      if (activeProfile.id === 'default') {
        localStorage.setItem(LEGACY_MAIN_KEY, JSON.stringify(state));
        localStorage.setItem(LEGACY_TREE_KEY, JSON.stringify(treeApi.ss));
      }
      lastSavedSnapshot = payload;
    } catch {
      local = false;
    }
  }
  const saveTop = el('saveTop');
  if (saveTop) {
    saveTop.textContent = local ? 'Сохранено локально' : 'Скачай прогресс до закрытия';
    saveTop.classList.toggle('warnSave', !local);
  }
  const savedFoot = el('saved');
  if (savedFoot) {
    savedFoot.textContent = local
      ? 'Прогресс хранится в этом браузере. Перед переносом скачай JSON.'
      : 'Локальное хранение недоступно. Скачай прогресс до закрытия.';
  }
  const pill = el('profileName');
  if (pill) pill.textContent = activeProfile.name;
}

function persist() {
  if (!running) return;
  if (saveQueued) return;
  saveQueued = true;
  queueMicrotask(() => {
    saveQueued = false;
    writeStorageNow();
    if (typeof quick === 'function' && window.PoE2.topic === 'camp') quick();
  });
}

function applyLoadedState(newState, newTree) {
  const s = normalizeState(newState);
  const t = normalizeTree(newTree);
  Object.assign(c, s.guide);
  Object.assign(w, s.walk);
  Object.assign(state, s, { guide: c, walk: w });
  Object.assign(treeApi.ss, t);
  activeProfile.state = state;
  activeProfile.tree = treeApi.ss;
}

function readSave(raw) {
  const B = window.PoE2.build;
  const doc = JSON.parse(raw);
  const must = (test) => {
    if (!test) throw Error('invalid');
  };
  const num = (n, max, min = 0) => {
    must(Number.isInteger(n) && n >= min && n <= max);
    return n;
  };
  const bool = (n) => {
    must(typeof n === 'boolean');
    return n;
  };
  const one = (n, list) => {
    must(list.includes(n));
    return n;
  };
  const flags = (v, re) => {
    const o = {};
    must(v && typeof v === 'object' && !Array.isArray(v));
    for (const [k, n] of Object.entries(v)) {
      must(re.test(k));
      o[k] = bool(n);
    }
    return o;
  };

  must(doc && doc.type === 'IceShotCampaign' && (doc.version === 1 || doc.version === 2));
  const d = doc.state;
  const g = d.guide;
  const a = d.walk;
  const b = doc.tree;

  must(
    Array.isArray(g.pos) &&
      g.pos.length === 6 &&
      Array.isArray(a.sup) &&
      a.sup.length === 5 &&
      Array.isArray(d.active) &&
      new Set(d.active).size === d.active.length,
  );

  function levels(v) {
    must(Array.isArray(v) && v.length === B.skills.length);
    return v.map((n, i) => (n === 0 ? 0 : num(n, 20, B.skills[i].minGem)));
  }

  const validTopics = Object.keys(B.topics);
  const guide = {
    act: num(g.act, 5),
    pos: g.pos.map((p, i) => num(p, B.acts[i].length - 1)),
    marks: flags(g.marks, /^[0-5]-\d{1,2}$/),
    topic: one(g.topic, validTopics),
    bench: one(g.bench, validTopics.slice(1)),
    history: null,
  };

  const walk = {
    mode: one(a.mode, ['light', 'auto', 'ice']),
    gem: num(a.gem, 20, 1),
    levels: levels(a.levels),
    sup: a.sup.map(bool),
    undo: a.undo ? levels(a.undo) : null,
    alt: num(a.alt, 9, -1),
    follow: bool(a.follow),
    tier: num(a.tier, 5, 1),
    links: flags(a.links, /^[1-5]-\d{1,2}$/),
  };

  const data = normalizeState({
    lvl: num(d.lvl, 100, 1),
    done: flags(d.done || {}, /^\d-\d$/),
    spirit: num(d.spirit, 999),
    active: d.active.map((x) => num(x, B.spiritSkills.length - 1)),
    dist: one(d.dist, ['far', 'near', 'mix']),
    boss: bool(d.boss),
    guide,
    walk,
    endgame: d.endgame || {},
    gear: d.gear || {},
    tattoos: d.tattoos || ['none', 'none', 'none'],
    wardrobe: d.wardrobe || {},
    hud: !!d.hud,
  });

  const tree = normalizeTree({
    m: num(b.m, 1),
    d: [num(b.d[0], 123), num(b.d[1], 8)],
    i: [num(b.i[0], 123, 1), num(b.i[1], 8, 1)],
    taken: b.taken,
    attrChoices: b.attrChoices,
  });

  return { data, tree, profileName: typeof doc.profileName === 'string' ? doc.profileName.slice(0, 40) : null };
}

function notice(s) {
  if (typeof toggleMenu === 'function') toggleMenu(false);
  if (s) window.scrollTo(0, 0);
  const box = el('notice');
  if (box) {
    box.hidden = !s;
    box.textContent = s;
  }
}

function exportSave() {
  const data = JSON.stringify(
    {
      type: 'IceShotCampaign',
      version: 2,
      profileName: activeProfile.name,
      state,
      tree: treeApi.ss,
    },
    null,
    2,
  );
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
  a.download =
    'IceShot-Act' +
    (c.act + 1) +
    '-Lv' +
    state.lvl +
    '-' +
    new Date().toISOString().replace(/\D/g, '').slice(0, 14) +
    '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
  notice(
    'Если браузер разрешил скачивание, файл ' +
      a.download +
      ' появится в загрузках. В другой копии памятки нажми «Загрузить прогресс».',
  );
}

function switchProfile(id) {
  const target = profileStore.list.find((p) => p.id === id);
  if (!target) return;
  writeStorageNow();
  profileStore.activeId = target.id;
  activeProfile = target;
  applyLoadedState(target.state, target.tree);
  if (typeof window.PoE2.syncAllUI === 'function') window.PoE2.syncAllUI();
  writeStorageNow();
}

function createProfile(name) {
  writeStorageNow();
  const clean = (name || '').trim().slice(0, 32) || 'Персонаж ' + (profileStore.list.length + 1);
  const id = 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const entry = { id, name: clean, state: makeEmptyState(), tree: makeEmptyTree() };
  profileStore.list.push(entry);
  switchProfile(id);
  return entry;
}

function renameProfile(id, name) {
  const p = profileStore.list.find((x) => x.id === id);
  if (!p) return;
  const clean = (name || '').trim().slice(0, 32);
  if (clean) {
    p.name = clean;
    writeStorageNow();
  }
}

function deleteProfile(id) {
  if (profileStore.list.length <= 1) return false;
  const idx = profileStore.list.findIndex((x) => x.id === id);
  if (idx < 0) return false;
  profileStore.list.splice(idx, 1);
  if (profileStore.activeId === id) {
    profileStore.activeId = profileStore.list[0].id;
    activeProfile = profileStore.list[0];
    applyLoadedState(activeProfile.state, activeProfile.tree);
    if (typeof window.PoE2.syncAllUI === 'function') window.PoE2.syncAllUI();
  }
  writeStorageNow();
  return true;
}

function resetCurrentProfile() {
  applyLoadedState(makeEmptyState(), makeEmptyTree());
  if (typeof window.PoE2.syncAllUI === 'function') window.PoE2.syncAllUI();
  writeStorageNow();
  notice('Прогресс профиля «' + activeProfile.name + '» сброшен к Act 1, Level 1.');
}

window.PoE2.storage = {
  state,
  c,
  w,
  treeApi,
  profileStore,
  getActiveProfile,
  persist,
  writeStorageNow,
  readSave,
  applyLoadedState,
  exportSave,
  switchProfile,
  createProfile,
  renameProfile,
  deleteProfile,
  resetCurrentProfile,
  notice,
};
