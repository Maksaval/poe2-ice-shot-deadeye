const B = window.PoE2.build;
let idx = 0;
let stageIdx = 0;

function skillLv(id) {
  return w.levels[B.skillIndexById[id]] || 0;
}

function updateSpirit() {
  const used = state.active.reduce((n, i) => n + (B.spiritSkills[i]?.cost || 0), 0);
  const r = state.spirit - used;
  const bal = el('balance');
  if (bal) {
    bal.textContent = r < 0 ? 'Не хватает ' + -r : 'Остаток ' + r;
    bal.style.color = r < 0 ? '#ffab8f' : '#8de6e0';
  }
  persist();
}

function initSpiritControls() {
  const spInput = el('spirit');
  if (spInput) {
    spInput.value = state.spirit;
    spInput.oninput = () => {
      state.spirit = Math.max(0, Math.min(999, Math.floor(Number(spInput.value) || 0)));
      updateSpirit();
    };
  }
  const container = el('spells');
  if (container) {
    container.innerHTML = '';
    B.spiritSkills.forEach((sp, i) => {
      const l = document.createElement('label');
      const reqParts = [`Lv ${sp.reqLvl}`, `Gem ${sp.gemLvl}`];
      if (sp.reqDex) reqParts.push(`${sp.reqDex} Dex`);
      if (sp.reqInt) reqParts.push(`${sp.reqInt} Int`);
      l.innerHTML =
        `<span><input type="checkbox"> <b>${sp.name}</b><br><small style="margin-left:24px">${reqParts.join(' · ')} — ${sp.note}</small></span>` +
        `<span class="badge">${sp.cost} Spirit</span>`;
      const box = l.querySelector('input');
      box.checked = state.active.includes(i);
      box.onchange = () => {
        state.active = box.checked ? [...new Set(state.active.concat(i))] : state.active.filter((x) => x !== i);
        updateSpirit();
      };
      container.append(l);
    });
  }
}

