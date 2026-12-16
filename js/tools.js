window.PoE2 = window.PoE2 || {};

(function () {
  const B = window.PoE2.build;

  function isZoneDone(a, i) {
    return !!c.marks[a + '-' + i];
  }

  function computePointsBalance() {
    let questPP = 0;
    let trialsCamp = 0;
    B.acts.forEach((list, a) => {
      list.forEach((step, i) => {
        if (!isZoneDone(a, i)) return;
        if (step[2].includes('Passive Points')) questPP += 2;
        if (step[2].includes('Ascendancy Points')) trialsCamp += 2;
      });
    });
    const doryaniPP = state.endgame?.eg_doryani ? 2 : 0;
    const expectedPP = Math.max(0, state.lvl - 1) + questPP + doryaniPP;
    const allocatedPP = treeApi.ss.taken[0].length;

    const trialsEnd = (state.endgame?.eg_trial3 ? 2 : 0) + (state.endgame?.eg_trial4 ? 2 : 0);
    const expectedAsc = Math.min(8, trialsCamp + trialsEnd);
    const allocatedAsc = treeApi.ss.taken[1].length;

    return {
      questPP,
      doryaniPP,
      expectedPP,
      allocatedPP,
      freePP: expectedPP - allocatedPP,
      expectedAsc,
      allocatedAsc,
      freeAsc: expectedAsc - allocatedAsc,
    };
  }

  function getAttrChoice(stepIdx, node) {
    return treeApi.ss.attrChoices[String(stepIdx)] || node.choice || 'Dexterity';
  }

  function computeTreeStats(onlyTaken = true) {
    const G = window.PoE2.treeGraph;
    const res = {
      str: 0,
      dex: 0,
      int: 0,
      dexPct: 0,
      evasionPct: 0,
      evasionMovingPct: 0,
      evasionHitPct: 0,
      bodyEvasionPct: 0,
      esPct: 0,
      esDelayPct: 0,
      quiverEffectPct: 0,
      coldPen: 0,
      frozenColdRes: 0,
      freezeBuildup: 0,
      empFreezeBuildup: 0,
      empExtraCold: 0,
      attackSpeed: 0,
      skillSpeed: 0,
      moveSpeed: 0,
      projSpeed: 0,
      projDmg: 0,
      projDmgFar: 0,
      bowDmg: 0,
      coldDmg: 0,
      elemDmg: 0,
      heraldDmg: 0,
      heraldColdDmg: 0,
      accuracyPct: 0,
      deflectionOfEv: 0,
      markEffect: 0,
      markSpeed: 0,
      flaskRecovery: 0,
      surpassingArrow: 0,
      fireRes: 0,
      coldRes: 0,
      lightRes: 0,
      chaosRes: 0,
      jewelSockets: 0,
      flags: {
        featheredFletching: false,
        subterfugeMask: false,
        beastialSkin: false,
        falconTechnique: false,
        unsight: false,
        markedForDeath: false,
        markedForSickness: false,
        catalysis: false,
        endlessMunitions: false,
        gatheringWinds: false,
        mirageDeadeye: false,
      },
    };

    const parseLine = (line) => {
      let m;
      if ((m = line.match(/^\+(\d+) to Dexterity$/))) res.dex += +m[1];
      else if ((m = line.match(/^\+(\d+) to Intelligence$/))) res.int += +m[1];
      else if ((m = line.match(/^\+(\d+) to Strength$/))) res.str += +m[1];
      else if ((m = line.match(/^(\d+)% increased Dexterity$/))) res.dexPct += +m[1];
      else if ((m = line.match(/^(\d+)% increased Evasion Rating$/))) res.evasionPct += +m[1];
      else if ((m = line.match(/^(\d+)% increased Evasion Rating while moving$/))) res.evasionMovingPct += +m[1];
      else if ((m = line.match(/^(\d+)% increased Evasion Rating if you have Hit/))) res.evasionHitPct += +m[1];
      else if ((m = line.match(/^(\d+)% increased Evasion Rating from Equipped Body Armour$/))) {
        res.bodyEvasionPct += +m[1];
        res.flags.beastialSkin = true;
      } else if ((m = line.match(/^(\d+)% increased maximum Energy Shield$/))) res.esPct += +m[1];
      else if ((m = line.match(/^(\d+)% faster start of Energy Shield Recharge$/))) res.esDelayPct += +m[1];
      else if ((m = line.match(/^(\d+)% increased bonuses gained from Equipped Quiver$/))) res.quiverEffectPct += +m[1];
      else if ((m = line.match(/^Damage Penetrates (\d+)% Cold Resistance$/))) res.coldPen += +m[1];
      else if ((m = line.match(/^Enemies Frozen by you have -(\d+)% to Cold Resistance$/))) res.frozenColdRes += +m[1];
      else if ((m = line.match(/^(\d+)% increased Freeze Buildup$/))) res.freezeBuildup += +m[1];
      else if ((m = line.match(/^(\d+)% increased Freeze Buildup with Empowered Attacks$/))) res.empFreezeBuildup += +m[1];
      else if ((m = line.match(/^Empowered Attacks Gain (\d+)% of Damage as Extra Cold Damage$/))) res.empExtraCold += +m[1];
      else if ((m = line.match(/^(\d+)% increased Attack Speed$/))) res.attackSpeed += +m[1];
      else if ((m = line.match(/^(\d+)% increased Skill Speed$/))) res.skillSpeed += +m[1];
      else if ((m = line.match(/^(\d+)% increased Movement Speed$/))) res.moveSpeed += +m[1];
      else if ((m = line.match(/^(\d+)% increased Projectile Speed$/))) res.projSpeed += +m[1];
      else if ((m = line.match(/^(\d+)% increased Projectile Damage$/))) res.projDmg += +m[1];
      else if ((m = line.match(/^Projectiles deal (\d+)% increased Damage with Hits against Enemies further than 6m$/)))
        res.projDmgFar += +m[1];
      else if ((m = line.match(/^(\d+)% increased Damage with Bows$/))) res.bowDmg += +m[1];
      else if ((m = line.match(/^(\d+)% increased Attack Cold Damage$/))) res.coldDmg += +m[1];
      else if ((m = line.match(/^(\d+)% increased Elemental Damage/))) res.elemDmg += +m[1];
      else if ((m = line.match(/^(\d+)% increased Damage while affected by a Herald$/))) res.heraldDmg += +m[1];
      else if ((m = line.match(/^(\d+)% increased Cold Damage while affected by Herald of Ice$/))) res.heraldColdDmg += +m[1];
      else if ((m = line.match(/^(\d+)% increased Accuracy Rating/))) res.accuracyPct += +m[1];
      else if ((m = line.match(/^Gain Deflection Rating equal to (\d+)% of Evasion Rating$/))) res.deflectionOfEv += +m[1];
      else if ((m = line.match(/^(\d+)% increased Effect of your Mark Skills$/))) res.markEffect += +m[1];
      else if ((m = line.match(/^Mark Skills have (\d+)% increased Use Speed$/))) res.markSpeed += +m[1];
      else if ((m = line.match(/^(\d+)% increased Life and Mana Recovery from Flasks$/))) res.flaskRecovery += +m[1];
      else if ((m = line.match(/^Bow Attacks have \+(\d+)% Surpassing chance/))) res.surpassingArrow += +m[1];
      else if ((m = line.match(/^\+(\d+)% to Fire Resistance$/))) res.fireRes += +m[1];
      else if ((m = line.match(/^\+(\d+)% to Cold Resistance$/))) res.coldRes += +m[1];
      else if ((m = line.match(/^\+(\d+)% to Lightning Resistance$/))) res.lightRes += +m[1];
      else if ((m = line.match(/^\+(\d+)% to Chaos Resistance$/))) res.chaosRes += +m[1];
      else if (line.includes('Projectile Speed also apply to Damage with Bows')) res.flags.featheredFletching = true;
      else if (line.includes('Item Energy Shield on Equipped Helmet')) res.flags.subterfugeMask = true;
      else if (line.includes('Attack Speed per 20 Dexterity')) res.flags.falconTechnique = true;
      else if (line.includes('cannot deal Critical Hits')) res.flags.unsight = true;
      else if (line.includes('Culling Strike against Enemies you Mark')) res.flags.markedForDeath = true;
      else if (line.includes('Enemies you Mark take 10% increased Damage')) res.flags.markedForSickness = true;
      else if (line.includes('Physical Damage from Hits taken as Damage')) res.flags.catalysis = true;
      else if (line.includes('Skills fire an additional Projectile')) res.flags.endlessMunitions = true;
      else if (line.includes('Gain Tailwind on Skill use')) res.flags.gatheringWinds = true;
      else if (line.includes('Grants Skill: Mirage Deadeye')) res.flags.mirageDeadeye = true;
    };

    for (let m = 0; m < 2; m++) {
      const order = G[m].order;
      const takenSet = onlyTaken ? new Set(treeApi.ss.taken[m]) : null;
      for (let i = 1; i < order.length; i++) {
        if (takenSet && !takenSet.has(i)) continue;
        const n = order[i];
        if (n.name === 'Jewel Socket') res.jewelSockets++;
        if (n.choice) {
          const ch = getAttrChoice(i, n);
          if (ch === 'Strength') res.str += 5;
          else if (ch === 'Intelligence') res.int += 5;
          else res.dex += 5;
        }
        for (const s of n.s) parseLine(s);
      }
    }
    return res;
  }

  function computeTattooTotals() {
    const t = { str: 0, dex: 0, int: 0, fire: 0, cold: 0, light: 0 };
    const map = Object.fromEntries(B.tattoosList.map((x) => [x.id, x.stats]));
    for (const id of state.tattoos || []) {
      const st = map[id] || {};
      for (const [k, v] of Object.entries(st)) t[k] += v;
    }
    return t;
  }

  function computeCharacterStats() {
    const tree = computeTreeStats(true);
    const tat = computeTattooTotals();
    const g = state.gear || { str: 0, dex: 0, int: 0 };
    const str = B.baseStats.str + tree.str + tat.str + (g.str || 0);
    const rawDex = B.baseStats.dex + tree.dex + tat.dex + (g.dex || 0);
    const dex = Math.floor(rawDex * (1 + tree.dexPct / 100));
    const int = B.baseStats.int + tree.int + tat.int + (g.int || 0);
    const falconAS = tree.flags.falconTechnique ? Math.min(12, Math.floor(dex / 20)) : 0;

    // Support Gem Capacity in PoE2: 1 slot per 5 of corresponding attribute
    const cap = {
      str: Math.floor(str / 5),
      dex: Math.floor(dex / 5),
      int: Math.floor(int / 5),
    };

    // Check alerts against current owned skill gems, active spirit gems, and current target bow
    const alerts = [];
    B.skills.forEach((sk, i) => {
      const lv = w.levels[i];
      if (!lv) return;
      if (sk.attr === 'dexInt') {
        const need = B.gemReqHybrid[lv] || 0;
        if (dex < need) alerts.push(`${sk.name} Lv ${lv}: не хватает ${need - dex} Dex (нужно ${need})`);
        if (int < need) alerts.push(`${sk.name} Lv ${lv}: не хватает ${need - int} Int (нужно ${need})`);
      } else if (sk.attr === 'int') {
        const need = B.gemReqStat[lv] || 0;
        if (int < need) alerts.push(`${sk.name} Lv ${lv}: не хватает ${need - int} Int (нужно ${need})`);
      } else {
        const need = B.gemReqStat[lv] || 0;
        if (dex < need) alerts.push(`${sk.name} Lv ${lv}: не хватает ${need - dex} Dex (нужно ${need})`);
      }
    });

    (state.active || []).forEach((idx) => {
      const sp = B.spiritSkills[idx];
      if (!sp) return;
      if (dex < sp.reqDex) alerts.push(`${sp.name}: нужно ${sp.reqDex} Dex (есть ${dex})`);
      if (int < sp.reqInt) alerts.push(`${sp.name}: нужно ${sp.reqInt} Int (есть ${int})`);
    });

    const targetBow = B.bowBases.filter((b) => b.lvl <= state.lvl).at(-1);
    if (targetBow && dex < targetBow.dex) {
      alerts.push(`${targetBow.name} (Lv ${targetBow.lvl}): требуется ${targetBow.dex} Dex (есть ${dex})`);
    }

    return { str, dex, int, rawDex, dexPct: tree.dexPct, falconAS, cap, alerts, tree };
  }

  function computeResistances() {
    const tree = computeTreeStats(true);
    const tat = computeTattooTotals();
    const g = state.gear || {};
    const inMaps = state.lvl >= 65 || isZoneDone(5, B.acts[5].length - 1);
    const penalty = inMaps ? -60 : B.actInfo[c.act].penalty;

    let qFire = 0;
    let qCold = 0;
    let qLight = 0;
    B.acts.forEach((list, a) => {
      list.forEach((step, i) => {
        if (!isZoneDone(a, i)) return;
        const r = step[2];
        if (r.includes('Cold Resistance')) qCold += parseInt(r) || 0;
        if (r.includes('Lightning Resistance')) qLight += parseInt(r) || 0;
        if (r.includes('Fire Resistance')) qFire += parseInt(r) || 0;
      });
    });

    const fire = penalty + qFire + tree.fireRes + tat.fire + (g.fire || 0);
    const cold = penalty + qCold + tree.coldRes + tat.cold + (g.cold || 0);
    const light = penalty + qLight + tree.lightRes + tat.light + (g.light || 0);
    const chaos = tree.chaosRes + (g.chaos || 0);

    return {
      inMaps,
      penalty,
      quests: { fire: qFire, cold: qCold, light: qLight },
      tree: { fire: tree.fireRes, cold: tree.coldRes, light: tree.lightRes, chaos: tree.chaosRes },
      net: { fire, cold, light, chaos },
      bossRes: inMaps ? 'Fire / Cold / Lightning (75%) + Chaos (30–50%+)' : B.actInfo[c.act].bossRes,
      bossName: inMaps ? 'Maps & Pinnacle Bosses' : B.actInfo[c.act].boss,
    };
  }

  // ===== PoE2 Ctrl+C Item Parser =====
  function parsePoE2Item(raw) {
    const text = (raw || '').replace(/\r\n/g, '\n').trim();
    if (!text) return null;
    const blocks = text.split(/\n-{4,}\n/).map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean));
    const header = blocks[0] || [];

    const item = {
      itemClass: '',
      rarity: 'Normal',
      name: '',
      baseType: '',
      quality: 0,
      sockets: 0,
      reqLvl: 0,
      reqStr: 0,
      reqDex: 0,
      reqInt: 0,
      physMin: 0,
      physMax: 0,
      coldMin: 0,
      coldMax: 0,
      fireMin: 0,
      fireMax: 0,
      lightMin: 0,
      lightMax: 0,
      aps: 0,
      crit: 0,
      evasion: 0,
      es: 0,
      armour: 0,
      itemLevel: 0,
      localPhysPct: 0,
      addedPhysAvg: 0,
      addedColdAvg: 0,
      addedFireAvg: 0,
      addedLightAvg: 0,
      bowDmgPct: 0,
      attackSpeedPct: 0,
      projSpeedPct: 0,
      projLevels: 0,
      moveSpeedPct: 0,
      life: 0,
      resTotal: 0,
      explicitMods: [],
      implicitMods: [],
      bondedMods: [],
      corrupted: false,
      mirrored: false,
      fractured: false,
    };

    const nameLines = [];
    for (const line of header) {
      let m;
      if ((m = line.match(/^Item Class:\s*(.+)$/i))) item.itemClass = m[1].trim();
      else if ((m = line.match(/^Rarity:\s*(.+)$/i))) item.rarity = m[1].trim();
      else nameLines.push(line);
    }
    item.name = nameLines[0] || 'Предмет';
    item.baseType = nameLines[1] || nameLines[0] || '';

    const normalizeModLine = (line) =>
      line
        .replace(/(\d+(?:\.\d+)?)\s*\(-?\d+(?:\.\d+)?\s*-\s*-?\d+(?:\.\d+)?\)/g, '$1')
        .replace(/\s*\((?:rune|implicit|enchant|fractured|crafted|desecrated|scourge|mutated|augmented)\)/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

    const parseRange = (str) => {
      const m = str.match(/(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)/);
      return m ? [+m[1], +m[2]] : [0, 0];
    };

    // Parse all remaining lines cleanly regardless of Trade/Shop vs Ctrl+Alt+C Inventory formatting
    for (let bIdx = 1; bIdx < blocks.length; bIdx++) {
      for (const rawLine of blocks[bIdx]) {
        if (/^\{.*\}$/.test(rawLine)) continue;
        if (/^Corrupted$/i.test(rawLine)) {
          item.corrupted = true;
          continue;
        }
        if (/^Mirrored$/i.test(rawLine)) {
          item.mirrored = true;
          continue;
        }
        if (/^Fractured Item$/i.test(rawLine)) {
          item.fractured = true;
          continue;
        }
        if (
          /^(?:Note:|Unidentified$|Split$|Desecrated$|Synthesised Item$|Requirements:?$|Place into|Can only be|Cannot be)/i.test(
            rawLine,
          )
        ) {
          continue;
        }

        let m;
        if ((m = rawLine.match(/^Requires:\s*(.+)$/i))) {
          const reqStr = m[1].replace(/\(unmet\)/gi, '');
          const lm = reqStr.match(/Level\s+(\d+)/i);
          const sm = reqStr.match(/(\d+)\s*(?:Str|Strength)/i);
          const dm = reqStr.match(/(\d+)\s*(?:Dex|Dexterity)/i);
          const im = reqStr.match(/(\d+)\s*(?:Int|Intelligence)/i);
          if (lm) item.reqLvl = +lm[1];
          if (sm) item.reqStr = +sm[1];
          if (dm) item.reqDex = +dm[1];
          if (im) item.reqInt = +im[1];
          continue;
        }

        const cleanLine = normalizeModLine(rawLine);

        if ((m = cleanLine.match(/^Quality:\s*\+(\d+)%/i))) {
          item.quality = +m[1];
        } else if ((m = cleanLine.match(/^Physical Damage:\s*([\d.-]+)/i))) {
          [item.physMin, item.physMax] = parseRange(m[1]);
        } else if ((m = cleanLine.match(/^Cold Damage:\s*([\d.-]+)/i))) {
          [item.coldMin, item.coldMax] = parseRange(m[1]);
        } else if ((m = cleanLine.match(/^Fire Damage:\s*([\d.-]+)/i))) {
          [item.fireMin, item.fireMax] = parseRange(m[1]);
        } else if ((m = cleanLine.match(/^Lightning Damage:\s*([\d.-]+)/i))) {
          [item.lightMin, item.lightMax] = parseRange(m[1]);
        } else if ((m = cleanLine.match(/^Elemental Damage:\s*(.+)$/i))) {
          const matches = [...m[1].matchAll(/(\d+)-(\d+)/g)];
          matches.forEach((pair, idx) => {
            if (idx === 0 && !item.coldMax) {
              item.coldMin = +pair[1];
              item.coldMax = +pair[2];
            } else if (idx === 1 && !item.fireMax) {
              item.fireMin = +pair[1];
              item.fireMax = +pair[2];
            } else if (idx === 2 && !item.lightMax) {
              item.lightMin = +pair[1];
              item.lightMax = +pair[2];
            }
          });
        } else if ((m = cleanLine.match(/^Attacks per Second:\s*([\d.]+)/i))) {
          item.aps = +m[1];
        } else if ((m = cleanLine.match(/^Critical Hit Chance:\s*([\d.]+)%/i))) {
          item.crit = +m[1];
        } else if ((m = cleanLine.match(/^Evasion Rating:\s*(\d+)/i))) {
          item.evasion = +m[1];
        } else if ((m = cleanLine.match(/^Energy Shield:\s*(\d+)/i))) {
          item.es = +m[1];
        } else if ((m = cleanLine.match(/^Armour:\s*(\d+)/i))) {
          item.armour = +m[1];
        } else if ((m = cleanLine.match(/^Sockets:\s*(.+)$/i))) {
          item.sockets = (m[1].match(/[SRGBWA]/gi) || []).length;
        } else if ((m = cleanLine.match(/^Item Level:\s*(\d+)/i))) {
          item.itemLevel = +m[1];
        } else if ((m = cleanLine.match(/^Level:\s*(\d+)/i))) {
          item.reqLvl = +m[1];
        } else if ((m = cleanLine.match(/^(?:Str|Strength):\s*(\d+)/i))) {
          item.reqStr = +m[1];
        } else if ((m = cleanLine.match(/^(?:Dex|Dexterity):\s*(\d+)/i))) {
          item.reqDex = +m[1];
        } else if ((m = cleanLine.match(/^(?:Int|Intelligence):\s*(\d+)/i))) {
          item.reqInt = +m[1];
        } else if (/^Bonded:/i.test(rawLine)) {
          item.bondedMods.push(cleanLine);
        } else if (/\((?:rune|implicit|enchant)\)/i.test(rawLine)) {
          if (cleanLine) item.implicitMods.push(cleanLine);
        } else if (
          /\d|additional|cannot|gain|skills|socket|attacks|instant|leech|recover|allocates/i.test(cleanLine) &&
          !/^"/.test(cleanLine)
        ) {
          item.explicitMods.push(cleanLine);
        }
      }
    }

    const allModLines = [...item.implicitMods, ...item.explicitMods];
    for (const line of allModLines) {
      let m;
      if ((m = line.match(/^(\d+)% increased Physical Damage$/i))) item.localPhysPct += +m[1];
      if ((m = line.match(/Adds (\d+) to (\d+) Physical Damage to Attacks/i)))
        item.addedPhysAvg += (+m[1] + +m[2]) / 2;
      if ((m = line.match(/Adds (\d+) to (\d+) Cold Damage to Attacks/i)))
        item.addedColdAvg += (+m[1] + +m[2]) / 2;
      if ((m = line.match(/Adds (\d+) to (\d+) Fire Damage to Attacks/i)))
        item.addedFireAvg += (+m[1] + +m[2]) / 2;
      if ((m = line.match(/Adds (\d+) to (\d+) Lightning Damage to Attacks/i)))
        item.addedLightAvg += (+m[1] + +m[2]) / 2;
      if ((m = line.match(/(\d+)% increased Damage with Bow Skills/i))) item.bowDmgPct += +m[1];
      if ((m = line.match(/(\d+)% increased Attack Speed/i))) item.attackSpeedPct += +m[1];
      if ((m = line.match(/(\d+)% increased Projectile Speed/i))) item.projSpeedPct += +m[1];
      if ((m = line.match(/\+(\d+) to Level of all Projectile Skills/i))) item.projLevels += +m[1];
      if ((m = line.match(/(\d+)% increased Movement Speed/i))) item.moveSpeedPct += +m[1];
      if ((m = line.match(/\+(\d+) to maximum Life/i))) item.life += +m[1];
      if ((m = line.match(/\+(\d+)% to (?:Fire|Cold|Lightning) Resistance/i))) item.resTotal += +m[1];
      if ((m = line.match(/\+(\d+)% to all Elemental Resistances/i))) item.resTotal += +m[1] * 3;
    }

    return item;
  }

  function evaluateBow(item, sim = { quality20: false, runes: 'none' }) {
    if (!item || !item.aps) return null;
    // PoE2 Quality is a MORE multiplier on weapon physical damage (1 + Q/100)
    const curQualMult = 1 + (item.quality || 0) / 100;
    const targetQualMult = sim.quality20 ? 1.2 : curQualMult;
    const curPhysPctMult = 1 + (item.localPhysPct || 0) / 100;
    const runePhysAdd = sim.runes === 'iron2' ? 40 : 0;
    const targetPhysPctMult = 1 + ((item.localPhysPct || 0) + runePhysAdd) / 100;

    const physScale = (targetQualMult / curQualMult) * (targetPhysPctMult / curPhysPctMult);
    const physAvg = ((item.physMin + item.physMax) / 2) * physScale;
    const glacialExtra = sim.runes === 'glacial2' ? (10 + 16) : 0; // 2x ~6-10 or mid Glacial Rune avg
    const coldAvg = (item.coldMin + item.coldMax) / 2 + glacialExtra;
    const otherEleAvg = (item.fireMin + item.fireMax + item.lightMin + item.lightMax) / 2;

    const pDPS = physAvg * item.aps;
    const coldDPS = coldAvg * item.aps;
    const eleDPS = (coldAvg + otherEleAvg) * item.aps;
    const totalDPS = pDPS + eleDPS;
    // Effective Ice Shot DPS (80% phys -> cold, + cold scales with Cold Pen & Deep Freeze)
    const coldSynergyDPS = (physAvg * 0.8 + coldAvg) * item.aps;
    const avgHit = physAvg + coldAvg + otherEleAvg; // Crucial for Snipe one-shot damage

    return {
      pDPS,
      coldDPS,
      eleDPS,
      totalDPS,
      coldSynergyDPS,
      avgHit,
      aps: item.aps,
      projLevels: item.projLevels,
    };
  }

  function evaluateQuiver(item) {
    if (!item) return null;
    const tree = computeTreeStats(true);
    const mult = 1 + tree.quiverEffectPct / 100;
    const phys = item.addedPhysAvg * mult;
    const cold = item.addedColdAvg * mult;
    const otherEle = (item.addedFireAvg + item.addedLightAvg) * mult;
    const bowDmg = item.bowDmgPct * mult;
    const projSpeed = item.projSpeedPct * mult;
    const featheredBonus = tree.flags.featheredFletching ? projSpeed : 0;
    const totalIncDmg = bowDmg + featheredBonus;
    const atkSpd = item.attackSpeedPct * mult;
    const projLvls = Math.floor(item.projLevels * mult);

    // Weighted practical score for Ice Shot Deadeye comparison
    const score =
      phys * 2.4 +
      cold * 2.2 +
      otherEle * 1.4 +
      totalIncDmg * 0.9 +
      atkSpd * 3.8 +
      projLvls * 26 +
      (tree.flags.featheredFletching ? 0 : projSpeed * 0.25);

    return {
      mult,
      quiverEffectPct: tree.quiverEffectPct,
      feathered: tree.flags.featheredFletching,
      phys,
      cold,
      otherEle,
      totalIncDmg,
      projSpeed,
      atkSpd,
      projLvls,
      score,
    };
  }

  function triageLootItem(item) {
    if (!item) return null;
    const cls = (item.itemClass || '').toLowerCase();
    const rar = (item.rarity || '').toLowerCase();
    const reasons = [];

    if (rar === 'unique') {
      return {
        verdict: 'STASH / TRADE',
        tone: 'gold',
        detail:
          'Уникальный предмет — проверь цену на Trade Market. Дешёвый ненужный Unique с Socket/Quality → Salvage Bench, без них → Disenchant (Chance Shard).',
      };
    }

    // Check high-value Boots / Bow / Quiver upgrade potential
    if (cls.includes('boot') && item.moveSpeedPct >= 15 && (item.resTotal >= 35 || item.life >= 45)) {
      reasons.push(`Boots: ${item.moveSpeedPct}% MS, +${item.life} Life, ${item.resTotal}% Res`);
    }
    if (cls.includes('bow') && item.aps > 0) {
      const ev = evaluateBow(item);
      reasons.push(`Bow: ${ev.totalDPS.toFixed(1)} DPS (Avg Hit ${ev.avgHit.toFixed(0)}) — проверь в сравнении Bow`);
    }
    if (cls.includes('quiver') && (item.addedPhysAvg + item.addedColdAvg > 0 || item.projLevels > 0 || item.bowDmgPct >= 20)) {
      const qv = evaluateQuiver(item);
      reasons.push(`Quiver: рейтинг ${qv.score.toFixed(0)} (с учётом +${qv.quiverEffectPct}% Quiver Effect)`);
    }

    if (reasons.length) {
      return {
        verdict: 'ПРОВЕРЬ АПГРЕЙД → EQUIP / STASH / TRADE',
        tone: 'ok',
        detail: reasons.join(' · ') + '. Если предмет не лучше твоего и не стоит дорого на Trade — спускайся к правилу ниже.',
      };
    }

    if (item.sockets > 0 || item.quality > 0) {
      const yieldParts = [];
      if (item.sockets > 0) yieldParts.push(`${item.sockets} × Artificer’s Shard`);
      if (item.quality > 0) {
        const cur = cls.includes('flask')
          ? 'Glassblower’s Bauble'
          : cls.includes('bow') || cls.includes('weapon') || cls.includes('sword') || cls.includes('mace') || cls.includes('staff') || cls.includes('wand') || cls.includes('spear') || cls.includes('crossbow')
            ? 'Blacksmith’s Whetstone'
            : 'Armourer’s Scrap';
        yieldParts.push(`валюта Quality (${cur})`);
      }
      return {
        verdict: 'SALVAGE BENCH (РАЗОБРАТЬ)',
        tone: 'gold',
        detail: `Найдено: ${item.sockets} Socket(s), ${item.quality}% Quality → даст ${yieldParts.join(' + ')}. Вставленные руны будут уничтожены.`,
      };
    }

    if (rar === 'rare') {
      const shards = item.explicitMods.length >= 6 ? 2 : 1;
      return {
        verdict: `DISENCHANT (UNA → ${shards} REGAL SHARD)`,
        tone: 'ice',
        detail: `Редкий предмет без Sockets и Quality (${item.explicitMods.length} явных модов). Если срочно нужно Gold на торговца или респек — можно продать.`,
      };
    }

    if (rar === 'magic') {
      return {
        verdict: 'SELL ЗА GOLD (или Disenchant → 1 Transmutation Shard)',
        tone: 'sub',
        detail: 'Синяя вещь без сокетов, качества и сильных модов. По умолчанию продавай торговцу за Gold.',
      };
    }

    return {
      verdict: 'SELL / ОСТАВЬ НА ЗЕМЛЕ',
      tone: 'sub',
      detail: 'Белая база без Socket и Quality. Подбирай только если это целевая база под Essence/крафт.',
    };
  }

  function getVendorRegexes(lvl, actIdx) {
    const curBow = B.bowBases.filter((b) => b.lvl <= lvl).at(-1);
    const nextBow = B.bowBases.find((b) => b.lvl > lvl && b.lvl <= lvl + 6);
    const bowNames = [curBow?.name, nextBow?.name].filter(Boolean).map((n) => n.split(' ')[0].toLowerCase());
    const bowRegex = bowNames.length
      ? `"${bowNames.join('|')}" "phys|cold|attack speed"`
      : `"bow" "phys|cold|attack speed"`;

    const bossRes = B.actInfo[actIdx]?.bossRes || 'Cold';
    const resKeys = [];
    if (/Cold/i.test(bossRes)) resKeys.push('cold res');
    if (/Lightning/i.test(bossRes)) resKeys.push('lightning res');
    if (/Fire/i.test(bossRes)) resKeys.push('fire res');
    const resRegex = `"${(resKeys.length ? resKeys : ['cold res', 'lightning res', 'fire res']).join('|')}|all elemental"`;

    return [
      {
        title: `Луки на Lv ${lvl} (${[curBow?.name, nextBow?.name].filter(Boolean).join(' / ') || 'любой Bow'})`,
        regex: bowRegex,
        note: 'Вставь в строку поиска у торговца (Renly, Zarka, Alva и др.), чтобы подсветить нужные базы с уроном.',
      },
      {
        title: 'Ботинки с Movement Speed',
        regex: '"movement speed"',
        note: 'Главный стат на кампании: 10–15% в начале, 20%+ к концу актов, 30% на Maps.',
      },
      {
        title: 'Вещи под Salvage Bench (Sockets / Quality)',
        regex: '"quality|socket"',
        note: 'Ищет предметы с сокетами (Artificer’s Shard) и качеством (Whetstone / Scrap / Bauble) — выгодно скупать дёшево за Gold!',
      },
      {
        title: `Сопротивления под босса Act ${actIdx + 1} (${B.actInfo[actIdx]?.boss})`,
        regex: resRegex,
        note: `Целевые резисты для текущего акта: ${bossRes}. Отлично ловит запасные Rings.`,
      },
      {
        title: 'Кольца, перчатки и колчаны с Added Damage',
        regex: '"to attacks|projectile skills|bow skills"',
        note: 'Быстрая проверка ювелирки и колчанов на плоский урон и +уровни снарядов.',
      },
    ];
  }

  // ===== Tools UI Renderer =====
  let activeToolTab = 'gearAI';
  let aiSubMode = 'inspect'; // 'inspect' | 'ideal' | 'compare' | 'wardrobe'
  let bowSim = { quality20: false, runes: 'none' };
  let alchemySim = { quality: false, rune: false, exalt: false };
  let itemInputs = { inspect: '', cmpA: '', cmpB: '', loot: '', inspectSlot: 'auto', idealSlot: 'bow', idealStage: 'auto' };

  function openGearAI(mode = 'inspect', prefillA = null, idealSlot = null) {
    activeToolTab = 'gearAI';
    aiSubMode = mode;
    if (prefillA != null) itemInputs.cmpA = prefillA;
    if (idealSlot != null) itemInputs.idealSlot = idealSlot;
    if (typeof openPanel === 'function') openPanel('tools');
    renderToolsPage();
  }

  function renderToolsPage() {
    const root = el('toolsBody');
    if (!root) return;

    const tabsHtml = `
      <div class="toolTabs" id="toolTabBar">
        <button data-ttab="gearAI" aria-pressed="${activeToolTab === 'gearAI'}">Умный оценщик (Все вещи · Ctrl+C)</button>
        <button data-ttab="attrs" aria-pressed="${activeToolTab === 'attrs'}">Атрибуты и Support Capacity</button>
        <button data-ttab="res" aria-pressed="${activeToolTab === 'res'}">Сопротивления и Штрафы</button>
        <button data-ttab="regex" aria-pressed="${activeToolTab === 'regex'}">Vendor Regex</button>
      </div>
    `;

    let bodyHtml = '';
    if (activeToolTab === 'gearAI') bodyHtml = renderGearAITab();
    else if (activeToolTab === 'attrs') bodyHtml = renderAttrsTab();
    else if (activeToolTab === 'res') bodyHtml = renderResTab();
    else bodyHtml = renderRegexTab();

    root.innerHTML = tabsHtml + bodyHtml;
    wireToolsEvents();
  }

  function renderGearAITab() {
    const AI = window.PoE2.gearAI;
    const equippedCount = Object.keys(state.wardrobe || {}).length;
    const subBar = `
      <div class="subModeBar" id="aiModeBar">
        <button type="button" data-aimode="inspect" aria-pressed="${aiSubMode === 'inspect'}">Рентген 1 вещи</button>
        <button type="button" data-aimode="ideal" aria-pressed="${aiSubMode === 'ideal'}">Эталон локации (100/100 + Торговля)</button>
        <button type="button" data-aimode="compare" aria-pressed="${aiSubMode === 'compare'}">Сравнить 2 вещи (любой слот)</button>
        <button type="button" data-aimode="wardrobe" aria-pressed="${aiSubMode === 'wardrobe'}">Примерочная · Аудит (${equippedCount}/${AI.SLOTS.length})</button>
      </div>
    `;

    if (aiSubMode === 'inspect') return subBar + renderInspectSubTab();
    if (aiSubMode === 'ideal') return subBar + renderIdealSubTab();
    if (aiSubMode === 'compare') return subBar + renderCompareSubTab();
    return subBar + renderWardrobeSubTab();
  }

  function renderIdealSubTab() {
    const AI = window.PoE2.gearAI;
    const IG = window.PoE2.idealGear;
    if (!IG) return '<p class="note warn">Модуль ideal-gear.js не загружен.</p>';

    const est = IG.estimateCurrentIlvl();
    const slotChoices = AI.SLOTS.filter((s) => s.id !== 'ring2');
    const ideal = IG.generateIdealItem(itemInputs.idealSlot, itemInputs.idealStage);
    const ev = AI.evaluateBuildFit(ideal.rawText, ideal.slotId);

    const renderFilterTable = (rows) =>
      `<table><tbody>${rows
        .map(
          (r) =>
            `<tr><td><button type="button" class="copyGem" data-copy="${escapeHtml(r.field)}" title="Копировать название для поиска в Trade Market">${escapeHtml(r.field)}</button></td><td><b>${escapeHtml(r.min)}</b><br><small>${escapeHtml(r.note)}</small></td></tr>`,
        )
        .join('')}</tbody></table>`;

    return `
      <div class="calcCard">
        <div class="rbar">
          <div>
            <h3>Эталон 100/100 и фильтры для PoE 2 Trade Market</h3>
            <p class="smallGuide" style="margin:0">Генерирует максимально реалистичный предмет по тирам <b>Item Level</b> твоей текущей локации (или выбранного этапа) и точные пороги для поиска в магазине.</p>
          </div>
          <select id="idealStageSel" aria-label="Этап / локация">
            ${IG.STAGE_PRESETS.map(
              (p) =>
                `<option value="${p.id}" ${itemInputs.idealStage === p.id ? 'selected' : ''}>${p.id === 'auto' ? `Авто: ${est.stageLabel}` : p.label}</option>`,
            ).join('')}
          </select>
        </div>

        <div class="slotPillBar" id="idealSlotBar">
          ${slotChoices
            .map(
              (s) =>
                `<button type="button" data-islot="${s.id}" aria-pressed="${itemInputs.idealSlot === s.id}">${s.id === 'ring1' ? 'Ring' : s.label}</button>`,
            )
            .join('')}
        </div>

        <div class="poeItemCard">
          <div class="poeItemHead">
            <div class="gradeOrb ${ev.tone}">${ev.grade}<small>${ev.score}/100</small></div>
            <div style="flex:1;min-width:210px">
              <div class="bar">
                <span class="badge gold">${ideal.stageLabel}</span>
                <span class="badge">ilvl ${ideal.ilvl}</span>
                ${ideal.reqLvl ? `<span class="badge">Req Lv ${ideal.reqLvl}${ideal.reqDex ? ` · ${ideal.reqDex} Dex` : ''}</span>` : ''}
              </div>
              <h3 style="margin:5px 0 2px;color:#ffe29b">${escapeHtml(ideal.baseName)} <small style="color:#a9c4d8">(${ideal.slotLabel})</small></h3>
              <small>${ideal.quality ? `Quality +${ideal.quality}% · ` : ''}${ideal.sockets ? `${ideal.sockets} Socket(s) · ` : ''}${ideal.runeAdvice}</small>
            </div>
          </div>

          ${
            ev.metrics.length
              ? `<div class="treeSummaryGrid" style="margin:10px 0">${ev.metrics
                  .map(([k, v]) => `<div class="statCard"><small>${k}</small><b>${escapeHtml(v)}</b></div>`)
                  .join('')}</div>`
              : ''
          }

          <div class="calcGrid" style="margin:10px 0">
            <div class="affixBox">
              <div class="label" style="margin-bottom:6px">Префиксы (3 цели)</div>
              ${ideal.prefixes
                .map((p) => `<div class="affixLine"><b>${escapeHtml(p.mod)}</b><span class="badge">${escapeHtml(p.tier)}</span></div>`)
                .join('')}
            </div>
            <div class="affixBox">
              <div class="label" style="margin-bottom:6px">Суффиксы (3 цели)</div>
              ${ideal.suffixes
                .map((s) => `<div class="affixLine"><b>${escapeHtml(s.mod)}</b><span class="badge">${escapeHtml(s.tier)}</span></div>`)
                .join('')}
            </div>
          </div>

          ${
            ideal.implicits.length
              ? `<p class="smallGuide" style="margin:4px 0"><b>Implicit / Руны / Enchant:</b> ${ideal.implicits.map(escapeHtml).join(' · ')}</p>`
              : ''
          }
          ${ideal.anointAdvice ? `<p class="smallGuide" style="margin:4px 0"><b>Anoint:</b> ${escapeHtml(ideal.anointAdvice)}</p>` : ''}

          <div class="bar" style="margin-top:12px">
            <button type="button" class="primary smallbtn" id="cmpWithIdeal">Сравнить с моей вещью →</button>
            <button type="button" class="smallbtn" id="inspectIdeal">Проверить эталон в Рентгене</button>
            <button type="button" class="smallbtn" data-copy="${escapeHtml(ideal.rawText)}">Копировать текст эталона</button>
            <a class="smallbtn tradeLinkBtn" href="https://www.pathofexile.com/trade2/search/poe2" target="_blank" rel="noopener">Открыть Trade Market ↗</a>
          </div>
        </div>

        <h3 style="margin-top:16px">Что вбить в Trade Market (нажми на название стата для копирования)</h3>
        <div class="tradeFilterGrid">
          <div class="calcCard" style="background:#0d1924">
            <div class="rbar">
              <h3 style="margin:0;color:var(--ice)">🎯 Бюджет · 80–85/100</h3>
              <span class="badge">Быстро и дёшево</span>
            </div>
            <p class="smallGuide" style="margin:5px 0 8px">Надёжный апгрейд для комфортного прохождения без переплаты.</p>
            ${renderFilterTable(ideal.tradeFilters.budget)}
          </div>
          <div class="calcCard" style="background:#141f27;border-color:#53452c">
            <div class="rbar">
              <h3 style="margin:0;color:var(--amber)">👑 Эталон · 95–100/100</h3>
              <span class="badge gold">Макс. тиры ilvl ${ideal.ilvl}</span>
            </div>
            <p class="smallGuide" style="margin:5px 0 8px">Потолок того, что может выпасть или быть скрафчено на этом этапе.</p>
            ${renderFilterTable(ideal.tradeFilters.ideal)}
          </div>
        </div>
      </div>
    `;
  }

  function renderInspectSubTab() {
    const AI = window.PoE2.gearAI;
    const slotOverride = itemInputs.inspectSlot === 'auto' ? null : itemInputs.inspectSlot;
    const res = itemInputs.inspect.trim() ? AI.evaluateBuildFit(itemInputs.inspect, slotOverride) : null;

    let resultHtml = `<p class="smallGuide">Наведи курсор на <b>любую вещь</b> в PoE 2 (лук, колчан, шлем, броню, ботинки, перчатки, кольца, амулет, пояс, фласку, чарм или самоцвет), нажми <b>Ctrl+C</b> и вставь сюда через <b>Ctrl+V</b> — или попробуй один из примеров выше.</p>`;

    if (res) {
      const equipSlotId = res.slot === 'unknown' ? 'ring1' : res.slot;
      const equipOptions =
        res.slot === 'ring1' || res.slot === 'ring2'
          ? `<button type="button" class="primary smallbtn" data-equip-slot="ring1">Надеть в Ring 1</button><button type="button" class="smallbtn" data-equip-slot="ring2">Надеть в Ring 2</button>`
          : res.slot !== 'unknown'
            ? `<button type="button" class="primary smallbtn" data-equip-slot="${equipSlotId}">Надеть в Примерочную (${res.slotLabel})</button>`
            : '';

      const equippedInSlot = state.wardrobe?.[equipSlotId];
      const compareBtn =
        equippedInSlot && equippedInSlot.trim() !== res.item.raw
          ? `<button type="button" class="smallbtn" id="compareWithEquipped">Сравнить с текущей вещью в слоте →</button>`
          : '';
      const idealBtn =
        res.slot !== 'unknown'
          ? `<button type="button" class="smallbtn" id="showIdealForSlot" data-show-ideal="${res.slot === 'ring2' ? 'ring1' : res.slot}">Эталон 100/100 для слота →</button>`
          : '';

      const metricsHtml = res.metrics.length
        ? `<div class="treeSummaryGrid" style="margin:10px 0">${res.metrics
            .map(([k, v]) => `<div class="statCard"><small>${k}</small><b>${escapeHtml(v)}</b></div>`)
            .join('')}</div>`
        : '';

      const xrayHtml = res.modXRay.length
        ? `<h3 style="margin-top:12px">Рентген модификаторов (${res.coreMods} ключевых · ${res.deadMods} мимо билда)</h3>
           <div class="xrayList">${res.modXRay
             .map(
               (m) => `<div class="xrayRow ${m.tier}">
                 <div><b>${escapeHtml(m.text)}</b>${m.kind === 'implicit' ? ' <small style="display:inline">(implicit/rune)</small>' : ''}<small>${m.reason}</small></div>
                 <span class="badge ${m.tier === 'core' ? 'ok' : m.tier === 'dead' ? 'warn' : m.tier === 'useful' ? '' : 'gold'}">${m.label}</span>
               </div>`,
             )
             .join('')}</div>`
        : '';

      const synHtml = res.synergies.length
        ? `<div class="note ok" style="margin-top:12px"><b>Связки с твоим деревом и профилем (${res.phaseLabel}):</b><ul class="synergyList">${res.synergies
            .map((s) => `<li>${s}</li>`)
            .join('')}</ul></div>`
        : '';

      const advHtml = res.advice.length
        ? `<div class="note" style="margin-top:10px"><b>На что обратить внимание / Крафт:</b><ul style="margin:6px 0 0">${res.advice
            .map((a) => `<li>${a}</li>`)
            .join('')}</ul></div>`
        : '';

      const triageHtml = res.triage
        ? `<div class="note ${res.triage.tone === 'ok' ? 'ok' : ''}" style="margin-top:10px"><b>Утилизация / Триаж:</b> <span class="badge ${res.triage.tone}">${res.triage.verdict}</span><br><small>${res.triage.detail}</small></div>`
        : '';

      const alch = window.PoE2.alchemy?.analyzeCrafting(res, slotOverride, alchemySim);
      let alchemyHtml = '';
      if (alch) {
        const simActive = alchemySim.quality || alchemySim.rune || alchemySim.exalt;
        const simDelta = alch.simulatedEval.score - res.score;
        const hasCheapSim = alch.steps.some((s) => s.simulatable && s.tier === 'cheap');
        const simBarHtml = simActive
          ? `<div class="alchemySimBar">
              <span><b>Симуляция алхимии:</b> ${res.score} (${res.grade}) → <b class="deltaPos">${alch.simulatedEval.score}/100 (${alch.simulatedEval.grade})</b> ${simDelta > 0 ? `<span class="deltaPos">(+${simDelta})</span>` : ''}</span>
              <div class="scoreTrack"><div class="scoreFill ${alch.simulatedEval.tone}" style="width:${alch.simulatedEval.score}%"></div></div>
            </div>`
          : '';
        const stepsHtml = alch.steps.length
          ? `<div class="alchemySteps">${alch.steps
              .map((st) => {
                const badgeCls =
                  st.tier === 'cheap' ? 'ok' : st.tier === 'medium' ? 'gold' : st.tier === 'stop' ? 'warn' : '';
                const deltaTag =
                  st.delta != null && st.delta > 0 ? `<span class="badge ok">+${st.delta} балл.</span>` : '';
                const toggleHtml = st.simulatable
                  ? `<label class="alchCheck"><input type="checkbox" data-alch-sim="${st.id}" ${st.checked ? 'checked' : ''}> Симулировать</label>`
                  : '';
                return `<div class="alchemyStep ${st.tier}">
                  <div style="flex:1;min-width:180px">
                    <div class="bar"><span class="badge ${badgeCls}">${st.tierLabel}</span> <b>${escapeHtml(st.title)}</b> ${deltaTag}</div>
                    <small>${escapeHtml(st.detail)}</small>
                  </div>
                  ${toggleHtml}
                </div>`;
              })
              .join('')}</div>`
          : '';
        alchemyHtml = `
          <div class="alchemyCard">
            <div class="rbar">
              <h3 style="margin:0;color:var(--amber)">⚗️ Алхимия предмета (от дешёвого к дорогому)</h3>
              <div class="bar">
                ${hasCheapSim ? `<button type="button" class="smallbtn" id="alchApplyCheap">Применить дешёвые</button>` : ''}
                ${simActive ? `<button type="button" class="smallbtn" id="alchResetSim">Сбросить</button>` : ''}
              </div>
            </div>
            <div class="note ${alch.verdict.tone === 'ok' ? 'ok' : alch.verdict.tone === 'warn' ? 'warn' : ''}" style="margin:10px 0">
              <b>${escapeHtml(alch.verdict.title)}</b><br>
              <small>${escapeHtml(alch.verdict.summary)}</small>
            </div>
            ${simBarHtml}
            ${stepsHtml}
          </div>
        `;
      }

      resultHtml = `
        <div class="fitHeader">
          <div class="gradeOrb ${res.tone}">${res.grade}<small>${res.score}/100</small></div>
          <div style="flex:1;min-width:210px">
            <div class="bar">
              <span class="badge">${res.slotLabel}</span>
              <span class="badge ${res.tone}">${res.gradeLabel}</span>
              <span class="smallGuide">${res.phaseLabel}</span>
            </div>
            <h3 style="margin:5px 0 2px;color:#fff5e6">${escapeHtml(res.item.name)}${res.item.baseType && res.item.baseType !== res.item.name ? ` <small>· ${escapeHtml(res.item.baseType)}</small>` : ''}</h3>
            <div class="scoreTrack"><div class="scoreFill ${res.tone}" style="width:${res.score}%"></div></div>
          </div>
          <div class="bar">${equipOptions}${compareBtn}${idealBtn}</div>
        </div>
        ${metricsHtml}
        ${alchemyHtml}
        ${synHtml}
        ${xrayHtml}
        ${advHtml}
        ${triageHtml}
      `;
    }

    return `
      <div class="calcCard">
        <div class="rbar">
          <h3>Интеллектуальная проверка любой вещи под Ice Shot Deadeye</h3>
          <div class="bar">
            <select id="inspectSlotSel" aria-label="Слот предмета">
              <option value="auto" ${itemInputs.inspectSlot === 'auto' ? 'selected' : ''}>Слот: Авто</option>
              ${AI.SLOTS.map((s) => `<option value="${s.id}" ${itemInputs.inspectSlot === s.id ? 'selected' : ''}>${s.label}</option>`).join('')}
            </select>
            <button type="button" class="smallbtn" id="clearInspect">Очистить</button>
          </div>
        </div>
        <div class="sampleChips" id="sampleChipBar">
          <small>Примеры:</small>
          <button type="button" data-sample="bowDraft">Заготовка Bow (4 мода)</button>
          <button type="button" data-sample="magicBoots">Синие Boots (25% MS)</button>
          <button type="button" data-sample="boots">Boots (25% MS)</button>
          <button type="button" data-sample="helmet">ES Helmet (Hybrid)</button>
          <button type="button" data-sample="body">Body (Evasion+Spirit)</button>
          <button type="button" data-sample="amulet">Amulet (+2 Proj)</button>
          <button type="button" data-sample="jewel">Sapphire (Mana/Kill)</button>
          <button type="button" data-sample="quiver">Quiver</button>
          <button type="button" data-sample="badBoots">Мусорные Boots</button>
        </div>
        <textarea id="inspectBox" rows="5" placeholder="Ctrl+C на любой вещи в PoE 2 → Ctrl+V сюда…">${escapeHtml(itemInputs.inspect)}</textarea>
        ${resultHtml}
      </div>
    `;
  }

  function renderCompareSubTab() {
    const AI = window.PoE2.gearAI;
    const cmp = itemInputs.cmpA.trim() && itemInputs.cmpB.trim() ? AI.compareItems(itemInputs.cmpA, itemInputs.cmpB, bowSim) : null;
    const parsedA = itemInputs.cmpA.trim() ? AI.parseFullItem(itemInputs.cmpA) : null;
    const parsedB = itemInputs.cmpB.trim() ? AI.parseFullItem(itemInputs.cmpB) : null;
    const isBowCompare = parsedA?.slot === 'bow' || parsedB?.slot === 'bow';

    const bowSimHtml = isBowCompare
      ? `<div class="bar" style="margin:6px 0 10px">
          <label class="smallGuide"><input type="checkbox" id="simQ20" ${bowSim.quality20 ? 'checked' : ''}> Симулировать +20% Quality на кандидате</label>
          <select id="simRunes" aria-label="Симуляция рун">
            <option value="none" ${bowSim.runes === 'none' ? 'selected' : ''}>Без доп. рун</option>
            <option value="iron2" ${bowSim.runes === 'iron2' ? 'selected' : ''}>+2 × Iron Rune (+40% Phys)</option>
            <option value="glacial2" ${bowSim.runes === 'glacial2' ? 'selected' : ''}>+2 × Glacial Rune (Cold)</option>
          </select>
        </div>`
      : '';

    const equippedSlots = Object.keys(state.wardrobe || {});
    const loadFromWardrobeHtml = equippedSlots.length
      ? `<select id="loadSlotIntoA" aria-label="Подставить из Примерочной">
          <option value="">Подставить текущую из Примерочной…</option>
          ${equippedSlots.map((id) => `<option value="${id}">${AI.SLOT_BY_ID[id]?.label || id}</option>`).join('')}
        </select>`
      : '';

    let outHtml = `<p class="smallGuide">Вставь <b>текущую вещь</b> слева и <b>нового кандидата</b> справа — работает для Bow, Quiver, Boots, Helmet, Body Armour, Gloves, Rings, Amulet, Belt, Flasks и Jewels.</p>`;

    if (cmp && cmp.evalA && cmp.evalB) {
      const slotId = cmp.evalB.slot !== 'unknown' ? cmp.evalB.slot : cmp.evalA.slot;
      outHtml = `
        <div class="note ${cmp.verdict.tone === 'ok' ? 'ok' : cmp.verdict.tone === 'warn' ? 'warn' : ''}" style="margin-top:12px">
          <div class="rbar">
            <div><b>${cmp.verdict.title}</b><br><small>${cmp.verdict.text}</small></div>
            ${slotId !== 'unknown' ? `<button type="button" class="primary smallbtn" id="swapIntoWardrobe" data-swap-slot="${slotId}">Надеть кандидата в Примерочную</button>` : ''}
          </div>
        </div>
        <div class="calcGrid">
          <div class="fitHeader" style="margin:0">
            <div class="gradeOrb ${cmp.evalA.tone}">${cmp.evalA.grade}<small>${cmp.evalA.score}/100</small></div>
            <div style="min-width:0;flex:1"><small>Текущая · ${cmp.evalA.slotLabel}</small><br><b>${escapeHtml(cmp.evalA.item.name)}</b></div>
          </div>
          <div class="fitHeader" style="margin:0">
            <div class="gradeOrb ${cmp.evalB.tone}">${cmp.evalB.grade}<small>${cmp.evalB.score}/100</small></div>
            <div style="min-width:0;flex:1"><small>Кандидат · ${cmp.evalB.slotLabel}</small><br><b>${escapeHtml(cmp.evalB.item.name)}</b></div>
          </div>
        </div>
        ${
          cmp.diffs.length
            ? `<table>
                <thead><tr><th>Параметр</th><th>Текущая</th><th>Кандидат</th><th>Разница</th></tr></thead>
                <tbody>${cmp.diffs
                  .map(
                    (d) =>
                      `<tr><td>${d.label}</td><td>${d.a}</td><td>${d.b}</td><td class="${d.positive ? 'deltaPos' : 'deltaNeg'}">${d.delta}</td></tr>`,
                  )
                  .join('')}</tbody>
              </table>`
            : '<p class="smallGuide">Ключевые характеристики совпадают.</p>'
        }
      `;
    }

    return `
      <div class="calcCard">
        <div class="rbar">
          <h3>Универсальное сравнение A vs B (любой слот)</h3>
          <div class="bar">
            ${loadFromWardrobeHtml}
            <button type="button" class="smallbtn" id="loadSampleBow">Пример: 2 Лука</button>
            <button type="button" class="smallbtn" id="loadSampleBoots">Пример: 2 Ботинок</button>
            <button type="button" class="smallbtn" id="clearCmp">Очистить</button>
          </div>
        </div>
        <div class="calcGrid">
          <div>
            <label class="smallGuide" for="cmpA">Текущая вещь (A)</label>
            <textarea id="cmpA" rows="5" placeholder="Ctrl+C текущей вещи → Ctrl+V">${escapeHtml(itemInputs.cmpA)}</textarea>
          </div>
          <div>
            <label class="smallGuide" for="cmpB">Кандидат (B)</label>
            <textarea id="cmpB" rows="5" placeholder="Ctrl+C новой вещи → Ctrl+V">${escapeHtml(itemInputs.cmpB)}</textarea>
          </div>
        </div>
        ${bowSimHtml}
        ${outHtml}
      </div>
    `;
  }

  function renderWardrobeSubTab() {
    const AI = window.PoE2.gearAI;
    const wMap = state.wardrobe || {};
    const evals = {};
    let totalScore = 0;
    let count = 0;
    let weakest = null;

    for (const s of AI.SLOTS) {
      if (!wMap[s.id]) continue;
      const ev = AI.evaluateBuildFit(wMap[s.id], s.id);
      if (ev) {
        evals[s.id] = ev;
        totalScore += ev.score;
        count++;
        if (!weakest || ev.score < weakest.score) weakest = { slot: s, ev };
      }
    }

    const avgScore = count ? Math.round(totalScore / count) : 0;
    const summaryBanner = count
      ? `<div class="note ${weakest.ev.score < 55 ? 'warn' : 'ok'}">
          <b>Аудит комплекта:</b> сохранено <b>${count}</b> из ${AI.SLOTS.length} слотов · Средний Build Fit: <b>${avgScore}/100</b>.
          <br>Самое слабое звено сейчас — <b>${weakest.slot.label}</b> (${escapeHtml(weakest.ev.item.name)}, <b>${weakest.ev.grade} · ${weakest.ev.score}/100</b>) → начни следующий апгрейд именно с него!
        </div>`
      : `<div class="note">Примерочная пока пуста. Вставь свои текущие вещи во вкладке «Рентген 1 вещи» и нажми «Надеть в Примерочную» — или нажми <b>«Загрузить демо-комплект»</b>, чтобы посмотреть аудит в действии!</div>`;

    return `
      <div class="calcCard">
        <div class="rbar">
          <h3>Примерочная · Аудит твоего комплекта</h3>
          <div class="bar">
            <button type="button" class="primary smallbtn" id="loadDemoWardrobe">Загрузить демо-комплект</button>
            <button type="button" class="smallbtn dangerBtn" id="clearWardrobe" ${count ? '' : 'disabled'}>Очистить слоты</button>
          </div>
        </div>
        ${summaryBanner}
        <div class="wardrobeGrid">
          ${AI.SLOTS.map((s) => {
            const ev = evals[s.id];
            const isWeak = weakest && weakest.slot.id === s.id && count >= 2;
            if (!ev) {
              return `<div class="slotCard empty">
                <div class="slotHead"><b>${s.label}</b><span class="badge">Пусто</span></div>
                <small>Надень вещь через «Рентген 1 вещи»</small>
                <div class="slotActions"><button type="button" data-add-slot="${s.id}">Добавить →</button></div>
              </div>`;
            }
            return `<div class="slotCard ${isWeak ? 'weakest' : ''}">
              <div class="slotHead">
                <b>${s.label}${isWeak ? ' · Слабое звено' : ''}</b>
                <span class="badge ${ev.tone}">${ev.grade} · ${ev.score}</span>
              </div>
              <div class="slotItemName" title="${escapeHtml(ev.item.name)}">${escapeHtml(ev.item.name)}</div>
              <div class="scoreTrack"><div class="scoreFill ${ev.tone}" style="width:${ev.score}%"></div></div>
              <small>${ev.metrics.slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(' · ')}</small>
              <div class="slotActions">
                <button type="button" data-w-inspect="${s.id}">Рентген</button>
                <button type="button" data-w-compare="${s.id}">Сравнить</button>
                <button type="button" class="dangerBtn" data-w-remove="${s.id}" title="Снять">✕</button>
              </div>
            </div>`;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderAttrsTab() {
    const cs = computeCharacterStats();
    const g = state.gear;
    const alertsHtml = cs.alerts.length
      ? `<div class="note warn"><b>Нехватка характеристик:</b><ul>${cs.alerts.map((a) => `<li>${a}</li>`).join('')}</ul></div>`
      : `<div class="note ok"><b>Все текущие камни, активные Spirit Gems и целевой Bow закрыты по характеристикам!</b></div>`;

    return `
      <div class="resGrid">
        <div class="resBox"><small>Strength</small><b>${cs.str}</b><small>Red Support Cap: ${cs.cap.str}</small></div>
        <div class="resBox ok"><small>Dexterity${cs.dexPct ? ` (+${cs.dexPct}%)` : ''}</small><b>${cs.dex}</b><small>Green Support Cap: ${cs.cap.dex}</small></div>
        <div class="resBox"><small>Intelligence</small><b>${cs.int}</b><small>Blue Support Cap: ${cs.cap.int}</small></div>
        <div class="resBox"><small>Falcon Technique</small><b>+${cs.falconAS}% AS</b><small>${cs.tree.flags.falconTechnique ? 'Активно (1% / 20 Dex)' : 'Узел №26 ещё не взят'}</small></div>
      </div>
      ${alertsHtml}
      <div class="calcGrid">
        <div class="calcCard">
          <h3>Бонусы от экипировки</h3>
          <p class="smallGuide">База Ranger (7 / 15 / 7) + взятые пассивки (${cs.tree.str} / ${cs.tree.dex} / ${cs.tree.int}) считаются автоматически. Здесь укажи только то, что дают вещи (Amulet, Belt, Rings).</p>
          <div class="inputRow"><label for="gStr">+Strength с вещей</label><input type="number" id="gStr" min="0" max="500" value="${g.str}"></div>
          <div class="inputRow"><label for="gDex">+Dexterity с вещей</label><input type="number" id="gDex" min="0" max="500" value="${g.dex}"></div>
          <div class="inputRow"><label for="gInt">+Intelligence с вещей</label><input type="number" id="gInt" min="0" max="500" value="${g.int}"></div>
        </div>
        <div class="calcCard">
          <h3>Act 4 · 3 Tattoos (Halls of the Dead)</h3>
          <p class="smallGuide">Выбранные татуировки автоматически учитываются в Атрибутах и Сопротивлениях.</p>
          ${[0, 1, 2]
            .map(
              (idx) => `<div class="inputRow"><label for="tat${idx}">Tattoo #${idx + 1}</label><select id="tat${idx}" data-tat="${idx}">${B.tattoosList
                .map((t) => `<option value="${t.id}" ${state.tattoos[idx] === t.id ? 'selected' : ''}>${t.label}</option>`)
                .join('')}</select></div>`,
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderResTab() {
    const r = computeResistances();
    const g = state.gear;
    const clsFor = (v, isChaos = false) => {
      if (isChaos) return v >= 50 ? 'ok' : v >= 20 ? 'warn' : 'bad';
      return v >= 75 ? 'ok' : v >= 45 ? 'warn' : 'bad';
    };
    return `
      <div class="note">
        Текущий штраф: <b>${r.penalty}%</b> (${r.inMaps ? 'Maps' : 'Act ' + (c.act + 1)}) · Приоритет против <b>${r.bossName}</b>: <b>${r.bossRes}</b>.
        <br><small>Квесты Campaign дали: +${r.quests.fire}% Fire, +${r.quests.cold}% Cold, +${r.quests.light}% Lightning · Дерево: +${r.tree.fire}% F / +${r.tree.cold}% C / +${r.tree.light}% L / +${r.tree.chaos}% Chaos.</small>
      </div>
      <div class="resGrid">
        <div class="resBox ${clsFor(r.net.fire)}"><small>Fire Res (cap 75%)</small><b>${r.net.fire}%</b><small>${r.net.fire >= 75 ? 'Закрыто ✓' : 'Нужно ещё +' + (75 - r.net.fire) + '%'}</small></div>
        <div class="resBox ${clsFor(r.net.cold)}"><small>Cold Res (cap 75%)</small><b>${r.net.cold}%</b><small>${r.net.cold >= 75 ? 'Закрыто ✓' : 'Нужно ещё +' + (75 - r.net.cold) + '%'}</small></div>
        <div class="resBox ${clsFor(r.net.light)}"><small>Lightning Res (cap 75%)</small><b>${r.net.light}%</b><small>${r.net.light >= 75 ? 'Закрыто ✓' : 'Нужно ещё +' + (75 - r.net.light) + '%'}</small></div>
        <div class="resBox ${clsFor(r.net.chaos, true)}"><small>Chaos Res (цель 50%+)</small><b>${r.net.chaos}%</b><small>${r.net.chaos >= 50 ? 'Отлично ✓' : 'На Maps стремись к 30–50%+'}</small></div>
      </div>
      <div class="calcCard">
        <h3>Суммарные Resistances на экипировке (включая руны)</h3>
        <div class="calcGrid">
          <div>
            <div class="inputRow"><label for="gFire">Fire Resistance с вещей (%)</label><input type="number" id="gFire" min="-100" max="400" value="${g.fire}"></div>
            <div class="inputRow"><label for="gCold">Cold Resistance с вещей (%)</label><input type="number" id="gCold" min="-100" max="400" value="${g.cold}"></div>
          </div>
          <div>
            <div class="inputRow"><label for="gLight">Lightning Resistance с вещей (%)</label><input type="number" id="gLight" min="-100" max="400" value="${g.light}"></div>
            <div class="inputRow"><label for="gChaos">Chaos Resistance с вещей (%)</label><input type="number" id="gChaos" min="-100" max="400" value="${g.chaos}"></div>
          </div>
        </div>
      </div>
    `;
  }

  function renderRegexTab() {
    const list = getVendorRegexes(state.lvl, c.act);
    return `
      <p class="guide">Нажми «Копировать», открой торговца в PoE 2 и вставь строку (<b>Ctrl+V</b>) в поле поиска снизу — подходящие вещи сразу подсветятся.</p>
      ${list
        .map(
          (item) => `
          <div class="regexCard">
            <div class="rbar">
              <b>${item.title}</b>
              <button type="button" class="smallbtn primary" data-copy="${escapeHtml(item.regex)}">Копировать Regex</button>
            </div>
            <code class="regexCode">${escapeHtml(item.regex)}</code>
            <small>${item.note}</small>
          </div>`,
        )
        .join('')}
    `;
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function wireToolsEvents() {
    const AI = window.PoE2.gearAI;
    const tabBar = el('toolTabBar');
    if (tabBar) {
      tabBar.onclick = (e) => {
        const btn = e.target.closest('[data-ttab]');
        if (btn) {
          activeToolTab = btn.dataset.ttab;
          renderToolsPage();
        }
      };
    }

    const aiBar = el('aiModeBar');
    if (aiBar) {
      aiBar.onclick = (e) => {
        const btn = e.target.closest('[data-aimode]');
        if (btn) {
          aiSubMode = btn.dataset.aimode;
          renderToolsPage();
        }
      };
    }

    const bindTextarea = (id, key) => {
      const box = el(id);
      if (box) {
        box.oninput = () => {
          itemInputs[key] = box.value;
          if (key === 'inspect') alchemySim = { quality: false, rune: false, exalt: false };
          renderToolsPage();
          const fresh = el(id);
          if (fresh) {
            fresh.focus();
            fresh.selectionStart = fresh.selectionEnd = fresh.value.length;
          }
        };
      }
    };
    bindTextarea('inspectBox', 'inspect');
    bindTextarea('cmpA', 'cmpA');
    bindTextarea('cmpB', 'cmpB');

    const slotSel = el('inspectSlotSel');
    if (slotSel) {
      slotSel.onchange = () => {
        itemInputs.inspectSlot = slotSel.value;
        renderToolsPage();
      };
    }
    const clearInspect = el('clearInspect');
    if (clearInspect) {
      clearInspect.onclick = () => {
        itemInputs.inspect = '';
        itemInputs.inspectSlot = 'auto';
        renderToolsPage();
      };
    }
    const sampleBar = el('sampleChipBar');
    if (sampleBar) {
      sampleBar.onclick = (e) => {
        const btn = e.target.closest('[data-sample]');
        const allSamples = Object.assign({}, AI.SAMPLES, window.PoE2.alchemy?.CRAFT_SAMPLES || {});
        if (btn && allSamples[btn.dataset.sample]) {
          itemInputs.inspect = allSamples[btn.dataset.sample];
          itemInputs.inspectSlot = 'auto';
          alchemySim = { quality: false, rune: false, exalt: false };
          renderToolsPage();
        }
      };
    }

    document.querySelectorAll('[data-alch-sim]').forEach((cb) => {
      cb.onchange = () => {
        alchemySim[cb.dataset.alchSim] = cb.checked;
        renderToolsPage();
      };
    });
    const alchCheap = el('alchApplyCheap');
    if (alchCheap) {
      alchCheap.onclick = () => {
        alchemySim.quality = true;
        alchemySim.rune = true;
        renderToolsPage();
      };
    }
    const alchReset = el('alchResetSim');
    if (alchReset) {
      alchReset.onclick = () => {
        alchemySim = { quality: false, rune: false, exalt: false };
        renderToolsPage();
      };
    }

    document.querySelectorAll('[data-equip-slot]').forEach((btn) => {
      btn.onclick = () => {
        const slotId = btn.dataset.equipSlot;
        state.wardrobe[slotId] = itemInputs.inspect.trim().slice(0, 2500);
        persist();
        aiSubMode = 'wardrobe';
        renderToolsPage();
      };
    });

    const cmpWithEq = el('compareWithEquipped');
    if (cmpWithEq) {
      cmpWithEq.onclick = () => {
        const parsed = AI.parseFullItem(itemInputs.inspect);
        const slotId = itemInputs.inspectSlot !== 'auto' ? itemInputs.inspectSlot : parsed?.slot;
        if (slotId && state.wardrobe[slotId]) {
          itemInputs.cmpA = state.wardrobe[slotId];
          itemInputs.cmpB = itemInputs.inspect;
          aiSubMode = 'compare';
          renderToolsPage();
        }
      };
    }

    const showIdealBtn = el('showIdealForSlot');
    if (showIdealBtn) {
      showIdealBtn.onclick = () => {
        itemInputs.idealSlot = showIdealBtn.dataset.showIdeal;
        aiSubMode = 'ideal';
        renderToolsPage();
      };
    }

    const idealStageSel = el('idealStageSel');
    if (idealStageSel) {
      idealStageSel.onchange = () => {
        itemInputs.idealStage = idealStageSel.value;
        renderToolsPage();
      };
    }

    const idealSlotBar = el('idealSlotBar');
    if (idealSlotBar) {
      idealSlotBar.onclick = (e) => {
        const btn = e.target.closest('[data-islot]');
        if (btn) {
          itemInputs.idealSlot = btn.dataset.islot;
          renderToolsPage();
        }
      };
    }

    const cmpWithIdeal = el('cmpWithIdeal');
    if (cmpWithIdeal) {
      cmpWithIdeal.onclick = () => {
        const ideal = window.PoE2.idealGear.generateIdealItem(itemInputs.idealSlot, itemInputs.idealStage);
        itemInputs.cmpA = state.wardrobe?.[itemInputs.idealSlot] || '';
        itemInputs.cmpB = ideal.rawText;
        aiSubMode = 'compare';
        renderToolsPage();
      };
    }

    const inspectIdeal = el('inspectIdeal');
    if (inspectIdeal) {
      inspectIdeal.onclick = () => {
        const ideal = window.PoE2.idealGear.generateIdealItem(itemInputs.idealSlot, itemInputs.idealStage);
        itemInputs.inspect = ideal.rawText;
        itemInputs.inspectSlot = ideal.slotId;
        aiSubMode = 'inspect';
        renderToolsPage();
      };
    }

    const loadSlotIntoA = el('loadSlotIntoA');
    if (loadSlotIntoA) {
      loadSlotIntoA.onchange = () => {
        const sid = loadSlotIntoA.value;
        if (sid && state.wardrobe[sid]) {
          itemInputs.cmpA = state.wardrobe[sid];
          renderToolsPage();
        }
      };
    }
    const loadSampleBow = el('loadSampleBow');
    if (loadSampleBow) {
      loadSampleBow.onclick = () => {
        itemInputs.cmpA = AI.SAMPLES.bowA;
        itemInputs.cmpB = AI.SAMPLES.bowB;
        renderToolsPage();
      };
    }
    const loadSampleBoots = el('loadSampleBoots');
    if (loadSampleBoots) {
      loadSampleBoots.onclick = () => {
        itemInputs.cmpA = AI.SAMPLES.badBoots;
        itemInputs.cmpB = AI.SAMPLES.boots;
        renderToolsPage();
      };
    }
    const clearCmp = el('clearCmp');
    if (clearCmp) {
      clearCmp.onclick = () => {
        itemInputs.cmpA = '';
        itemInputs.cmpB = '';
        renderToolsPage();
      };
    }
    const swapBtn = el('swapIntoWardrobe');
    if (swapBtn) {
      swapBtn.onclick = () => {
        const sid = swapBtn.dataset.swapSlot;
        if (sid && itemInputs.cmpB.trim()) {
          state.wardrobe[sid] = itemInputs.cmpB.trim().slice(0, 2500);
          persist();
          aiSubMode = 'wardrobe';
          renderToolsPage();
        }
      };
    }

    const demoW = el('loadDemoWardrobe');
    if (demoW) {
      demoW.onclick = () => {
        state.wardrobe = {
          bow: AI.SAMPLES.bowB,
          quiver: AI.SAMPLES.quiver,
          helmet: AI.SAMPLES.helmet,
          body: AI.SAMPLES.body,
          boots: AI.SAMPLES.badBoots,
          amulet: AI.SAMPLES.amulet,
          jewel: AI.SAMPLES.jewel,
        };
        persist();
        renderToolsPage();
      };
    }
    const clearW = el('clearWardrobe');
    if (clearW) {
      clearW.onclick = () => {
        if (confirm('Очистить все сохранённые вещи в Примерочной?')) {
          state.wardrobe = {};
          persist();
          renderToolsPage();
        }
      };
    }

    document.querySelectorAll('[data-add-slot]').forEach((btn) => {
      btn.onclick = () => {
        itemInputs.inspectSlot = btn.dataset.addSlot;
        itemInputs.inspect = '';
        aiSubMode = 'inspect';
        renderToolsPage();
      };
    });
    document.querySelectorAll('[data-w-inspect]').forEach((btn) => {
      btn.onclick = () => {
        const sid = btn.dataset.wInspect;
        itemInputs.inspect = state.wardrobe[sid] || '';
        itemInputs.inspectSlot = sid;
        aiSubMode = 'inspect';
        renderToolsPage();
      };
    });
    document.querySelectorAll('[data-w-compare]').forEach((btn) => {
      btn.onclick = () => {
        const sid = btn.dataset.wCompare;
        itemInputs.cmpA = state.wardrobe[sid] || '';
        itemInputs.cmpB = '';
        aiSubMode = 'compare';
        renderToolsPage();
      };
    });
    document.querySelectorAll('[data-w-remove]').forEach((btn) => {
      btn.onclick = () => {
        delete state.wardrobe[btn.dataset.wRemove];
        persist();
        renderToolsPage();
      };
    });

    const simQ20 = el('simQ20');
    if (simQ20) {
      simQ20.onchange = () => {
        bowSim.quality20 = simQ20.checked;
        renderToolsPage();
      };
    }
    const simRunes = el('simRunes');
    if (simRunes) {
      simRunes.onchange = () => {
        bowSim.runes = simRunes.value;
        renderToolsPage();
      };
    }

    const bindGearNum = (id, key) => {
      const inp = el(id);
      if (inp) {
        inp.onchange = () => {
          state.gear[key] = Math.max(-200, Math.min(999, Math.floor(+inp.value) || 0));
          persist();
          renderToolsPage();
        };
      }
    };
    bindGearNum('gStr', 'str');
    bindGearNum('gDex', 'dex');
    bindGearNum('gInt', 'int');
    bindGearNum('gFire', 'fire');
    bindGearNum('gCold', 'cold');
    bindGearNum('gLight', 'light');
    bindGearNum('gChaos', 'chaos');

    document.querySelectorAll('[data-tat]').forEach((sel) => {
      sel.onchange = () => {
        state.tattoos[+sel.dataset.tat] = sel.value;
        persist();
        renderToolsPage();
      };
    });
  }

  // ===== Loot Triage Ctrl+V Widget inside Loot page =====
  function wireLootParser() {
    const inp = el('lootPaste');
    const out = el('lootVerdict');
    const clearBtn = el('clearLootPaste');
    if (!inp || !out) return;
    const update = () => {
      itemInputs.loot = inp.value;
      const item = parsePoE2Item(inp.value);
      if (!item) {
        out.innerHTML = '';
        return;
      }
      const res = triageLootItem(item);
      const fit = window.PoE2.gearAI?.evaluateBuildFit(inp.value);
      out.innerHTML = `<div class="note ${res.tone === 'ok' ? 'ok' : res.tone === 'warn' ? 'warn' : ''}">
        <div class="bar">
          <span class="badge ${res.tone}">${res.verdict}</span>
          ${fit ? `<span class="badge ${fit.tone}">Build Fit: ${fit.grade} (${fit.score}/100)</span>` : ''}
          <b>${escapeHtml(item.name)}</b> <small>(${escapeHtml(item.rarity)} · ${escapeHtml(item.itemClass || 'Предмет')})</small>
        </div>
        <p style="margin:6px 0 0">${res.detail}</p>
        ${fit ? `<div style="margin-top:8px"><button type="button" class="smallbtn primary" id="openFullXray">Открыть полный Рентген модов →</button></div>` : ''}
      </div>`;
      const xBtn = el('openFullXray');
      if (xBtn) {
        xBtn.onclick = () => {
          itemInputs.inspect = inp.value;
          itemInputs.inspectSlot = 'auto';
          openGearAI('inspect');
        };
      }
    };
    inp.oninput = update;
    if (clearBtn) {
      clearBtn.onclick = () => {
        inp.value = '';
        update();
      };
    }
    if (itemInputs.loot) {
      inp.value = itemInputs.loot;
      update();
    }
  }

  // ===== Interactive Snipe Timing Trainer =====
  let snipeAnim = 0;
  let snipeStart = 0;
  let snipeActive = false;
  let snipeStreak = 0;

  function initSnipeTrainer() {
    const btn = el('snipeHoldBtn');
    const modeSel = el('snipeMode');
    const cursor = el('snipeCursor');
    const zone = el('snipeZone');
    const feedback = el('snipeFeedback');
    if (!btn || !cursor || !zone) return;

    const getWindow = () => {
      const m = modeSel.value;
      // Normal Snipe perfect window ~68%..84%; Window of Opportunity narrows it to ~72%..80%
      return m === 'wo2' ? [74, 80] : m === 'wo1' ? [72, 81] : [68, 84];
    };

    const syncZone = () => {
      const [a, b] = getWindow();
      zone.style.left = a + '%';
      zone.style.width = b - a + '%';
    };
    syncZone();
    modeSel.onchange = syncZone;

    const durationMs = 1150;
    const stop = () => {
      if (!snipeActive) return;
      snipeActive = false;
      cancelAnimationFrame(snipeAnim);
      const pct = Math.min(100, ((performance.now() - snipeStart) / durationMs) * 100);
      const [a, b] = getWindow();
      if (pct >= a && pct <= b) {
        snipeStreak++;
        feedback.innerHTML = `<span class="badge ok">ИДЕАЛЬНЫЙ ВЫСТРЕЛ! ✓ (${pct.toFixed(0)}%) · Серия: ${snipeStreak}</span>`;
      } else if (pct < a) {
        snipeStreak = 0;
        feedback.innerHTML = `<span class="badge warn">Рано (${pct.toFixed(0)}%) — держи чуть дольше до вспышки на тетиве!</span>`;
      } else {
        snipeStreak = 0;
        feedback.innerHTML = `<span class="badge warn">Передержал (${pct.toFixed(0)}%) — отпускай сразу на пике натяжения!</span>`;
      }
    };

    const start = (e) => {
      e.preventDefault();
      if (snipeActive) return;
      snipeActive = true;
      snipeStart = performance.now();
      feedback.textContent = 'Натягиваем тетиву… Отпусти кнопку в зелёной зоне!';
      const tick = () => {
        if (!snipeActive) return;
        const pct = Math.min(100, ((performance.now() - snipeStart) / durationMs) * 100);
        cursor.style.left = pct + '%';
        if (pct >= 100) {
          stop();
          return;
        }
        snipeAnim = requestAnimationFrame(tick);
      };
      snipeAnim = requestAnimationFrame(tick);
    };

    btn.onpointerdown = start;
    btn.onpointerup = stop;
    btn.onpointerleave = stop;
  }

  window.PoE2.tools = {
    computePointsBalance,
    computeTreeStats,
    computeCharacterStats,
    computeResistances,
    parsePoE2Item,
    evaluateBow,
    evaluateQuiver,
    triageLootItem,
    getVendorRegexes,
    renderToolsPage,
    openGearAI,
    wireLootParser,
    initSnipeTrainer,
    getAttrChoice,
    escapeHtml,
  };
})();
