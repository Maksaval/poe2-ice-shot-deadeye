const isDone = (a, i) => !!c.marks[a + '-' + i];
const countAct = (a) => window.PoE2.build.acts[a].filter((_, i) => isDone(a, i)).length;
const totalSteps = window.PoE2.build.acts.reduce((sum, a) => sum + a.length, 0);

function nextPlace(a, i) {
  const acts = window.PoE2.build.acts;
  for (let j = i + 1; j < acts[a].length; j++) if (!isDone(a, j)) return [a, j];
  if (a < 5) {
    return [a + 1, Math.max(0, acts[a + 1].findIndex((_, j) => !isDone(a + 1, j)))];
  }
  return [a, i];
}

function jump(a, i) {
  c.act = a;
  c.pos[a] = i;
  renderRoute();
  persist();
}

function spiritFromZones() {
  return window.PoE2.build.acts.reduce(
    (sum, list, a) =>
      sum + list.reduce((s, z, i) => s + (isDone(a, i) && z[2].includes('Spirit') ? parseInt(z[2]) : 0), 0),
    0,
  );
}

function syncSpirit() {
  const value = spiritFromZones();
  if (state.spirit < value) {
    state.spirit = value;
    if (el('spirit')) el('spirit').value = value;
    updateSpirit();
  }
}

function mark(a, i, yes, advance = false) {
  const acts = window.PoE2.build.acts;
  c.history = { act: c.act, pos: c.pos.slice(), a, i, old: isDone(a, i), before: state.spirit };
  c.marks[a + '-' + i] = yes;
  if (acts[a][i][2].includes('Spirit')) {
    if (yes) syncSpirit();
    else if (state.spirit === spiritFromZones() + parseInt(acts[a][i][2])) {
      state.spirit = spiritFromZones();
      if (el('spirit')) el('spirit').value = state.spirit;
      updateSpirit();
    }
  }
  c.history.after = state.spirit;
  if (advance) {
    jump(...nextPlace(a, i));
  } else {
    renderRoute();
    persist();
  }
}

function overall() {
  const acts = window.PoE2.build.acts;
  const done = acts.reduce((n, _, j) => n + countAct(j), 0);
  el('overall').textContent = `${done} / ${totalSteps}`;
  el('meter').max = totalSteps;
  el('meter').value = done;
}

function renderRoute() {
  const B = window.PoE2.build;
  const acts = B.acts;
  const a = c.act;
  const i = c.pos[a];
  const list = acts[a];
  const s = list[i];
  const meta = B.actInfo[a];
  const done = isDone(a, i);
  const last = a === 5 && i === list.length - 1;
  const [na, ni] = nextPlace(a, i);

  overall();

  el('acts').innerHTML = acts
    .map(
      (group, j) =>
        `<button data-act="${j}" aria-pressed="${a === j}" aria-label="Act ${j + 1} · ${B.actInfo[j].place}, пройдено ${countAct(j)} из ${group.length}" style="--x:${(j % 3) * 50}%;--y:${j < 3 ? 0 : 100}%"><span class="actCount">${countAct(j) === group.length ? '✓' : countAct(j) + '/' + group.length}</span><strong>Act ${j + 1}</strong><span class="place">${B.actInfo[j].place}</span></button>`,
    )
    .join('');

  el('actHead').innerHTML =
    `${icon('pin')}<b>Act ${a + 1} <span>·</span> ${meta.title}</b><small>Area Level ${meta.area} · Штраф Res ${meta.penalty}%</small>`;

  el('objective').innerHTML = `
   <div class="steps"><span>Шаг ${i + 1} из ${list.length}</span>${done ? '<strong>✓ Пройдено</strong>' : ''}<div>${list.map((_, j) => `<i class="${isDone(a, j) ? 'complete' : i === j ? 'here' : ''}"></i>`).join('')}</div></div>
   <div class="jumpTitle" title="Выбрать другую зону"><h2>${s[0]}</h2>${icon('down')}<select id="jump" aria-label="Текущая зона">${list.map((part, j) => `<option value="${j}" ${j === i ? 'selected' : ''}>${isDone(a, j) ? '✓ ' : ''}${j + 1}. ${part[0]}</option>`).join('')}</select></div>
   <p class="taskBody">${s[1]}</p><div class="loot">${icon('reward')}<span>Результат</span><b>${s[2]}</b></div>
   <div class="actions"><button class="primary" id="advance" ${last && done ? 'disabled' : ''}>${icon('check')}${last ? (done ? 'Финиш' : 'Завершить') : done ? 'Дальше' : 'Готово'}</button><button id="skip" title="Перейти без отметки" ${last ? 'disabled' : ''}>Пропустить ${icon('skip')}</button><button id="undoRoute" aria-label="Отменить последнюю отметку" title="Отменить последнюю отметку" ${c.history ? '' : 'disabled'}>${icon('undo')}</button></div>
   <div class="nextZone">${last ? 'Осталось отметок · ' + (totalSteps - el('meter').value) + ' · <button type="button" class="smallbtn" data-open="endgame">Перейти в Endgame & Atlas →</button>' : 'Далее ' + icon('arrow') + '<span>' + (na !== a ? 'Act ' + (na + 1) + ' · ' : '') + acts[na][ni][0] + '</span>'}</div>`;

  el('advance').onclick = () => (done ? jump(na, ni) : mark(a, i, true, true));
  el('skip').onclick = () => jump(na, ni);
  el('undoRoute').onclick = () => {
    const h = c.history;
    if (h) {
      if (h.before !== h.after && state.spirit === h.after) {
        state.spirit = h.before;
        if (el('spirit')) el('spirit').value = h.before;
        updateSpirit();
      }
      c.pos = h.pos;
      c.marks[h.a + '-' + h.i] = h.old;
      c.history = null;
      jump(h.act, h.pos[h.act]);
    }
  };
  el('jump').onchange = (e) => jump(a, +e.target.value);

  el('planTitle').textContent = 'Все зоны Act ' + (a + 1) + ' · ' + countAct(a) + ' из ' + list.length;
  const pb = window.PoE2.tools.computePointsBalance();
  el('pointTotal').textContent = `${pb.questPP}/22 PP`;
  if (el('itinerary').open || el('rewards').open) renderLists();

  const end = list.find((r) => r[2].startsWith('Финал'));
  el('prep').innerHTML =
    `<details class="surface"><summary>${icon('armour')}Экипировка · Act ${a + 1}</summary><p>${meta.gearTip}</p><button data-work="weapon">Bow &amp; Quiver ${icon('arrow')}</button><button data-work="armour">Armour &amp; Jewellery ${icon('arrow')}</button><button data-work="tools">Vendor Regex ${icon('arrow')}</button></details>` +
    `<details class="surface" id="bossPlan"><summary>${icon('combat')}Босс · ${meta.boss} (${meta.bossRes})</summary><p>${end[1]}</p><button data-work="combat">Комбинации и Snipe ${icon('arrow')}</button><button data-work="flasks">Charms и Flasks ${icon('arrow')}</button></details>`;
}

