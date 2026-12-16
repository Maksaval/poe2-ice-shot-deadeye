window.PoE2 = window.PoE2 || {};

(function () {
  const $ = (id) => document.getElementById(id);
  const graph = window.PoE2.treeGraph;
  const blocks = window.PoE2.treeBlocks;
  const ss = treeApi.ss;

  // Camera state in tree coordinate space
  const cam = { x: 1990, y: 1160, span: 1890, custom: false };
  let wide = false;

  const OVERVIEW_LABELS = new Set([
    'Honed Instincts',
    'Harness the Elements',
    'Beastial Skin',
    'Piercing Ice',
    'Wrapped Quiver',
    'Master Fletching',
    'Death from Afar',
    'Feathered Fletching',
    'Deep Freeze',
    'Quick Fingers',
    'Marked for Death',
    'Subterfuge Mask',
    'First Principle of the Hollow',
  ]);

  function syncTaken(m, arr) {
    const max = graph[m].order.length - 1;
    ss.taken[m] = [...new Set(arr.filter((x) => x >= 1 && x <= max))].sort((a, b) => a - b);
    ss.d[m] = ss.taken[m].length;
  }

  function isTaken(m, step) {
    return ss.taken[m].includes(step);
  }

  function nextUntaken(m) {
    const max = graph[m].order.length - 1;
    const set = new Set(ss.taken[m]);
    for (let k = 1; k <= max; k++) if (!set.has(k)) return k;
    return max;
  }

  function attrChoice(stepIdx, node) {
    return ss.attrChoices[String(stepIdx)] || node.choice || '';
  }

  function choiceLabel(stepIdx, node) {
    const ch = attrChoice(stepIdx, node);
    return ch ? ' · +5 ' + ch : '';
  }

  function computeDefaultCamera() {
    const m = ss.m;
    const { nodes, order } = graph[m];
    const i = ss.i[m];
    const current = order[i];
    const start = order[current.from];
    const cPos = nodes[current.id];
    const pPos = nodes[start.id];

    if (wide) {
      const pts = order.map((o) => nodes[o.id]);
      const X = pts.map((z) => z[0]);
      const Y = pts.map((z) => z[1]);
      cam.x = (Math.max(...X) + Math.min(...X)) / 2;
      cam.y = (Math.max(...Y) + Math.min(...Y)) / 2;
      cam.span = Math.max(
        Math.max(...X) - Math.min(...X) + 850,
        ((Math.max(...Y) - Math.min(...Y) + 850) * 620) / 440,
      );
    } else if (!m && i <= 9) {
      cam.x = 1990;
      cam.y = 1160;
      cam.span = 1890;
    } else if (m) {
      cam.x = 15090;
      cam.y = 5070;
      cam.span = 1760;
    } else {
      cam.x = (cPos[0] + pPos[0]) / 2;
      cam.y = (cPos[1] + pPos[1]) / 2;
      cam.span = Math.max(
        1650,
        Math.abs(cPos[0] - pPos[0]) + 660,
        ((Math.abs(cPos[1] - pPos[1]) + 565) * 620) / 440,
      );
    }
    cam.custom = false;
  }

  function draw() {
    if (!cam.custom) computeDefaultCamera();
    const m = ss.m;
    const { nodes, order, edges } = graph[m];
    const i = ss.i[m];
    const takenSet = new Set(ss.taken[m]);
    const current = order[i];
    const start = order[current.from];
    const cPos = nodes[current.id];
    const pPos = nodes[start.id];
    const rank = new Map(order.map((n, b) => [n.id, b]));

    const scale = 620 / cam.span;
    const tiny = !m && cam.span > 5200;
    const color = '#87e5dc';
    const gold = '#ffce7e';
    const blue = '#88cff9';
    const pt = (h) => [(nodes[h][0] - cam.x) * scale + 310, (nodes[h][1] - cam.y) * scale + 220];
    const visible = ([a, b], pad = 24) => a > -pad && a < 620 + pad && b > -pad && b < 440 + pad;

    let art = '<rect width="620" height="440" fill="#091925"/>';
    const strokes = [[], [], [], []];

    for (const [a, b, ox, oy] of edges) {
      const A = pt(a);
      const B = pt(b);
      if (!visible(A, 460) && !visible(B, 460)) continue;
      const cur = (a === current.id && b === start.id) || (a === start.id && b === current.id);
      const ra = rank.get(a);
      const rb = rank.get(b);
      const bothRoute = ra !== undefined && rb !== undefined;
      const bothTaken = bothRoute && (ra === 0 || takenSet.has(ra)) && (rb === 0 || takenSet.has(rb));
      const ind = bothRoute ? (cur ? 3 : bothTaken ? 2 : 1) : 0;

      let cmd = 'L' + B[0].toFixed(1) + ' ' + B[1].toFixed(1);
      if (ox != null) {
        const u = nodes[a][0] - ox;
        const v = nodes[a][1] - oy;
        const s = nodes[b][0] - ox;
        const t = nodes[b][1] - oy;
        const r = Math.hypot(u, v) * scale;
        if (r > 0 && Math.abs(Math.hypot(s, t) * scale - r) < 2) {
          cmd = 'A' + r.toFixed(1) + ' ' + r.toFixed(1) + ' 0 0 ' + (u * t - v * s > 0 ? 1 : 0) + ' ' + B[0].toFixed(1) + ' ' + B[1].toFixed(1);
        }
      }
      strokes[ind].push(
        '<path d="M' +
          A[0].toFixed(1) +
          ' ' +
          A[1].toFixed(1) +
          cmd +
          '" fill="none" stroke="' +
          ['#2b4153', '#67869b', color, gold][ind] +
          '" stroke-width="' +
          (tiny ? [0.7, 1.6, 2.2, 3.2] : [2, 3, 4, 6])[ind] +
          '"/>',
      );
    }
    art += strokes.flat().join('');

    const labelLayer = [];
    const sortedIds = Object.keys(nodes)
      .map(Number)
      .sort((a, b) => (rank.has(a) ? 1 : 0) - (rank.has(b) ? 1 : 0));

    for (const h of sortedIds) {
      const [u, v] = pt(h);
      const n = rank.get(h);
      const type = nodes[h][2];
      if (!visible([u, v], 16)) continue;

      const cur = i === n;
      const src = current.from === n;
      const seen = n === 0 || (n !== undefined && takenSet.has(n));
      const known = n !== undefined;
      const cl = cur ? gold : src ? blue : seen ? color : known ? '#88a7bd' : '#405569';
      let r = tiny
        ? cur || src
          ? 6.5
          : known
            ? type === 2 || type === 4
              ? 4.6
              : 3.1
            : 1.3
        : known
          ? type === 2 || !n
            ? 20
            : 17
          : type > 1
            ? 12
            : 7;
      if (!tiny) r = Math.min(r, Math.max(5.5, scale * 59));
      const txt = known ? (n === 0 ? '◆' : n) : '';
      const fill = cur || src || seen ? cl : '#102537';

      art +=
        '<g transform="translate(' +
        u.toFixed(1) +
        ' ' +
        v.toFixed(1) +
        ')" ' +
        (known && n ? 'data-i="' + n + '"' : '') +
        '>';
      if (cur || src || (known && (type === 2 || type === 4) && !tiny)) {
        art +=
          '<circle r="' +
          (r + (tiny ? 2.2 : 3.6)).toFixed(1) +
          '" stroke="' +
          cl +
          '" fill="none" opacity=".78" stroke-width="1.6"/>';
      }
      art +=
        '<circle r="' +
        r.toFixed(1) +
        '" fill="' +
        fill +
        '" stroke="' +
        cl +
        '" stroke-width="' +
        (tiny ? 1.1 : 2) +
        '"/>';
      if (known && !tiny && r >= 9) {
        art +=
          '<text fill="' +
          (cur || src || seen ? '#0d2530' : '#e5f1fc') +
          '" font-size="' +
          Math.min(15, r * (n >= 100 ? 0.84 : 1)).toFixed(1) +
          '">' +
          txt +
          '</text>';
      }
      art += '</g>';

      if (tiny && known && n > 0 && OVERVIEW_LABELS.has(order[n].name)) {
        labelLayer.push(
          '<text class="clusterLbl" x="' +
            u.toFixed(1) +
            '" y="' +
            (v - 11).toFixed(1) +
            '" font-size="9.5">' +
            order[n].name +
            '</text>',
        );
      }
    }

    art += labelLayer.join('');
    $('plot').innerHTML = art;
    $('zoom').textContent = wide ? 'Крупнее' : 'Общий вид';
    $('region').textContent = cam.custom ? 'Свободный обзор' : wide ? 'Весь маршрут' : m ? 'Ascendancy' : 'Фрагмент дерева';

    // Direction & clock hint
    const angle = Math.atan2(cPos[1] - pPos[1], cPos[0] - pPos[0]);
    const dirs = ['вправо', 'вправо и вниз', 'вниз', 'влево и вниз', 'влево', 'влево и вверх', 'вверх', 'вправо и вверх'];
    const dir = dirs[(Math.round((angle * 4) / Math.PI) + 8) % 8];
    const clock = (Math.round((angle * 6) / Math.PI) + 15) % 12 || 12;
    const fromId = current.from;
    const fromLbl = fromId ? '№' + fromId + ' «' + start.name + '»' : m ? 'центра Deadeye' : 'портрета Ranger';
    const lead = !fromId ? 'Начни от ' + fromLbl : fromId === i - 1 ? 'От ' + fromLbl : 'Вернись к ' + fromLbl;

    $('move').innerHTML =
      '<span class="blue">' +
      lead +
      '</span>. Иди <b>' +
      dir +
      '</b>, по циферблату на ' +
      clock +
      ' ч. ' +
      (fromId !== i - 1 ? 'По старым точкам повторно нажимать не нужно.' : '');

    $('guideHint').innerHTML = tiny
      ? 'Колёсико мыши — масштаб, перетаскивание — панорама. Наведи на точку для подробностей или нажми на неё.'
      : i === 1 && !m
        ? '<b>Найди портрет Ranger.</b> Первый кружок справа почти на уровне центра. Ветка снизу даёт Evasion, её пропусти.'
        : i === 3 && !m
          ? '<b>Вилка после №2.</b> Бери нижний узел Attack Speed. Верхний с 8% increased Projectile Damage оставь пустым.'
          : fromId && fromId !== i - 1
            ? '<b>Развилка.</b> Найди синий №' + fromId + ' и нажми соседний золотой №' + i + '.'
            : '<b>Один шаг — одно очко.</b> Колёсико мыши и перетаскивание двигают карту. Наведи курсор на любой пронумерованный узел для подсказки.';
  }

  function renderTreeSummary() {
    const box = $('treeSummary');
    if (!box || !window.PoE2.tools) return;
    const now = window.PoE2.tools.computeTreeStats(true);
    const full = window.PoE2.tools.computeTreeStats(false);
    const cs = window.PoE2.tools.computeCharacterStats();

    const cards = [
      ['Evasion Rating', `+${now.evasionPct}%`, `финал +${full.evasionPct}%`],
      ['Quiver Effect', `+${now.quiverEffectPct}%`, `финал +${full.quiverEffectPct}%`],
      ['Cold Penetration', `${now.coldPen}%`, `финал ${full.coldPen}%`],
      ['Attack + Skill Speed', `+${now.attackSpeed + now.skillSpeed + cs.falconAS}%`, `финал +${full.attackSpeed + full.skillSpeed + 12}%`],
      ['Movement Speed', `+${now.moveSpeed}%`, `финал +${full.moveSpeed}%`],
      ['Freeze Buildup', `+${now.freezeBuildup}%`, `финал +${full.freezeBuildup}%`],
      ['Deflection от EV', `${now.deflectionOfEv}%`, `финал ${full.deflectionOfEv}%`],
      ['Energy Shield', `+${now.esPct}%`, `финал +${full.esPct}%`],
      ['Атрибуты (дерево)', `${now.str}S / ${now.dex}D / ${now.int}I`, `итого ${cs.str}/${cs.dex}/${cs.int}`],
      ['Jewel Sockets', `${now.jewelSockets}`, `всего ${full.jewelSockets}`],
    ];

    const notables = [
      now.flags.beastialSkin && 'Beastial Skin (×2 Body EV)',
      now.flags.featheredFletching && 'Feathered Fletching',
      now.flags.subterfugeMask && 'Subterfuge Mask (ES→EV)',
      now.flags.unsight && 'Unsight (No Crits)',
      now.flags.markedForDeath && 'Marked for Death (Cull)',
      now.flags.catalysis && 'Catalysis (5% Phys→Ele)',
      now.flags.endlessMunitions && 'Endless Munitions (+1 Proj)',
      now.flags.gatheringWinds && 'Gathering Winds (Tailwind)',
      now.flags.mirageDeadeye && 'Mirage Deadeye',
    ].filter(Boolean);

    box.innerHTML =
      `<div class="treeSummaryGrid">${cards
        .map(([k, v, s]) => `<div class="statCard"><small>${k}</small><b>${v}</b><span>${s}</span></div>`)
        .join('')}</div>` +
      (notables.length
        ? `<div class="bar" style="margin-top:10px">${notables.map((n) => `<span class="badge ok">${n}</span>`).join('')}</div>`
        : '<p class="smallGuide" style="margin-top:8px">Ключевые Notables появятся здесь по мере отметки узлов.</p>');
  }

  function render() {
    const m = ss.m;
    const i = ss.i[m];
    const takenCount = ss.taken[m].length;
    const arr = graph[m].order;
    const n = arr[i];
    const max = arr.length - 1;
    const b = blocks[m];
    const bi = b.findIndex((t) => t[0] >= i);
    const part = b[bi];
    const takenHere = isTaken(m, i);
    const nxt = nextUntaken(m);

    $('basic').setAttribute('aria-pressed', String(!m));
    $('ascend').setAttribute('aria-pressed', String(!!m));
    $('stepnum').max = max;
    $('stepnum').value = i;
    $('stepmax').textContent = 'из ' + max;

    // Live expected points balance from Character Level + Campaign quests
    const pb = window.PoE2.tools.computePointsBalance();
    if (!m) {
      const badgeCls = pb.freePP > 0 ? 'gold' : pb.freePP < 0 ? 'warn' : 'ok';
      const deltaTxt =
        pb.freePP > 0
          ? `Свободно: +${pb.freePP}`
          : pb.freePP < 0
            ? `Вложено на ${-pb.freePP} больше расчётного`
            : 'Все очки распределены ✓';
      $('pointhelp').innerHTML =
        `Нажми <b>P</b>. По Lv ${state.lvl} (${state.lvl - 1}) + квестам (${pb.questPP + pb.doryaniPP}) ожидается <b>${pb.expectedPP} PP</b>. <span class="badge ${badgeCls}">${deltaTxt}</span>`;
    } else {
      const badgeCls = pb.freeAsc > 0 ? 'gold' : pb.freeAsc < 0 ? 'warn' : 'ok';
      $('pointhelp').innerHTML =
        `Трать здесь только Ascendancy Points (по 2 за Trial). По отмеченным Trials доступно <b>${pb.expectedAsc}/8</b>. <span class="badge ${badgeCls}">${pb.freeAsc > 0 ? 'Свободно: +' + pb.freeAsc : pb.freeAsc < 0 ? 'Отмечено больше Trials' : 'Синхронизировано ✓'}</span>`;
    }

    $('doneCount').textContent = 'Взято ' + takenCount + ' из ' + max;
    $('roadProgress').max = max;
    $('roadProgress').value = takenCount;
    $('pathCat').textContent = (m ? 'Deadeye' : 'Ranger') + '  /  ' + i + '  ·  ' + part[1];
    $('pathName').textContent = n.name + choiceLabel(i, n);
    $('copyNode').dataset.copy = n.name;
    $('copyNode').textContent = 'Copy name';
    $('pathEn').textContent = 'Passive ID ' + n.id + (takenHere ? '  ·  ✓ взято' : '  ·  не взято');

    // Node bonus + interactive overrides for Attribute nodes & Proximity Specialisation
    if (n.id === 42416) {
      const isNear = state.dist === 'near';
      $('bonus').innerHTML =
        `<b>Выбери специализацию дистанции (синхронизируется с Combat):</b>
         <div class="attrChoiceBar">
           <button type="button" data-prox="far" aria-pressed="${!isNear}">Far Shot (+20% > 7м)</button>
           <button type="button" data-prox="near" aria-pressed="${isNear}">Point Blank (+20% в упор)</button>
         </div>
         <p class="smallGuide" style="margin:8px 0 0">${isNear ? 'Для Point Blank узлы Death from Afar (№69–71) можно пропустить или заменить на Attack/Cold Damage.' : 'Основной маршрут рассчитан на Far Shot (> 7м) вместе с Death from Afar.'}</p>`;
    } else if (n.choice) {
      const activeCh = attrChoice(i, n);
      $('bonus').innerHTML =
        `<b>Выбери +5 к характеристике</b> <small>(по умолчанию: ${n.choice})</small>:
         <div class="attrChoiceBar">
           ${['Strength', 'Dexterity', 'Intelligence']
             .map(
               (ch) =>
                 `<button type="button" data-attr-pick="${ch}" aria-pressed="${activeCh === ch}">${ch}</button>`,
             )
             .join('')}
         </div>
         <p class="smallGuide" style="margin:7px 0 0">Выбор сразу пересчитывает твои Str/Dex/Int и Support Gem Capacity.</p>`;
    } else {
      let extra = '';
      if (!m && [69, 70, 71].includes(i) && state.dist === 'near') {
        extra =
          '<br><span class="badge warn" style="margin-top:6px">Выбран Point Blank: бонусы > 6м не работают в упор</span>';
      }
      $('bonus').innerHTML = (n.s.join('<br>') || 'Jewel Socket. Сюда можно вставить Jewel позднее.') + extra;
    }

    // Live character attributes readout
    const cs = window.PoE2.tools.computeCharacterStats();
    $('attr').innerHTML =
      `Текущие статы с дерева + базы + вещей: <b>${cs.str} Str</b> · <b>${cs.dex} Dex</b> · <b>${cs.int} Int</b>` +
      (cs.alerts.length ? ` <span class="badge warn">${cs.alerts.length} нехватка</span>` : ' <span class="badge ok">Требования OK</span>');

    $('advice').textContent = part[2];
    $('backStep').disabled = i === 1;
    $('fwdStep').disabled = i === max;
    $('undoStep').disabled = takenCount === 0;
    $('undoStep').textContent = takenHere ? 'Снять №' + i : 'Отменить посл.';

    const allDone = takenCount === max;
    $('takeStep').disabled = allDone && i === max;
    $('takeStep').textContent = takenHere
      ? allDone
        ? 'Все узлы взяты ✓'
        : 'К следующему (№' + nxt + ') →'
      : i === nxt
        ? 'Взял №' + i + ' →'
        : 'Отметить до №' + i;

    const singleBtn = $('toggleSingleStep');
    if (singleBtn) {
      singleBtn.hidden = i === nxt || takenHere;
      singleBtn.textContent = 'Взять только №' + i;
    }

    $('groups').innerHTML = b
      .map(
        ([end, title], j) =>
          '<option value="' +
          (j ? b[j - 1][0] + 1 : 1) +
          '">' +
          (j ? b[j - 1][0] + 1 : 1) +
          '–' +
          end +
          '　' +
          title +
          '</option>',
      )
      .join('');
    $('groups').selectedIndex = bi;

    draw();
    renderTreeSummary();
    if ($('listWrap').open) listing();
    persist();
    $('stepSaved').textContent = local ? 'Сохранено' : 'До закрытия вкладки';
  }

  function listing() {
    const m = ss.m;
    const takenSet = new Set(ss.taken[m]);
    const i = ss.i[m];
    const v = $('findStep').value.trim().toLowerCase().replace(/^№/, '');
    $('allSteps').innerHTML =
      graph[m].order
        .map((n, j) => {
          if (!j) return '';
          const hay = (n.name + ' ' + n.s.join(' ') + choiceLabel(j, n) + (n.id === 42416 ? ' Far Shot Point Blank' : '')).toLowerCase();
          if (v && !(String(j) === v || String(n.id) === v || hay.includes(v))) return '';
          const done = takenSet.has(j);
          return (
            '<button data-i="' +
            j +
            '" class="' +
            (i === j ? 'focused ' : '') +
            (done ? 'done' : '') +
            '"><strong>' +
            (done ? '✓' : '') +
            j +
            '</strong><span>' +
            n.name +
            choiceLabel(j, n) +
            '<small>' +
            (n.from ? 'От №' + n.from : 'От старта') +
            ' · ' +
            (n.id === 42416 ? 'Far Shot / Point Blank' : n.s.join(' / ') || 'Jewel Socket') +
            '</small></span></button>'
          );
        })
        .join('') || 'Ничего не найдено в этой вкладке.';
  }

  function goto(n, resetCam = true) {
    ss.i[ss.m] = Math.max(1, Math.min(graph[ss.m].order.length - 1, Math.floor(+n) || 1));
    if (resetCam) {
      wide = false;
      cam.custom = false;
    }
    render();
  }

  function switchTreeTab(m) {
    ss.m = m;
    wide = false;
    cam.custom = false;
    $('findStep').value = '';
    render();
  }

  function zoomBy(factor, anchorSvgX = 310, anchorSvgY = 220) {
    const oldScale = 620 / cam.span;
    const worldX = cam.x + (anchorSvgX - 310) / oldScale;
    const worldY = cam.y + (anchorSvgY - 220) / oldScale;
    cam.span = Math.max(700, Math.min(18000, cam.span * factor));
    const newScale = 620 / cam.span;
    cam.x = worldX - (anchorSvgX - 310) / newScale;
    cam.y = worldY - (anchorSvgY - 220) / newScale;
    cam.custom = true;
    draw();
  }

  function wirePanZoomAndTooltips() {
    const svg = $('plot');
    const tip = $('treeTooltip');
    if (!svg) return;

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origCamX = 0;
    let origCamY = 0;

    svg.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const rect = svg.getBoundingClientRect();
        const sx = ((e.clientX - rect.left) / rect.width) * 620;
        const sy = ((e.clientY - rect.top) / rect.height) * 440;
        zoomBy(e.deltaY > 0 ? 1.18 : 0.84, sx, sy);
      },
      { passive: false },
    );

    svg.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      origCamX = cam.x;
      origCamY = cam.y;
      svg.classList.add('dragging');
      svg.setPointerCapture(e.pointerId);
    });

    svg.addEventListener('pointermove', (e) => {
      const rect = svg.getBoundingClientRect();
      if (dragging) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.hypot(dx, dy) > 4) moved = true;
        if (moved) {
          const svgDx = (dx / rect.width) * 620;
          const svgDy = (dy / rect.height) * 440;
          const scale = 620 / cam.span;
          cam.x = origCamX - svgDx / scale;
          cam.y = origCamY - svgDy / scale;
          cam.custom = true;
          if (tip) tip.hidden = true;
          draw();
        }
        return;
      }
      // Hover tooltip
      if (!tip) return;
      const g = e.target.closest('g[data-i]');
      if (!g) {
        tip.hidden = true;
        return;
      }
      const stepIdx = +g.dataset.i;
      const node = graph[ss.m].order[stepIdx];
      if (!node) return;
      const done = isTaken(ss.m, stepIdx);
      const lines = node.choice
        ? ['+5 ' + attrChoice(stepIdx, node) + ' (настраивается)']
        : node.s.length
          ? node.s
          : node.id === 42416
            ? [state.dist === 'near' ? 'Point Blank' : 'Far Shot']
            : ['Jewel Socket'];
      tip.innerHTML = `<b>№${stepIdx} · ${node.name}</b><small>${done ? '✓ Взято' : 'Не взято'}</small>${lines.map((l) => `<div>${l}</div>`).join('')}`;
      tip.hidden = false;
      const tx = Math.min(rect.width - 240, Math.max(8, e.clientX - rect.left + 14));
      const ty = Math.min(rect.height - 90, Math.max(8, e.clientY - rect.top + 14));
      tip.style.left = tx + 'px';
      tip.style.top = ty + 'px';
    });

    const endDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      svg.classList.remove('dragging');
      try {
        svg.releasePointerCapture(e.pointerId);
      } catch {}
    };
    svg.addEventListener('pointerup', endDrag);
    svg.addEventListener('pointercancel', endDrag);
    svg.addEventListener('pointerleave', () => {
      if (tip) tip.hidden = true;
    });

    svg.addEventListener('click', (e) => {
      if (moved) return;
      const elem = e.target.closest('[data-i]');
      if (elem) goto(+elem.dataset.i, false);
    });
  }

  function initPassives() {
    $('basic').onclick = () => switchTreeTab(0);
    $('ascend').onclick = () => switchTreeTab(1);
    $('stepnum').onchange = (e) => goto(e.target.value);
    $('groups').onchange = (e) => goto(e.target.value);
    $('backStep').onclick = () => goto(ss.i[ss.m] - 1);
    $('fwdStep').onclick = () => goto(ss.i[ss.m] + 1);
    $('resume').onclick = () => goto(nextUntaken(ss.m));

    $('takeStep').onclick = () => {
      const m = ss.m;
      const i = ss.i[m];
      if (isTaken(m, i)) {
        goto(nextUntaken(m));
        return;
      }
      const nextArr = ss.taken[m].slice();
      for (let k = 1; k <= i; k++) nextArr.push(k);
      syncTaken(m, nextArr);
      goto(nextUntaken(m));
    };

    const singleBtn = $('toggleSingleStep');
    if (singleBtn) {
      singleBtn.onclick = () => {
        const m = ss.m;
        const i = ss.i[m];
        const nextArr = ss.taken[m].concat(i);
        syncTaken(m, nextArr);
        render();
      };
    }

    $('undoStep').onclick = () => {
      const m = ss.m;
      const i = ss.i[m];
      if (!ss.taken[m].length) return;
      if (isTaken(m, i)) {
        syncTaken(
          m,
          ss.taken[m].filter((x) => x !== i),
        );
        render();
      } else {
        const popped = ss.taken[m][ss.taken[m].length - 1];
        syncTaken(m, ss.taken[m].slice(0, -1));
        goto(popped);
      }
    };

    $('zoom').onclick = () => {
      wide = !wide;
      cam.custom = false;
      draw();
    };
    const zIn = $('zoomIn');
    const zOut = $('zoomOut');
    const zCenter = $('centerNode');
    if (zIn) zIn.onclick = () => zoomBy(0.75);
    if (zOut) zOut.onclick = () => zoomBy(1.33);
    if (zCenter) {
      zCenter.onclick = () => {
        wide = false;
        cam.custom = false;
        draw();
      };
    }
    $('showFrom').onclick = () => {
      const m = ss.m;
      const origin = graph[m].order[ss.i[m]].from;
      goto(origin || 1);
    };

    $('bonus').onclick = (e) => {
      const attrBtn = e.target.closest('[data-attr-pick]');
      if (attrBtn) {
        ss.attrChoices[String(ss.i[ss.m])] = attrBtn.dataset.attrPick;
        render();
        return;
      }
      const proxBtn = e.target.closest('[data-prox]');
      if (proxBtn) {
        state.dist = proxBtn.dataset.prox;
        if ($('dist')) $('dist').value = state.dist;
        render();
        if (typeof gems === 'function') gems();
      }
    };

    $('findStep').oninput = listing;
    $('allSteps').onclick = (e) => {
      const elem = e.target.closest('[data-i]');
      if (elem) {
        goto(+elem.dataset.i);
        $('atop').scrollIntoView({ block: 'start' });
      }
    };
    $('listWrap').ontoggle = () => {
      if ($('listWrap').open) listing();
    };

    wirePanZoomAndTooltips();
    Object.assign(treeApi, { graph, render, goto, switchTreeTab, ready: true });
    render();
  }

  window.PoE2.initPassives = initPassives;
})();
