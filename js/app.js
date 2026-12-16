(function () {
  const B = window.PoE2.build;
  const drawer = el('drawer');
  const cmdDialog = el('cmdDialog');
  const profileDialog = el('profileDialog');
  const keysDialog = el('keysDialog');

  let topic = 'camp';
  window.PoE2.topic = topic;

  const panel = () => (topic === 'camp' ? (drawer.open ? c.bench : 'camp') : topic);
  window.panel = panel;

  function toggleMenu(open) {
    document.body.classList.toggle('menuOpen', open);
    el('openNav').setAttribute('aria-expanded', String(open));
    el('shade').hidden = !open;
  }
  window.toggleMenu = toggleMenu;

  function showPanel() {
    for (const id of Object.keys(B.topics)) {
      const node = el(id);
      if (node) node.hidden = id !== topic && id !== panel();
      const navBtn = el('go-' + id);
      if (navBtn) navBtn.setAttribute('aria-pressed', String(id === topic));
    }
    el('mobTitle').textContent = B.topics[topic];
    el('phaseRow').hidden = !['skills', 'supports', 'combat'].includes(panel());
    el('workspace').hidden = panel() === 'camp';
    el('inlinePanel').value = c.bench;
    if (topic === 'camp' && !drawer.open) renderRoute();
    refresh();
  }

  function tab(id) {
    topic = Object.hasOwn(B.topics, id) ? id : 'camp';
    window.PoE2.topic = topic;
    c.topic = topic;
    if (drawer.open) {
      drawer.close();
      el('dock').append(el('workspace'));
    }
    document.body.classList.toggle('compact', topic !== 'camp');
    toggleMenu(false);
    showPanel();
  }
  window.tab = tab;

  function openPanel(id) {
    if (!Object.hasOwn(B.topics, id) || id === 'camp') return;
    if (topic !== 'camp') {
      tab(id);
      window.scrollTo(0, 0);
      return;
    }
    c.bench = id;
    if (!drawer.open) {
      drawer.append(el('workspace'));
      drawer.showModal();
    }
    showPanel();
    drawer.scrollTop = 0;
  }
  window.openPanel = openPanel;

  function refresh() {
    const iceShotLv = skillLv('ice_shot');
    const light =
      w.mode === 'light' ||
      (w.mode === 'auto' && (stageIdx === 0 || !iceShotLv || B.gemReqLevel[iceShotLv] > state.lvl));
    idx = light ? 0 : Math.max(1, stageIdx);
    el('phase').value = w.mode;
    el('phaseHint').textContent = light ? 'Lightning Arrow + Lightning Rod' : 'Ice Shot + Snipe';
    el('phaseHint').textContent +=
      stageIdx >= 1 && light ? ' · Отметь полученный Ice Shot в списке навыков или выбери его вручную.' : '';
    el('modes').hidden = idx < 4;
    el('rangeBlock').hidden = light;
    el('mobLevel').textContent = 'Level ' + state.lvl;

    switch (panel()) {
      case 'skills':
        if (!el('routeGems').children.length) {
          table(
            'routeGems',
            B.routeTips.slice(1).map((s, i) => ['Gem ' + (i + 1) + ' · Hero ' + B.gemReqLevel[i + 1], s]),
          );
        }
        el('swap').open = idx === 1 || stageIdx === 1;
        updatePick();
        break;
      case 'supports':
        updateSup();
        gems();
        break;
      case 'atlas':
        if (!treeApi.ready) window.PoE2.initPassives();
        else treeApi.render();
        break;
      case 'combat':
        el('combatTitle').textContent = B.stages[idx][1];
        el('rotation').textContent = rotation();
        el('clear').textContent = light
          ? 'Стреляй Lightning Arrow в ближайшую группу. Lightning Rod прибереги для плотных групп и противников с большим запасом Life.'
          : 'Атакуй Ice Shot. Активный Herald of Ice помогает зачищать соседние группы. Для Rare Monsters добавляй доступные усиления.';
        el('fightTip').textContent = light
          ? 'Если взял Frost Bomb и хватает Intelligence, брось её на босса перед Lightning Rod ради Elemental Exposure. Нет Frost Bomb — сразу ставь Lightning Rod.'
          : idx === 1
            ? 'Если Freezing Salvo нет, замораживай самим Ice Shot. Пока нет Barrage, после Freeze используй Snipe напрямую.'
            : 'Если используешь Barrage, следом сразу нажимай Snipe. Отпусти Snipe в идеальный момент (вспышка на тетиве / звон), пока босс ещё Frozen.';
        gems();
        break;
      case 'weapon':
      case 'armour':
      case 'flasks': {
        const gp = gearPanels(state.lvl);
        for (const [id, val] of Object.entries(gp)) el(id + 'Body').innerHTML = val;
        document.querySelectorAll('.gearLvl').forEach((t) => (t.textContent = 'Character Level ' + state.lvl));
        break;
      }
      case 'craft':
        renderCraftingPage();
        break;
      case 'endgame':
        renderEndgamePage();
        break;
      case 'loot':
        window.PoE2.tools.wireLootParser();
        break;
      case 'tools':
        window.PoE2.tools.renderToolsPage();
        break;
    }
    checks();
    persist();
  }
  window.refresh = refresh;

  function showMilestone(lvl) {
    const bar = el('milestoneBar');
    if (!bar) return;
    const ms = B.milestones[lvl];
    if (!ms) {
      bar.hidden = true;
      return;
    }
    bar.hidden = false;
    bar.innerHTML =
      `<div>${icon('spark')} <b>Рубеж: ${ms.title}</b> — ${ms.text}</div>` +
      `<div class="bar"><button type="button" class="primary smallbtn" data-open="${ms.target}">Открыть →</button><button type="button" class="smallbtn" id="closeMs" aria-label="Скрыть">✕</button></div>`;
    el('closeMs').onclick = () => (bar.hidden = true);
  }

  function go(v, reset = true, notifyMilestone = false) {
    const prevLvl = state.lvl;
    state.lvl = Math.max(1, Math.min(100, Math.floor(+v) || 1));
    stageIdx = B.stages.reduce((j, a, i) => (a[0] <= state.lvl ? i : j), 0);
    el('lvl').value = state.lvl;
    if (reset && w.follow) {
      w.gem = autoGem(state.lvl);
      w.alt = -1;
    }
    if (notifyMilestone && state.lvl !== prevLvl) showMilestone(state.lvl);
    refresh();
  }
  window.go = go;

  function applyHudMode() {
    document.body.classList.toggle('hudMode', !!state.hud);
    const btn = el('hudBtn');
    if (btn) btn.setAttribute('aria-pressed', String(!!state.hud));
  }

  function syncAllUI() {
    running = false;
    el('spirit').value = state.spirit;
    el('dist').value = state.dist;
    document.querySelectorAll('#spells input').forEach((inp, i) => {
      inp.checked = state.active.includes(i);
    });
    applyHudMode();
    updateSpirit();
    overall();
    if (treeApi.ready) treeApi.render();
    go(state.lvl, false, false);
    tab(c.topic);
    running = true;
    writeStorageNow();
    if (topic === 'camp') quick();
  }
  window.PoE2.syncAllUI = syncAllUI;

  // ===== Global Command Palette (Ctrl+K / /) =====
  let cmdItems = [];
  let cmdActiveIdx = 0;

  function buildSearchIndex() {
    const items = [];
    for (const [id, label] of Object.entries(B.topics)) {
      items.push({
        title: label,
        sub: 'Раздел памятки',
        cat: 'Раздел',
        hay: (label + ' ' + id).toLowerCase(),
        run: () => tab(id),
      });
    }
    items.push(
      {
        title: 'Рентген вещи + Алхимия (Ctrl+C → Build Fit)',
        sub: 'Оценка 0–100, рентген модов и пошаговый симулятор крафта от дешёвого к дорогому',
        cat: 'Оценщик',
        hay: 'рентген оценщик алхимия крафт проверка вещи build fit ctrl+c шлем броня ботинки кольцо амулет',
        run: () => window.PoE2.tools.openGearAI('inspect'),
      },
      {
        title: 'Эталон локации (100/100 + фильтры Trade Market)',
        sub: 'Идеальный предмет под твой Act/ilvl (база, 6 модов, руны) и что вбить в магазине',
        cat: 'Оценщик',
        hay: 'эталон локации идеал 100 trade market магазин фильтр покупка акт ilvl лук колчан',
        run: () => window.PoE2.tools.openGearAI('ideal'),
      },
      {
        title: 'Сравнить 2 вещи (A vs B · любой слот)',
        sub: 'Построчная разница характеристик и вердикт «надевать / оставить»',
        cat: 'Оценщик',
        hay: 'сравнить сравнение двух вещей bow quiver boots helmet amulet ring',
        run: () => window.PoE2.tools.openGearAI('compare'),
      },
      {
        title: 'Примерочная · Аудит комплекта (Слабое звено)',
        sub: 'Все 14 слотов с оценками и автоматический поиск самого слабого слота',
        cat: 'Оценщик',
        hay: 'примерочная аудит комплекта слабое звено слоты wardrobe gear',
        run: () => window.PoE2.tools.openGearAI('wardrobe'),
      },
    );
    B.acts.forEach((list, a) => {
      list.forEach((z, j) => {
        items.push({
          title: `Act ${a + 1} · ${z[0]}`,
          sub: `${z[2]} — ${z[1].slice(0, 78)}…`,
          cat: 'Campaign',
          hay: (`act ${a + 1} ` + z[0] + ' ' + z[1] + ' ' + z[2]).toLowerCase(),
          run: () => {
            tab('camp');
            jump(a, j);
          },
        });
      });
    });
    B.skills.forEach((sk) => {
      items.push({
        title: sk.name,
        sub: `Skill Gem (min Lv ${sk.minGem}) — ${sk.why.slice(0, 72)}`,
        cat: 'Skill',
        hay: (sk.name + ' ' + sk.why).toLowerCase(),
        run: () => openPanel('skills'),
      });
    });
    B.supportTiers.forEach((tierList, t) => {
      tierList.forEach((sup) => {
        items.push({
          title: `${sup.name} → ${sup.skill}`,
          sub: `Support Tier ${t} — ${sup.note}`,
          cat: 'Support',
          hay: (sup.name + ' ' + sup.skill + ' ' + sup.note).toLowerCase(),
          run: () => {
            w.tier = t;
            openPanel('supports');
          },
        });
      });
    });
    B.spiritSkills.forEach((sp) => {
      items.push({
        title: `${sp.name} (${sp.cost} Spirit)`,
        sub: sp.note,
        cat: 'Spirit',
        hay: (sp.name + ' ' + sp.note).toLowerCase(),
        run: () => openPanel('spiritPage'),
      });
    });
    window.PoE2.treeGraph.forEach((g, m) => {
      g.order.forEach((n, j) => {
        if (!j) return;
        items.push({
          title: `${m ? 'Deadeye' : 'Ranger'} №${j} · ${n.name}`,
          sub: n.s.join(' / ') || (n.choice ? '+5 ' + n.choice : 'Jewel Socket'),
          cat: 'Passive',
          hay: (`${m ? 'deadeye' : 'ranger'} ${j} ${n.name} ${n.s.join(' ')} ${n.choice || ''}`).toLowerCase(),
          run: () => {
            openPanel('atlas');
            if (!treeApi.ready) window.PoE2.initPassives();
            treeApi.switchTreeTab(m);
            treeApi.goto(j);
          },
        });
      });
    });
    B.charms.forEach((ch) => {
      items.push({
        title: ch.name,
        sub: `${ch.effect} — ${ch.when.slice(0, 70)}`,
        cat: 'Charm',
        hay: (ch.name + ' ' + ch.effect + ' ' + ch.when).toLowerCase(),
        run: () => openPanel('flasks'),
      });
    });
    B.endgame.steps.forEach((eg) => {
      items.push({
        title: eg.title,
        sub: `${eg.phase} — ${eg.detail.slice(0, 72)}`,
        cat: 'Endgame',
        hay: (eg.title + ' ' + eg.phase + ' ' + eg.detail).toLowerCase(),
        run: () => tab('endgame'),
      });
    });
    return items;
  }

  function renderCmdResults() {
    const q = el('cmdInput').value.trim().toLowerCase();
    const matched = q ? cmdItems.filter((it) => it.hay.includes(q)).slice(0, 28) : cmdItems.slice(0, 14);
    cmdActiveIdx = Math.min(cmdActiveIdx, Math.max(0, matched.length - 1));
    const box = el('cmdResults');
    if (!matched.length) {
      box.innerHTML = '<p class="smallGuide" style="padding:12px">Ничего не найдено. Попробуй: Geonor, Snipe, Fork, Quiver, Subterfuge, Salvage.</p>';
      return;
    }
    box.innerHTML = matched
      .map(
        (it, i) =>
          `<button type="button" class="cmdItem ${i === cmdActiveIdx ? 'active' : ''}" data-cidx="${i}"><span><b>${it.title}</b><small>${it.sub}</small></span><span class="badge">${it.cat}</span></button>`,
      )
      .join('');
    box.onclick = (e) => {
      const btn = e.target.closest('[data-cidx]');
      if (!btn) return;
      const chosen = matched[+btn.dataset.cidx];
      cmdDialog.close();
      if (chosen) chosen.run();
    };
    box._matched = matched;
  }

  function openCmdPalette() {
    if (!cmdItems.length) cmdItems = buildSearchIndex();
    el('cmdInput').value = '';
    cmdActiveIdx = 0;
    cmdDialog.showModal();
    renderCmdResults();
    el('cmdInput').focus();
  }

  // ===== Profile Manager Dialog =====
  function renderProfileModal() {
    const list = window.PoE2.storage.profileStore.list;
    const activeId = window.PoE2.storage.profileStore.activeId;
    el('profileList').innerHTML = list
      .map((p) => {
        const isCur = p.id === activeId;
        const st = isCur ? state : p.state;
        const actNum = (st.guide?.act ?? 0) + 1;
        return `<div class="profileRow ${isCur ? 'current' : ''}">
          <div>
            <b>${window.PoE2.tools.escapeHtml(p.name)}</b> ${isCur ? '<span class="badge ok">Активен</span>' : ''}<br>
            <small>Act ${actNum} · Level ${st.lvl || 1} · Passive ${(isCur ? treeApi.ss.taken[0].length : p.tree?.taken?.[0]?.length ?? p.tree?.d?.[0] ?? 0)}/123</small>
          </div>
          <div class="bar">
            ${isCur ? '' : `<button type="button" class="smallbtn primary" data-pswitch="${p.id}">Выбрать</button>`}
            ${list.length > 1 ? `<button type="button" class="smallbtn dangerBtn" data-pdel="${p.id}" title="Удалить">✕</button>` : ''}
          </div>
        </div>`;
      })
      .join('');
    el('renameInput').value = window.PoE2.storage.getActiveProfile().name;
  }

  function openProfileModal() {
    renderProfileModal();
    profileDialog.showModal();
  }

  // ===== Sidebar Navigation & Initial Wiring =====
  function buildSidebar() {
    for (const [id, label] of Object.entries(B.topics)) {
      if (B.navGroups[id]) {
        el('topics').insertAdjacentHTML('beforeend', `<div class="groupTitle">${B.navGroups[id]}</div>`);
      }
      const b = document.createElement('button');
      b.id = 'go-' + id;
      b.innerHTML = icon(id) + label;
      b.onclick = () => {
        tab(id);
        window.scrollTo(0, 0);
      };
      el('topics').append(b);
      if (id !== 'camp') el('inlinePanel').add(new Option(label, id));
    }
    document.querySelectorAll('[data-icon]').forEach((n) => {
      n.insertAdjacentHTML('afterbegin', icon(n.dataset.icon));
    });
  }

  function wireGlobalEvents() {
    drawer.onclose = () => {
      el('dock').append(el('workspace'));
      if (topic === 'camp') {
        el('workspace').hidden = true;
        el('oldchecks').hidden = true;
        quick();
      }
    };
    const closeOnBackdrop = (dlg) => {
      dlg.addEventListener('click', (e) => {
        if (e.target === dlg) {
          const r = dlg.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
        }
      });
    };
    [drawer, cmdDialog, profileDialog, keysDialog].forEach(closeOnBackdrop);

    el('inlinePanel').onchange = (e) => openPanel(e.target.value);
    el('toRoute').onclick = () => drawer.close();

    document.addEventListener('click', (e) => {
      const dest = e.target.closest('[data-work],[data-open]');
      if (dest) {
        const target = dest.dataset.work || dest.dataset.open;
        if (target === 'endgame') tab('endgame');
        else openPanel(target);
      }
    });

    el('openNav').onclick = () => toggleMenu(!document.body.classList.contains('menuOpen'));
    el('shade').onclick = () => toggleMenu(false);
    el('mobLevel').onclick = () => {
      toggleMenu(true);
      el('lvl').focus();
      el('lvl').select();
    };
    el('mobSearch').onclick = openCmdPalette;

    el('searchBtn').onclick = openCmdPalette;
    el('keysBtn').onclick = () => keysDialog.showModal();
    el('closeKeys').onclick = () => keysDialog.close();
    el('hudBtn').onclick = () => {
      state.hud = !state.hud;
      applyHudMode();
      persist();
    };
    el('profileBtn').onclick = openProfileModal;
    el('closeProfiles').onclick = () => profileDialog.close();

    el('profileList').onclick = (e) => {
      const sw = e.target.closest('[data-pswitch]');
      if (sw) {
        switchProfile(sw.dataset.pswitch);
        renderProfileModal();
        return;
      }
      const del = e.target.closest('[data-pdel]');
      if (del && confirm('Удалить этот профиль безвозвратно?')) {
        deleteProfile(del.dataset.pdel);
        renderProfileModal();
      }
    };
    el('addProfileBtn').onclick = () => {
      const name = el('newProfileName').value.trim();
      createProfile(name);
      el('newProfileName').value = '';
      renderProfileModal();
    };
    el('renameBtn').onclick = () => {
      renameProfile(window.PoE2.storage.profileStore.activeId, el('renameInput').value);
      renderProfileModal();
    };
    el('resetProfileBtn').onclick = () => {
      if (confirm('Сбросить весь прогресс текущего персонажа до Act 1, Level 1? (Скачай JSON заранее, если нужен бэкап)')) {
        resetCurrentProfile();
        profileDialog.close();
      }
    };

    el('cmdInput').oninput = () => {
      cmdActiveIdx = 0;
      renderCmdResults();
    };
    el('cmdInput').onkeydown = (e) => {
      const matched = el('cmdResults')._matched || [];
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdActiveIdx = Math.min(matched.length - 1, cmdActiveIdx + 1);
        renderCmdResults();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdActiveIdx = Math.max(0, cmdActiveIdx - 1);
        renderCmdResults();
      } else if (e.key === 'Enter' && matched[cmdActiveIdx]) {
        e.preventDefault();
        const chosen = matched[cmdActiveIdx];
        cmdDialog.close();
        chosen.run();
      }
    };

    // Level & build controls
    el('dist').value = state.dist;
    el('dist').onchange = () => {
      state.dist = el('dist').value;
      gems();
      if (treeApi.ready) treeApi.render();
      persist();
    };
    el('maps').onclick = () => {
      state.boss = false;
      gems();
      persist();
    };
    el('boss').onclick = () => {
      state.boss = true;
      gems();
      persist();
    };
    el('less').onclick = () => go(state.lvl - 1, true, true);
    el('more').onclick = () => go(state.lvl + 1, true, true);
    el('lvl').oninput = (e) => {
      const v = +e.target.value;
      if (v >= 1 && v <= 100 && Number.isInteger(v)) {
        const val = e.target.value;
        go(v, true, true);
        e.target.value = val;
      }
    };
    el('lvl').onchange = (e) => {
      if (e.target.value !== String(state.lvl)) go(e.target.value || state.lvl, true, true);
    };
    el('lvl').addEventListener('focus', () => el('lvl').select());
    el('phase').onchange = (e) => {
      w.mode = e.target.value;
      refresh();
    };

    // Info, Export, Import
    el('infoBtn').onclick = () => {
      toggleMenu(false);
      el('saveInfo').hidden = !el('saveInfo').hidden;
      window.scrollTo(0, 0);
    };
    el('export').onclick = exportSave;
    el('importBtn').onclick = () => el('file').click();
    el('file').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      e.target.value = '';
      try {
        if (f.size > 300000) throw Error('size');
        const { data, tree, profileName } = readSave(await f.text());
        if (
          !confirm(
            `Загрузить Act ${data.guide.act + 1}, Character Level ${data.lvl}${profileName ? ` (${profileName})` : ''}? Это заменит прогресс активного профиля.`,
          )
        ) {
          return;
        }
        applyLoadedState(data, tree);
        syncAllUI();
        notice(`Загружен прогресс · Act ${c.act + 1} · Character Level ${state.lvl}.`);
      } catch {
        running = true;
        notice('Не удалось загрузить файл. Выбери JSON, созданный кнопкой «Скачать прогресс».');
      }
    };

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const typing = ['input', 'textarea', 'select'].includes(tag);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCmdPalette();
        return;
      }
      if (e.key === 'Escape') {
        toggleMenu(false);
        return;
      }
      if (typing || cmdDialog.open || profileDialog.open || keysDialog.open) return;

      if (e.key === '/') {
        e.preventDefault();
        openCmdPalette();
      } else if (e.key === '?') {
        e.preventDefault();
        keysDialog.showModal();
      } else if (panel() === 'atlas' && treeApi.ready) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          el('backStep').click();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          el('fwdStep').click();
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          el('takeStep').click();
        }
      } else if (panel() === 'camp' && /^[1-6]$/.test(e.key)) {
        const a = +e.key - 1;
        jump(a, c.pos[a]);
      }
    });

    // Global copy-to-clipboard toast
    let copyTimer;
    document.addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-copy]');
      if (!btn) return;
      const val = btn.dataset.copy;
      let ok = false;
      try {
        await navigator.clipboard.writeText(val);
        ok = true;
      } catch {
        const field = document.createElement('textarea');
        field.value = val;
        field.style.position = 'fixed';
        field.style.top = '0';
        (drawer.open ? drawer : document.body).append(field);
        field.select();
        try {
          ok = document.execCommand('copy');
        } catch {}
        field.remove();
      }
      const msg = el('copyMsg');
      (drawer.open ? drawer : document.body).append(msg);
      msg.textContent = ok ? 'Скопировано · ' + val : val;
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        msg.textContent = '';
      }, 2100);
    });
  }

  // Boot sequence
  buildSidebar();
  initBuildEvents();
  initCampaignEvents();
  window.PoE2.tools.initSnipeTrainer();
  window.PoE2.tools.wireLootParser();
  wireGlobalEvents();
  syncAllUI();
})();