function renderLists() {
  const acts = window.PoE2.build.acts;
  const a = c.act;
  const i = c.pos[a];
  const list = acts[a];
  const row = (n, j, r) =>
    `<div class="routeItem ${isDone(n, j) ? 'done' : ''} ${n === a && j === i ? 'active' : ''}"><input type="checkbox" data-at="${n}-${j}" aria-label="Пройдено ${r[0]}" ${isDone(n, j) ? 'checked' : ''}><button data-route="${n}-${j}">${n + 1}.${j + 1}　${r[0]}<small>${r[2]}</small></button></div>`;

  el('routeList').innerHTML = list.map((r, j) => row(a, j, r)).join('');

  const stats = acts
    .flatMap((rs, n) => rs.map((r, j) => ({ n, j, r })))
    .filter(({ r }) => /^\+|Постоянный|Medallion|Lesson|Tattoos|Flask Recovery/.test(r[2]));
  const points = stats.filter(({ r, n, j }) => r[2].includes('Passive Points') && isDone(n, j)).length * 2;
  const spirit = stats.reduce(
    (t, { r, n, j }) => t + (r[2].includes('Spirit') && isDone(n, j) ? parseInt(r[2]) : 0),
    0,
  );
  el('rewardList').innerHTML =
    `<p class="smallGuide">По отметкам · <b>${points}/22 Passive Points</b>, <b>${spirit}/100 Spirit</b>. Проверяй прогресс в игре через <code>/passives</code>. Отметка здесь общая с зоной и автоматически обновляет бюджет очков и Spirit.</p>` +
    stats.map(({ n, j, r }) => row(n, j, r)).join('');
}

function rotation() {
  const B = window.PoE2.build;
  const have = (id) => {
    const lv = skillLv(id);
    return lv > 0 && state.lvl >= B.gemReqLevel[lv];
  };
  if (idx === 0 && !have('rod')) {
    return 'Стреляй Lightning Arrow. Открой и отметь Lightning Rod, чтобы добавить его в комбинацию.';
  }
  if (idx === 0) {
    return '3–4 × Lightning Rod рядом с боссом → Lightning Arrow. Если цель ушла, поставь Lightning Rod заново.';
  }
  const r = [];
  if (have('tornado')) r.push('Tornado Shot');
  if (have('ice_tipped')) r.push('Ice-Tipped Arrows');
  if (have('mark')) r.push('Freezing Mark');
  if (have('salvo')) r.push('Freezing Salvo');
  r.push('Ice Shot до Freeze');
  if (have('snipe')) {
    if (have('barrage')) r.push('Barrage');
    r.push('Snipe в момент идеального выстрела');
  } else {
    r.push('продолжай Ice Shot. Подготовь Snipe из Gem 3+');
  }
  return r.join(' → ');
}