const table = (id, rows) => {
  const target = el(id);
  if (target) target.innerHTML = rows.map(([a, b]) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>').join('');
};

function initCombatHelp() {
  table('help', [
    [
      'Слабый Freeze',
      'Сними Elemental Focus с Ice Shot. Проверь урон Bow, наличие Freezing Mark и Accuracy Rating. Против одиночной цели замени Fork на Freeze.',
    ],
    [
      'Босс переживает комбо',
      'Не расходуй Barrage на случайную атаку. Сними Window of Opportunity, если упускаешь момент выстрела. До попадания Snipe цель должна оставаться Frozen.',
    ],
    [
      'Заканчивается Mana',
      'Проверь Mana Cost после повышения уровня Skill Gems. Обнови Mana Flask. На Maps используй Sapphire с Mana on Kill, на боссе — Mark of Siphoning II.',
    ],
    [
      'Погибаю с одного удара',
      'Проверь Resistances (раздел Калькуляторы → Сопротивления), Thawing/Stone Charm, Maximum Life и Energy Shield. Evasion снижает частоту попаданий, но не увеличивает пул Life.',
    ],
  ]);
}

function gems() {
  const far = state.dist === 'far';
  const near = state.dist === 'near';
  const fifth = far ? 'Longshot II' : near ? 'Close Combat II' : 'по дистанции, см. выше';
  const choice = el('choice');
  if (choice) {
    choice.textContent = far
      ? 'Ascendancy — Far Shot. В пятое гнездо поддержки Snipe поставь Longshot II. Это отдельный камень.'
      : near
        ? 'Ascendancy — Point Blank. Для Snipe — Close Combat II. Максимум этой поддержки только в пределах 1 м.'
        : 'Выбирай по дистанции во время Snipe. Close Combat II бесполезен с 3,5 м, Longshot II не даёт бонуса до 3,5 м. Не подходи ради бонуса под опасную атаку.';
  }

  const rows =
    idx === 0
      ? [
          ['Lightning Arrow', 'Innervate · Elemental Armament I'],
          ['Lightning Rod', 'Concentrated Area · Elemental Armament I'],
        ]
      : [
          [
            'Ice Shot',
            idx === 1
              ? 'Ice Bite I · Elemental Armament I'
              : idx === 2
                ? 'Ice Bite I · Elemental Armament II · Rapid Attacks I при наличии места'
                : 'Elemental Armament II · Ice Bite ' +
                  (idx >= 4 ? 'II' : 'I') +
                  ' · Rapid Attacks ' +
                  (state.lvl < 45 ? 'I' : 'II') +
                  (idx >= 4 ? ' · ' + (state.boss ? 'Freeze' : 'Fork') : '') +
                  (idx >= 6 ? ' · Cold Attunement' : ''),
          ],
          [
            'Snipe',
            idx === 1
              ? 'Concentrated Area · Elemental Armament I'
              : idx < 4
                ? 'Concentrated Area · Elemental Armament II · Window of Opportunity I при уверенном попадании'
                : 'Elemental Armament II · Concentrated Area · Elemental Focus · Window of Opportunity I → II' +
                  (idx >= 5 ? ' · ' + fifth : ''),
          ],
          [
            'Herald of Ice',
            idx === 1
              ? 'Magnified Area I · Elemental Armament I при наличии копии'
              : idx < 5
                ? 'Magnified Area I · Elemental Armament II'
                : 'Magnified Area II · Elemental Armament II · Longshot II · Cold Attunement · Elemental Focus',
          ],
          [
            'Barrage',
            idx < 3 ? 'Работает без поддержек' : 'Cooldown Recovery I → II · Rapid Casting II по доступности',
          ],
        ];

  if (idx > 0 && idx < 4) {
    rows.push([
      'Freezing Salvo',
      idx === 1 ? 'Необязателен · Concentrated Area при наличии копии' : 'Freeze · Concentrated Area',
    ]);
  }
  if (idx >= 2) {
    rows.push([
      'Freezing Mark',
      idx < 4
        ? 'Prolonged Duration I · Eternal Mark по доступности'
        : state.lvl < 55
          ? 'Prolonged Duration I · Eternal Mark · Mark of Siphoning II по доступности'
          : 'Mark of Siphoning II · Charged Mark · Eternal Mark · Prolonged Duration II',
    ]);
  }
  if (idx >= 3) {
    rows.push(
      ['Ice-Tipped Arrows', 'Magnified Area · Elemental Armament II · Short Fuse I по доступности'],
      ['Combat Frenzy', 'Charge Profusion I → II'],
    );
  }
  if (idx >= 4) rows.push(['Tornado Shot', 'Prolonged Duration II · Overabundance II · Rapid Attacks II']);
  if (idx >= 5) {
    rows.push([
      'Mirage Deadeye',
      'Отдельный Ice Shot · Elemental Armament II · Rapid Attacks II · Deliberation. Аналогично для Mirage Archer, если хватает Spirit.',
    ]);
  }
  if (idx >= 7) rows.push(['Ghost Dance', 'Cooldown Recovery II. Цель по Quality для Ghost Dance — 20%.']);

  table('gems', rows);
  for (const td of el('gems').querySelectorAll('td')) {
    td.innerHTML = td.textContent.replace(/[A-Z][a-zA-Z-]*(?: (?:to|of|[A-Z][a-zA-Z-]*))*/g, (word) =>
      ['Spirit', 'Quality', 'II', 'I'].includes(word)
        ? word
        : '<button type="button" class="copyGem" data-copy="' +
          word +
          '" title="Copy name">' +
          word +
          '</button>',
    );
  }
  for (const id of ['maps', 'boss']) {
    el(id).setAttribute('aria-pressed', String(state.boss === (id === 'boss')));
    el(id).disabled = idx < 4;
  }
  el('warn').textContent =
    idx === 0
      ? 'Для Snipe и Freezing Salvo до перехода на Ice Shot отдельные поддержки не обязательны.'
      : idx < 4
        ? 'Не ставь Elemental Focus в Ice Shot — пропадёт Freeze.'
        : 'Elemental Focus годится для Snipe по уже замороженной цели. Не вставляй Elemental Focus в Ice Shot. Оставь Elemental Armament II.';
}

function gearPanels(level) {
  const current = B.bowBases.filter((x) => x.lvl <= level).at(-1);
  const next = B.bowBases.find((x) => x.lvl > level);
  const mkTable = (rows) =>
    '<table><tbody>' + rows.map(([a, b]) => '<tr><td>' + a + '</td><td>' + b + '</td></tr>').join('') + '</tbody></table>';

  const bowStatus =
    (current
      ? `Ориентир для сравнения — <b>${current.name}</b> с Level ${current.lvl} (требует ${current.dex} Dex, APS ${current.aps}).`
      : 'Первая база для проверки — <b>Shortbow</b> с Level 5 (12 Dex).') +
    (next && current
      ? ` Следующая база — <b>${next.name}</b> с Level ${next.lvl} (${next.dex} Dex).`
      : !next
        ? ' Достигнуты топовые эндгейм-базы.'
        : '');

  const weapon =
    `<p>${bowStatus} Переходи на новый Bow только при реальном росте DPS или Avg Hit для Snipe.</p>` +
    `<div class="bar" style="margin-bottom:12px"><button type="button" class="primary smallbtn" data-open="tools">Проверить / сравнить Bow и Quiver (Ctrl+C) →</button><button type="button" class="smallbtn" data-open="craft">Руны и крафт лука →</button></div>` +
    mkTable([
      [
        'Bow',
        (level < 65
          ? 'В Campaign ищи % increased Physical Damage вместе с Adds # to # Physical Damage, затем Cold Damage и Attack Speed.'
          : 'На Maps усиливай базовый Physical Damage и сравнивай Attack Speed, Avg Hit для Snipe и Mana Cost. Не покупай слабый экземпляр ради названия базы.') +
          ' Ice Shot преобразует 80% Physical Damage в Cold Damage.',
      ],
      [
        'Quiver',
        'Ищи Added Damage to Attacks, Bow Damage, Attack Speed и +# to Level of all Projectile Skills. Projectile Speed особенно ценен с Feathered Fletching (конвертируется в Bow Damage).' +
          (level >= 65 ? ' Ориентир — 3–4 полезных свойства.' : ''),
      ],
    ]) +
    `<details><summary>Все ключевые базы луков (Lv 5 → 78)</summary><table><thead><tr><th>База</th><th>Lv / Dex</th><th>APS</th><th>Заметка</th></tr></thead><tbody>${B.bowBases
      .map(
        (b) =>
          `<tr><td>${b.name}</td><td>Lv ${b.lvl} · ${b.dex} Dex</td><td>${b.aps}</td><td>${b.note}</td></tr>`,
      )
      .join('')}</tbody></table></details>`;

  const armourIntro =
    level >= 90
      ? 'Для Hybrid ориентируйся на готовность всего комплекта: Helmet 300–450+ ES, Body Armour 1500–2200+ Evasion и Boots EV+ES с 30% MS.'
      : level >= 65
        ? 'На Maps сначала закрой 75% Elemental Resistances (-60% штраф) и 30–50%+ Chaos Res. Сохраняй Movement Speed и усиливай Evasion Rating.'
        : 'В Campaign сначала ищи Movement Speed на Boots, Maximum Life и Resistances под босса текущего акта. На Amulet добирай недостающие Attributes.';

  const armour =
    `<p>${armourIntro}</p>` +
    `<div class="bar" style="margin-bottom:12px"><button type="button" class="primary smallbtn" data-open="tools">Оценить броню / бижутерию (Ctrl+C) →</button><button type="button" class="smallbtn" data-open="craft">Anoints и Руны в броню →</button></div>` +
    mkTable([
      [
        'Boots',
        'Приоритет у Movement Speed: 10–15% в начале, 20%+ к концу Campaign, 30% на Maps. Затем Resistances и Maximum Life.' +
          (level >= 90 ? ' Для Hybrid ищи также Evasion Rating и Energy Shield.' : ''),
      ],
      [
        'Body Armour',
        'Высокий Evasion Rating, Maximum Life и Resistances. Beastial Skin удваивает Evasion Rating от Body Armour.' +
          (level >= 90 ? ' В Hybrid Evasion питает восстановление Energy Shield через Ghost Dance.' : ''),
      ],
      [
        'Helmet',
        'Maximum Life и Resistances.' +
          (level >= 78
            ? ' Для Hybrid подготовь Helmet с высоким Energy Shield (300–450+). Subterfuge Mask даёт +1 Evasion за 1 ES на шлеме.'
            : ''),
      ],
      [
        'Gloves',
        'Adds # to # Cold или Physical Damage to Attacks, затем Maximum Life, Resistances и Attack Speed.',
      ],
      [
        'Rings',
        'Adds # to # Cold или Physical Damage to Attacks, затем Maximum Life и Resistances. Храни запасные Rings под боссов актов.',
      ],
      [
        'Belt',
        'Maximum Life, Resistances, Strength и дополнительные Charm Slots.' +
          (level >= 90
            ? ' Headhunter — для плотных Maps; для одиночных боссов держи Rare Belt с Life и Resistances.'
            : ''),
      ],
      [
        'Amulet',
        'В Campaign закрывай Intelligence и Strength. Позднее ищи +# to Level of all Projectile Skills, +# to Spirit и наноси Anoint через Distilled Emotions.',
      ],
    ]);

  const flaskLevels = [10, 16, 23, 30, 40, 50, 60];
  const nextFlask = flaskLevels.find((x) => x > level);
  const flasks =
    `<p>Проверяй обновления Life Flask и Mana Flask на Level 10, 16, 23, 30, 40, 50 и 60. ` +
    (nextFlask ? `Следующая проверка — <b>Level ${nextFlask}</b>.` : 'Достигнут максимальный тир фласок (Lv 60).') +
    `</p><div class="bar" style="margin-bottom:10px"><button type="button" class="primary smallbtn" data-open="tools">Оценить Flask / Charm через Ctrl+C →</button></div>` +
    mkTable([
      ['Life Flask', 'Ищи Instant Recovery (мгновенное восстановление части или всего Life) и повышенное количество зарядов.'],
      ['Mana Flask', 'Ищи Increased Recovery Rate или Reduced Charges Used / Charges Gained per Second.'],
    ]) +
    `<h3>Charms (Обязательный слой защиты PoE 2)</h3>` +
    `<p class="smallGuide">Charms срабатывают автоматически при получении статуса. В Act 2 (Valley of the Titans) выбери бонус Charm Charges, а на Maps ищи пояса с 2–3 слотами Charms.</p>` +
    `<table><thead><tr><th>Charm</th><th>Эффект и когда носить</th><th>Приоритет</th></tr></thead><tbody>${B.charms
      .map(
        (ch) =>
          `<tr><td><button type="button" class="copyGem" data-copy="${ch.name}">${ch.name}</button></td><td><b>${ch.effect}.</b> ${ch.when}</td><td><span class="badge ${ch.priority.startsWith('S') ? 'ok' : ch.priority.startsWith('A') ? 'gold' : ''}">${ch.priority}</span></td></tr>`,
      )
      .join('')}</tbody></table>`;

  return { weapon, armour, flasks };
}

function renderCraftingPage() {
  const root = el('craftBody');
  if (!root) return;
  const cr = B.crafting;
  root.innerHTML = `
    <h3>Runes &amp; Soul Cores (По этапам)</h3>
    <p class="smallGuide">В PoE 2 1.0 руны и Soul Cores в экипировке можно перезаписывать новыми поверх старых. Используй их как гибкую замену крафтовому станку.</p>
    <table>
      <thead><tr><th>Слот / Этап</th><th>Что вставлять</th><th>Совет</th></tr></thead>
      <tbody>${cr.runes
        .map((r) => `<tr><td>${r.slot}</td><td><b>${r.item}</b></td><td>${r.tip}</td></tr>`)
        .join('')}</tbody>
    </table>

    <h3>Anointing Amulet (Distilled Emotions)</h3>
    <p class="smallGuide">Три Distilled Emotions позволяют нанести любой Notable с дерева прямо на амулет без траты очков пассивок.</p>
    <table>
      <thead><tr><th>Бюджет</th><th>Рекомендуемый Notable</th><th>Зачем брать</th></tr></thead>
      <tbody>${cr.anoints
        .map(
          (a) =>
            `<tr><td>${a.tier}</td><td><b>${a.notable}</b><br><small>${a.emotions}</small></td><td>${a.why}</td></tr>`,
        )
        .join('')}</tbody>
    </table>

    <h3>Верстаки, Essences и Loot Filter</h3>
    <table>
      <tbody>${cr.benches
        .map((b) => `<tr><td>${b.name}</td><td>${b.rule}</td></tr>`)
        .join('')}</tbody>
    </table>
  `;
}

function renderEndgamePage() {
  const root = el('endgameBody');
  if (!root) return;
  const eg = B.endgame;
  const doneCount = eg.steps.filter((s) => !!state.endgame[s.id]).length;
  root.innerHTML = `
    <div class="rbar" style="margin-bottom:10px">
      <p class="guide" style="margin:0">Пошаговая прогрессия после <b>Ziggurat Refuge</b>. Отметки Doryani (+2 PP) и Trials 3–4 автоматически синхронизируются с деревом пассивок!</p>
      <span class="badge ${doneCount === eg.steps.length ? 'ok' : 'gold'}">Выполнено ${doneCount} / ${eg.steps.length}</span>
    </div>
    <progress max="${eg.steps.length}" value="${doneCount}"></progress>
    <div id="egList">
      ${eg.steps
        .map(
          (s) => `
          <label class="egItem">
            <input type="checkbox" data-eg="${s.id}" ${state.endgame[s.id] ? 'checked' : ''}>
            <span>
              <span class="phaseTag">${s.phase}</span><br>
              <b>${s.title}</b>
              <small>${s.detail}</small>
            </span>
          </label>`,
        )
        .join('')}
    </div>
    <h3>Пороги готовности к Hybrid (Evasion + Energy Shield)</h3>
    <table>
      <thead><tr><th>Слот / Параметр</th><th>Цель</th><th>Механика</th></tr></thead>
      <tbody>${eg.hybridThresholds
        .map(([k, v, d]) => `<tr><td>${k}</td><td><b>${v}</b></td><td>${d}</td></tr>`)
        .join('')}</tbody>
    </table>
  `;

  el('egList').onchange = (e) => {
    const id = e.target.dataset.eg;
    if (!id) return;
    state.endgame[id] = e.target.checked;
    persist();
    renderEndgamePage();
    if (treeApi.ready) treeApi.render();
  };
}

// ===== Skill Gems Logic (String IDs, zero magic indices) =====
const gemLink = (x) => '<button type="button" class="copyGem" data-copy="' + x + '">' + x + '</button>';

function autoGem(l) {
  return B.gemReqLevel.findLastIndex((x) => x <= l);
}

function priorities(g) {
  const has = (id) => skillLv(id) > 0;
  if (g < 5) {
    if (has('ice_shot')) return g >= 3 ? ['snipe', 'salvo'] : [];
    let p = B.earlyGemChoices[g - 1].slice();
    if (g > 1 && has('la') && !has('rod')) p = ['rod', 'la', ...p.slice(2)];
    return p;
  }
  const p = [];
  if (!has('ice_shot')) p.push('ice_shot');
  if (g === 7 && !has('mark')) p.push('mark');
  if (g === 9 && !has('ice_tipped')) p.push('ice_tipped');
  if (g === 11 && !has('tornado')) p.push('tornado');
  if (!has('barrage') && g === 5) p.push('barrage');
  if (!has('snipe') && g > 5) p.push('snipe');
  if (!has('barrage') && g > 5) p.push('barrage');
  for (const id of ['mark', 'ice_tipped', 'tornado']) {
    if (g >= B.skillById[id].minGem && !has(id)) p.push(id);
  }
  p.push('ice_shot');
  if (g > 5 || !has('snipe')) p.push('snipe');
  if (g >= 9) p.push('ice_tipped');
  if (g >= 11) p.push('tornado');
  if (g >= 7) p.push('mark');
  if (g > 5) p.push('barrage');
  if (g >= 6 && has('salvo')) p.push('salvo');
  return [...new Set(p)];
}

function pickOptions() {
  const g = w.gem;
  return priorities(g)
    .map((id) => B.skillIndexById[id])
    .filter((i) => w.levels[i] < g);
}

function targetGem() {
  const a = pickOptions();
  return a.includes(w.alt) ? w.alt : a[0];
}

function requirements(i, g) {
  const sk = B.skills[i];
  const statStr =
    sk.attr === 'dexInt'
      ? `${B.gemReqHybrid[g]} Dexterity · ${B.gemReqHybrid[g]} Intelligence`
      : `${B.gemReqStat[g]} ${sk.attr === 'int' ? 'Intelligence' : 'Dexterity'}`;
  return `Character Level ${B.gemReqLevel[g]} · ${statStr}`;
}

function checkGemStatFit(i, g) {
  if (!window.PoE2.tools) return '';
  const cs = window.PoE2.tools.computeCharacterStats();
  const sk = B.skills[i];
  const lacks = [];
  if (sk.attr === 'dexInt') {
    const need = B.gemReqHybrid[g];
    if (cs.dex < need) lacks.push(`-${need - cs.dex} Dex`);
    if (cs.int < need) lacks.push(`-${need - cs.int} Int`);
  } else if (sk.attr === 'int') {
    const need = B.gemReqStat[g];
    if (cs.int < need) lacks.push(`-${need - cs.int} Int`);
  } else {
    const need = B.gemReqStat[g];
    if (cs.dex < need) lacks.push(`-${need - cs.dex} Dex`);
  }
  return lacks.length
    ? `<span class="badge warn">По статам не хватает: ${lacks.join(', ')}</span>`
    : `<span class="badge ok">Атрибуты OK ✓</span>`;
}

function updatePick() {
  const g = w.gem;
  const lv = w.levels;
  const t = targetGem();
  const p = pickOptions();
  const need = state.lvl < B.gemReqLevel[g];
  const msg = el('decision');

  el('pickLevels').innerHTML = B.gemReqLevel.slice(1)
    .map(
      (n, i) =>
        `<button class="${n > state.lvl ? 'laterGem' : ''}" aria-pressed="${i + 1 === g}" data-level="${i + 1}" title="Character Level ${n}">Lvl ${i + 1}</button>`,
    )
    .join('');

  el('known').innerHTML = B.skills.map(
    (sk, i) =>
      `<label class="entry"><span>${sk.name}${sk.optional ? ' <small>· по желанию</small>' : ''}</span><select aria-label="${sk.name}" data-skill="${i}"><option value="0">Нет</option>${Array.from(
        { length: 21 - sk.minGem },
        (_, j) => `<option value="${sk.minGem + j}" ${lv[i] === sk.minGem + j ? 'selected' : ''}>Level ${sk.minGem + j}</option>`,
      ).join('')}</select></label>`,
  ).join('');

  const hint =
    B.routeTips[g] ||
    'Maps · сначала Ice Shot и Snipe. Поднимай вспомогательные камни только при достаточных Attributes и Mana.';
  el('skillReq').innerHTML =
    `<b>План для Level ${g}</b><p>${hint}</p><small>Один камень даёт один шаг. Кнопка «Другой вариант» пропускает совет без отметки. Имена навыков можно копировать.</small>`;

  if (t == null) {
    msg.innerHTML =
      '<h3>Сохрани камень</h3>Для этой связки все приоритеты Level ' + g + ' выполнены. Не трать камень на дубликат.';
  } else {
    const sk = B.skills[t];
    const fresh = !lv[t];
    const cost =
      ['ice_shot', 'snipe'].includes(sk.id) && !fresh
        ? ' Открой Skills (G), выбери улучшение имеющегося камня и проверь новую Mana Cost.'
        : '';
    const reason = (!fresh && sk.id === 'ice_shot' ? 'Подними основной урон Ice Shot. Поддержки оставь на месте.' : sk.why) + cost;
    msg.innerHTML = `<div class="tag">${need ? 'Сохрани до Character Level ' + B.gemReqLevel[g] : fresh ? 'Открой новый навык' : 'Улучши имеющийся навык'}</div>
      <h3>${gemLink(sk.name)} ${fresh ? '· Level ' + g : lv[t] + ' → ' + g}</h3>
      <p>${requirements(t, g)} ${checkGemStatFit(t, g)}</p>
      <p>${reason}</p>
      <div class="bar">${need ? '' : `<button class="primary" id="applyGem">Уже сделал →</button>`}${p.length > 1 ? '<button class="minor" id="altGem">Другой вариант</button>' : ''}</div>
      ${
        p.length > 1
          ? '<p class="smallGuide" style="margin-top:10px">Другие варианты для этого камня · ' +
            p
              .filter((i) => i !== t)
              .map((i) => B.skills[i].name)
              .join(' · ') +
            '</p>'
          : ''
      }`;
    if (!need) el('applyGem').onclick = () => changeSkill(t, g);
    if (p.length > 1) {
      el('altGem').onclick = () => {
        w.alt = p[(p.indexOf(t) + 1) % p.length];
        updatePick();
      };
    }
  }
  el('revertGem').disabled = !w.undo;
  el('followGem').checked = w.follow;
}

function changeSkill(i, v) {
  w.undo = w.levels.slice();
  w.alt = -1;
  w.levels[i] = v;
  if (B.skills[i].id === 'ice_shot') w.mode = 'auto';
  refresh();
}

// ===== Support Gems Logic =====
function supportList() {
  return idx === 0 ? B.earlySupports : B.supportTiers[w.tier];
}

function supportDone(j) {
  return idx === 0 ? w.sup[j] : !!w.links[w.tier + '-' + j];
}

function supportNext() {
  return supportList().find((_, i) => !supportDone(i));
}

function updateSup() {
  el('sEarly').hidden = idx !== 0;
  el('sIce').hidden = idx === 0;
  if (idx === 0) {
    const i = w.sup.findIndex((x) => !x);
    const cur = i >= 0 ? B.earlySupports[i] : null;
    el('supNow').innerHTML = !cur
      ? '<h3>Стартовые поддержки готовы</h3>Сохрани следующий камень.'
      : `<div class="tag">Следующий выбор · №${i + 1}</div><h3>${gemLink(cur.name)}</h3><p>Куда вставить → <b>${cur.skill}</b></p>${cur.note}`;
    el('sDone').innerHTML = B.earlySupports.map(
      (sup, j) =>
        `<label class="entry"><input type="checkbox" data-sup="${j}" ${w.sup[j] ? 'checked' : ''}><span><b>${j + 1}. ${sup.name}</b> → ${sup.skill}</span></label>`,
    ).join('');
    el('supportGuide').innerHTML =
      '<p>Первый ориентир — The Devourer в Mud Burrow, второй — Areagne в The Grelwood. Если порядок другой, следуй номерам слева. Если для №4 пока мало Strength (нужно 10 Str), переходи к №5.</p><p>После получения Ice Shot переключатель вверху переключится на Ice Shot — откроется очередь для всех пяти Tier.</p>';
  } else {
    const n = supportNext();
    el('tierBar').innerHTML = [1, 2, 3, 4, 5]
      .map((t) => `<button data-tier="${t}" aria-pressed="${w.tier === t}">Lvl ${t}</button>`)
      .join('');
    el('iceNext').innerHTML = n
      ? `<div class="tag">Ближайшая цель · Uncut Support Gem ${w.tier}</div><h3>${gemLink(n.name)} → ${n.skill}</h3>${n.note}`
      : '<h3>Эта очередь закрыта</h3>Сохрани лишний камень. Проверь другой Level, когда он выпадет.';
    el('linkList').innerHTML = B.supportTiers[w.tier]
      .map(
        (sup, i) =>
          `<label class="todo"><input type="checkbox" data-link="${i}" ${supportDone(i) ? 'checked' : ''}><span><b>${sup.name}</b> → ${sup.skill}<small>${sup.note}</small></span></label>`,
      )
      .join('');
  }
}

function checks() {
  const list = B.stages[stageIdx][5]
    .map((v, i) => [v, i])
    .filter(([, i]) => B.stageToTab[stageIdx][i] === panel());
  el('oldchecks').hidden = panel() === 'atlas' || !list.length || stageIdx < 2 || idx !== stageIdx;
  el('checks').innerHTML = '';
  if (!el('oldchecks').hidden) {
    for (const [v, i] of list) {
      const line = document.createElement('label');
      const k = stageIdx + '-' + i;
      line.className = 'check';
      line.innerHTML = '<input type="checkbox"><span>' + v + '</span>';
      const t = line.querySelector('input');
      t.checked = !!state.done[k];
      t.onchange = () => {
        state.done[k] = t.checked;
        persist();
      };
      el('checks').append(line);
    }
  }
}

function initBuildEvents() {
  el('pickLevels').onclick = (e) => {
    if (e.target.dataset.level) {
      w.gem = +e.target.dataset.level;
      w.alt = -1;
      w.follow = false;
      updatePick();
      persist();
    }
  };
  el('followGem').onchange = (e) => {
    w.follow = e.target.checked;
    if (w.follow) w.gem = autoGem(state.lvl);
    w.alt = -1;
    updatePick();
    persist();
  };
  el('known').onchange = (e) => {
    if (e.target.dataset.skill != null) changeSkill(+e.target.dataset.skill, +e.target.value);
  };
  el('revertGem').onclick = () => {
    if (w.undo) {
      w.levels = w.undo;
      w.undo = null;
      w.alt = -1;
      refresh();
    }
  };
  el('tierBar').onclick = (e) => {
    if (e.target.dataset.tier) {
      w.tier = +e.target.dataset.tier;
      updateSup();
      persist();
    }
  };
  el('linkList').onchange = (e) => {
    w.links[w.tier + '-' + e.target.dataset.link] = e.target.checked;
    updateSup();
    persist();
  };
  el('sDone').onchange = (e) => {
    const j = +e.target.dataset.sup;
    w.sup[j] = e.target.checked;
    const syncKey = B.earlySupports[j]?.syncKey;
    if (syncKey) w.links[syncKey] = e.target.checked;
    updateSup();
    persist();
  };
  initSpiritControls();
  initCombatHelp();
}

window.PoE2.buildUI = {
  initBuildEvents,
  updateSpirit,
  gems,
  gearPanels,
  renderCraftingPage,
  renderEndgamePage,
  autoGem,
  targetGem,
  requirements,
  updatePick,
  supportNext,
  updateSup,
  checks,
};