function quick() {
  const B = window.PoE2.build;
  const lv = state.lvl;
  const g = w.gem;
  const t = targetGem();
  const sp = state.spirit;
  const s = supportNext();
  const nextNodeIdx = treeApi.nextUntaken(0);
  const nextNode = window.PoE2.treeGraph[0].order[nextNodeIdx];
  const pb = window.PoE2.tools.computePointsBalance();
  const cs = window.PoE2.tools.computeCharacterStats();

  const line = (id, n, txt, small) =>
    `<button class="quickline" data-work="${id}">${jewel(id)}<span><small>${n}</small><b>${txt}</b><em>${small}</em></span>${icon('right')}</button>`;

  el('liveLvl').textContent = 'Level ' + lv;

  // Compact live status badges in Character rail
  const alertsEl = el('railAlerts');
  if (alertsEl) {
    const badges = [];
    if (pb.freePP > 0) badges.push(`<button type="button" class="badge gold" data-work="atlas">+${pb.freePP} свободн. PP</button>`);
    if (pb.freeAsc > 0) badges.push(`<button type="button" class="badge gold" data-work="atlas">+${pb.freeAsc} Ascendancy</button>`);
    if (cs.alerts.length) badges.push(`<button type="button" class="badge warn" data-work="tools">Нехватка статов (${cs.alerts.length})</button>`);
    else badges.push(`<button type="button" class="badge ok" data-work="tools">${cs.str}S / ${cs.dex}D / ${cs.int}I</button>`);
    alertsEl.innerHTML = badges.join('');
  }

  const firstSpirit =
    lv < 10 && sp >= 30
      ? 'Herald of Ice с Level 10'
      : lv < 26 && sp >= 60
        ? 'Herald of Ice · Combat Frenzy с Lv 26'
        : sp < 30
          ? 'Собери 30 Spirit в Freythorn'
          : sp < 60
            ? 'Herald of Ice'
            : sp < 90
              ? 'Herald of Ice + Combat Frenzy'
              : 'Herald of Ice + Combat Frenzy + Wind Dancer';

  el('quick').innerHTML =
    line(
      'skills',
      'Skill Gem · Level ' + g,
      t == null ? 'Сохрани камень' : B.skills[t].name,
      t == null ? 'Все приоритеты выполнены' : (lv < B.gemReqLevel[g] ? 'Рано · ' : '') + requirements(t, g),
    ) +
    line(
      'supports',
      'Support Gem · Level ' + (idx === 0 ? 1 : w.tier),
      s ? s.name : 'Очередь закрыта',
      s ? 'Вставить в ' + s.skill : 'Следи за следующим уровнем',
    ) +
    line('spiritPage', 'Spirit Gems', firstSpirit, 'Доступно ' + sp + ' · ' + (el('balance')?.textContent || '')) +
    line(
      'atlas',
      'Passives' + (pb.freePP > 0 ? ` · +${pb.freePP} свободн.` : ''),
      nextNode ? '№' + nextNodeIdx + ' · ' + nextNode.name : 'Все 123 шага отмечены ✓',
      `Ranger ${pb.allocatedPP}/123 · Deadeye ${pb.allocatedAsc}/8`,
    ) +
    `<div class="rotation">${icon('combat')}<div><b>Бой с боссом</b><p>${rotation()}</p></div></div>`;
}

function initCampaignEvents() {
  for (const id of ['itinerary', 'rewards']) {
    el(id).ontoggle = () => {
      if (el(id).open) renderLists();
    };
  }
  el('acts').onclick = (e) => {
    const b = e.target.closest('[data-act]');
    if (b) jump(+b.dataset.act, c.pos[+b.dataset.act]);
  };
  for (const id of ['routeList', 'rewardList']) {
    el(id).onclick = (e) => {
      const b = e.target.closest('[data-route]');
      if (b) {
        jump(...b.dataset.route.split('-').map(Number));
        el('journey').scrollIntoView();
      }
    };
    el(id).onchange = (e) => {
      const [n, j] = e.target.dataset.at.split('-').map(Number);
      mark(n, j, e.target.checked);
    };
  }
}

window.PoE2.campaign = {
  initCampaignEvents,
  renderRoute,
  renderLists,
  overall,
  rotation,
  quick,
  jump,
  mark,
};
