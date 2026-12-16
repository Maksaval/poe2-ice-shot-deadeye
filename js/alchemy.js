window.PoE2 = window.PoE2 || {};

(function () {
  const MAX_SOCKETS = {
    bow: 2,
    body: 2,
    helmet: 1,
    gloves: 1,
    boots: 1,
  };

  function getRuneTierForLevel(lvl) {
    if (lvl >= 75) return { name: 'Perfect', ironPhys: 30, ironDef: 30, eleRes: 22, glacialAvg: 18 };
    if (lvl >= 55) return { name: 'Greater', ironPhys: 25, ironDef: 25, eleRes: 18, glacialAvg: 12 };
    if (lvl >= 31) return { name: 'Normal', ironPhys: 20, ironDef: 20, eleRes: 14, glacialAvg: 8 };
    return { name: 'Lesser', ironPhys: 14, ironDef: 14, eleRes: 10, glacialAvg: 4 };
  }

  function cloneItem(item) {
    return Object.assign({}, item, {
      explicitMods: item.explicitMods.slice(),
      implicitMods: item.implicitMods.slice(),
      bondedMods: (item.bondedMods || []).slice(),
    });
  }

  function applyQualitySim(item) {
    const cItem = cloneItem(item);
    const curQ = cItem.quality || 0;
    if (curQ >= 20) return cItem;
    const scale = 1.2 / (1 + curQ / 100);
    cItem.quality = 20;
    if (cItem.slot === 'bow') {
      cItem.physMin = Math.round(cItem.physMin * scale);
      cItem.physMax = Math.round(cItem.physMax * scale);
    } else if (['helmet', 'body', 'gloves', 'boots'].includes(cItem.slot)) {
      cItem.evasion = Math.round(cItem.evasion * scale);
      cItem.es = Math.round(cItem.es * scale);
      cItem.armour = Math.round(cItem.armour * scale);
    }
    return cItem;
  }

  function pickWeakestRes() {
    const res = window.PoE2.tools.computeResistances();
    const arr = [
      { key: 'coldRes', label: 'Cold Resistance', rune: 'Glacial Rune', need: 75 - res.net.cold },
      { key: 'lightRes', label: 'Lightning Resistance', rune: 'Storm Rune', need: 75 - res.net.light },
      { key: 'fireRes', label: 'Fire Resistance', rune: 'Desert Rune', need: 75 - res.net.fire },
    ];
    arr.sort((a, b) => b.need - a.need);
    return arr[0];
  }

  function applyBestRuneSim(item, ctx) {
    const cItem = cloneItem(item);
    const maxS = MAX_SOCKETS[cItem.slot] || 0;
    if (!maxS) return { item: cItem, desc: '', currency: '' };

    const rune = getRuneTierForLevel(ctx.lvl);
    const tierPrefix = rune.name === 'Normal' ? '' : rune.name + ' ';
    const needOrbs = Math.max(0, maxS - (cItem.sockets || 0));
    const socketText = needOrbs > 0 ? `${needOrbs} × Artificer’s Orb + ` : '';
    cItem.sockets = maxS;

    if (cItem.slot === 'bow') {
      // Compare Iron Rune vs Glacial Rune mathematically on this exact Bow!
      const ironClone = cloneItem(cItem);
      const curPhysMult = 1 + (ironClone.localPhysPct || 0) / 100;
      const addIron = maxS * rune.ironPhys;
      const ironScale = (1 + ((ironClone.localPhysPct || 0) + addIron) / 100) / curPhysMult;
      ironClone.physMin = Math.round(ironClone.physMin * ironScale);
      ironClone.physMax = Math.round(ironClone.physMax * ironScale);
      ironClone.localPhysPct += addIron;

      const glacialClone = cloneItem(cItem);
      const gMin = Math.round(rune.glacialAvg * 0.75) * maxS;
      const gMax = Math.round(rune.glacialAvg * 1.25) * maxS;
      glacialClone.coldMin += gMin;
      glacialClone.coldMax += gMax;

      const evIron = window.PoE2.tools.evaluateBow(ironClone);
      const evGlac = window.PoE2.tools.evaluateBow(glacialClone);
      const useIron = !evGlac || (evIron && evIron.coldSynergyDPS >= evGlac.coldSynergyDPS);
      const chosen = useIron ? ironClone : glacialClone;
      const chosenName = useIron ? `${maxS} × ${tierPrefix}Iron Rune (+${addIron}% Phys)` : `${maxS} × ${tierPrefix}Glacial Rune (+${gMin}–${gMax} Cold)`;
      const dpsDiff =
        evIron && evGlac
          ? useIron
            ? `Iron Rune выгоднее Glacial на этом луке (${evIron.coldSynergyDPS.toFixed(0)} vs ${evGlac.coldSynergyDPS.toFixed(0)} Cold Synergy DPS)`
            : `Glacial Rune выгоднее Iron на этом луке (${evGlac.coldSynergyDPS.toFixed(0)} vs ${evIron.coldSynergyDPS.toFixed(0)} Cold Synergy DPS)`
          : '';
      return {
        item: chosen,
        currency: socketText + chosenName,
        desc: dpsDiff || `Гарантированный прирост урона без рандома.`,
      };
    }

    // Armour slots: ES Helmet (Iron Rune under Subterfuge Mask), High-EV Body (Iron Rune if res ok), otherwise weakest Resistance Rune
    const weak = pickWeakestRes();
    const wantEsIron = cItem.slot === 'helmet' && cItem.es >= 140 && (ctx.phase === 'hybrid' || ctx.phase === 'endgame' || ctx.tree.flags.subterfugeMask);
    const wantEvIron = cItem.slot === 'body' && cItem.evasion >= 600 && weak.need <= 0;

    if (wantEsIron) {
      const addPct = maxS * rune.ironDef;
      cItem.es = Math.round(cItem.es * (1 + addPct / 100));
      cItem.implicitMods.push(`${addPct}% increased Energy Shield`);
      return {
        item: cItem,
        currency: `${socketText}${maxS} × ${tierPrefix}Iron Rune (+${addPct}% ES)`,
        desc: 'Увеличивает ES на шлеме и напрямую добавляет базовый Evasion через Subterfuge Mask.',
      };
    }
    if (wantEvIron) {
      const addPct = maxS * rune.ironDef;
      cItem.evasion = Math.round(cItem.evasion * (1 + addPct / 100));
      cItem.implicitMods.push(`${addPct}% increased Evasion Rating`);
      return {
        item: cItem,
        currency: `${socketText}${maxS} × ${tierPrefix}Iron Rune (+${addPct}% Evasion)`,
        desc: 'Резисты закрыты — Iron Rune в Body Armour удваивается через Beastial Skin!',
      };
    }

    const addRes = maxS * rune.eleRes;
    cItem[weak.key] += addRes;
    cItem.eleResTotal += addRes;
    cItem.resTotal += addRes;
    cItem.implicitMods.push(`+${addRes}% to ${weak.label}`);
    return {
      item: cItem,
      currency: `${socketText}${maxS} × ${tierPrefix}${weak.rune} (+${addRes}% ${weak.label.split(' ')[0]} Res)`,
      desc:
        needOrbs > 0
          ? `Добавляет сокет и закрывает твой самый проседающий резист (${weak.label}).`
          : `Вставляет/перезаписывает руну под твой самый нужный резист (${weak.label}).`,
    };
  }

  function applyExaltUpsideSim(item, ctx) {
    const cItem = cloneItem(item);
    const open = Math.max(0, 6 - cItem.explicitMods.length);
    if (!open || cItem.rarity !== 'Rare') return { item: cItem, addedDesc: '' };

    const added = [];
    const lifeRoll = ctx.lvl < 25 ? 35 : ctx.lvl < 50 ? 60 : ctx.lvl < 70 ? 85 : 110;
    const resRoll = ctx.lvl < 25 ? 14 : ctx.lvl < 50 ? 22 : 32;
    const weak = pickWeakestRes();

    const tryAdd = (cond, applyFn, label) => {
      if (added.length >= open || !cond) return;
      applyFn();
      added.push(label);
    };

    if (cItem.slot === 'bow') {
      tryAdd(
        cItem.coldMax === 0,
        () => {
          const lo = Math.round(6 + ctx.lvl * 0.45);
          const hi = Math.round(12 + ctx.lvl * 0.85);
          cItem.coldMin += lo;
          cItem.coldMax += hi;
          cItem.explicitMods.push(`Adds ${lo} to ${hi} Cold Damage`);
        },
        'Flat Cold Damage',
      );
      tryAdd(
        cItem.attackSpeedPct === 0,
        () => {
          const as = ctx.lvl < 30 ? 9 : ctx.lvl < 60 ? 13 : 17;
          cItem.attackSpeedPct += as;
          cItem.aps = +(cItem.aps * (1 + as / 100)).toFixed(2);
          cItem.explicitMods.push(`${as}% increased Attack Speed`);
        },
        '+Attack Speed',
      );
      tryAdd(
        cItem.projLevels === 0 && ctx.lvl >= 36,
        () => {
          const pl = ctx.lvl >= 55 ? 3 : 2;
          cItem.projLevels += pl;
          cItem.explicitMods.push(`+${pl} to Level of all Projectile Skills`);
        },
        '+Projectile Skills',
      );
    } else if (cItem.slot === 'quiver') {
      tryAdd(
        cItem.addedColdAvg === 0,
        () => {
          const avg = Math.round(5 + ctx.lvl * 0.25);
          cItem.addedColdAvg += avg;
          cItem.explicitMods.push(`Adds ${Math.round(avg * 0.7)} to ${Math.round(avg * 1.3)} Cold Damage to Attacks`);
        },
        'Flat Cold to Attacks',
      );
      tryAdd(
        cItem.projLevels === 0,
        () => {
          cItem.projLevels += 1;
          cItem.explicitMods.push('+1 to Level of all Projectile Skills');
        },
        '+1 Projectile Skills',
      );
      tryAdd(
        cItem.bowDmgPct === 0,
        () => {
          const bd = ctx.lvl < 30 ? 18 : 28;
          cItem.bowDmgPct += bd;
          cItem.explicitMods.push(`${bd}% increased Damage with Bow Skills`);
        },
        '% Bow Damage',
      );
    } else if (cItem.slot === 'boots') {
      tryAdd(
        cItem.moveSpeedPct === 0,
        () => {
          const ms = ctx.lvl < 15 ? 10 : ctx.lvl < 30 ? 15 : ctx.lvl < 40 ? 20 : ctx.lvl < 55 ? 25 : 30;
          cItem.moveSpeedPct = ms;
          cItem.explicitMods.push(`${ms}% increased Movement Speed`);
        },
        '+Movement Speed',
      );
      tryAdd(
        cItem.life === 0,
        () => {
          cItem.life += lifeRoll;
          cItem.explicitMods.push(`+${lifeRoll} to maximum Life`);
        },
        `+${lifeRoll} Life`,
      );
      tryAdd(
        cItem.eleResTotal < 40,
        () => {
          cItem[weak.key] += resRoll;
          cItem.eleResTotal += resRoll;
          cItem.resTotal += resRoll;
          cItem.explicitMods.push(`+${resRoll}% to ${weak.label}`);
        },
        `+${resRoll}% ${weak.label.split(' ')[0]} Res`,
      );
    } else {
      tryAdd(
        cItem.life === 0 && !['jewel', 'flaskLife', 'flaskMana', 'charm'].includes(cItem.slot),
        () => {
          cItem.life += lifeRoll;
          cItem.explicitMods.push(`+${lifeRoll} to maximum Life`);
        },
        `+${lifeRoll} Life`,
      );
      tryAdd(
        (cItem.slot === 'gloves' || cItem.slot === 'ring1' || cItem.slot === 'ring2') && cItem.addedColdAvg === 0,
        () => {
          const avg = Math.round(5 + ctx.lvl * 0.22);
          cItem.addedColdAvg += avg;
          cItem.explicitMods.push(`Adds ${Math.round(avg * 0.7)} to ${Math.round(avg * 1.3)} Cold Damage to Attacks`);
        },
        'Flat Cold to Attacks',
      );
      tryAdd(
        cItem.slot === 'amulet' && cItem.projLevels === 0 && ctx.lvl >= 35,
        () => {
          const pl = ctx.lvl >= 55 ? 2 : 1;
          cItem.projLevels += pl;
          cItem.explicitMods.push(`+${pl} to Level of all Projectile Skills`);
        },
        '+Projectile Skills',
      );
      tryAdd(
        cItem.eleResTotal < 45 && !['jewel', 'flaskLife', 'flaskMana', 'charm'].includes(cItem.slot),
        () => {
          cItem[weak.key] += resRoll;
          cItem.eleResTotal += resRoll;
          cItem.resTotal += resRoll;
          cItem.explicitMods.push(`+${resRoll}% to ${weak.label}`);
        },
        `+${resRoll}% ${weak.label.split(' ')[0]} Res`,
      );
    }

    return { item: cItem, addedDesc: added.join(' + ') };
  }

  function analyzeCrafting(rawOrEval, slotOverride = null, simToggles = { quality: false, rune: false, exalt: false }) {
    const AI = window.PoE2.gearAI;
    const baseEval = typeof rawOrEval === 'string' ? AI.evaluateBuildFit(rawOrEval, slotOverride) : rawOrEval;
    if (!baseEval) return null;

    const item = baseEval.item;
    const slot = baseEval.slot;
    const ctx = AI.getBuildContext();
    const steps = [];
    const stopReasons = [];

    // 1. Check hard uncraftable / do-not-invest conditions
    if (item.corrupted) stopReasons.push('Предмет Corrupted — обычная крафтовая валюта на него не действует.');
    if (item.mirrored) stopReasons.push('Предмет Mirrored — его нельзя изменять.');
    if (item.rarity === 'Unique') stopReasons.push('Уникальный предмет нельзя переролливать (только Quality / Sockets / Runes / Vaal Orb).');

    const isArmourOnlyTrash =
      ['helmet', 'body', 'boots'].includes(slot) && item.armour > 0 && item.evasion === 0 && item.es === 0;
    if (isArmourOnlyTrash) {
      stopReasons.push('Чистая Armour-база без Evasion/ES — не синергирует с Beastial Skin, Deflection и Ghost Dance.');
    }

    const isFullRare = item.rarity === 'Rare' && item.explicitMods.length >= 6;
    if (slot === 'boots' && item.moveSpeedPct === 0 && isFullRare) {
      stopReasons.push('6/6 модов заняты и нет Movement Speed — для Deadeye такие ботинки не спасти.');
    }
    if (baseEval.deadMods >= 2 && item.rarity === 'Rare') {
      stopReasons.push(`Слишком много мусорных модов (${baseEval.deadMods} мимо билда) — база испорчена.`);
    }
    if (item.rarity === 'Rare' && baseEval.score < 42 && isFullRare) {
      stopReasons.push(`Низкая база соответствия (${baseEval.score}/100) при 6/6 занятых слотах — дешевле купить или выбить новую.`);
    }
    if (slot === 'bow' && item.reqLvl > 0 && ctx.lvl - item.reqLvl >= 18 && baseEval.score < 65) {
      stopReasons.push(`Устаревшая база лука (Req Lv ${item.reqLvl} при твоём Lv ${ctx.lvl}) — лучше вложить валюту в актуальную базу.`);
    }

    const canModifyMods = !item.corrupted && !item.mirrored && item.rarity !== 'Unique';
    const hardStop = item.corrupted || item.mirrored || (stopReasons.length > 0 && item.rarity !== 'Unique');

    // 2. Build Cheapest -> Most Expensive steps (with live score simulations!)
    let curSimItem = cloneItem(item);
    let guaranteedItem = cloneItem(item);

    // Step A: Quality (+20%) — Cheapest guaranteed
    const supportsQuality = ['bow', 'helmet', 'body', 'gloves', 'boots', 'flaskLife', 'flaskMana'].includes(slot);
    if (!item.corrupted && !item.mirrored && supportsQuality && (item.quality || 0) < 20) {
      const qCur =
        slot === 'bow'
          ? 'Blacksmith’s Whetstone'
          : slot === 'flaskLife' || slot === 'flaskMana'
            ? 'Glassblower’s Bauble'
            : 'Armourer’s Scrap';
      const qTest = applyQualitySim(item);
      const qEval = AI.evaluateBuildFit(qTest, slot);
      const delta = qEval.score - baseEval.score;
      const worthQuality = !hardStop && (slot === 'bow' || baseEval.score >= 58 || slot === 'flaskLife' || slot === 'flaskMana');
      if (worthQuality) {
        guaranteedItem = applyQualitySim(guaranteedItem);
        if (simToggles.quality) curSimItem = applyQualitySim(curSimItem);
        steps.push({
          id: 'quality',
          tier: 'cheap',
          tierLabel: '1 · Почти бесплатно',
          title: `Поднять Quality до +20% (${qCur})`,
          detail:
            slot === 'bow'
              ? 'В PoE 2 Quality — прямой мультипликативный множитель физ. урона лука (×1.20)!'
              : slot === 'helmet' && item.es > 0
                ? 'Увеличивает ES шлема и напрямую бустит Evasion через Subterfuge Mask.'
                : slot === 'body' && item.evasion > 0
                  ? 'Увеличивает Evasion брони (удваивается через Beastial Skin).'
                  : 'Бесплатное гарантированное усиление базовых параметров.',
          delta,
          simulatable: true,
          checked: !!simToggles.quality,
        });
      }
    }

    // Step B: Sockets + Optimal Rune — Cheapest guaranteed (0% RNG)
    const maxS = MAX_SOCKETS[slot] || 0;
    const hasEmptyOrMissingSocket = maxS > 0 && ((item.sockets || 0) < maxS || item.implicitMods.length === 0);
    if (!item.corrupted && !item.mirrored && maxS > 0 && !hardStop && baseEval.score >= 46) {
      const rTest = applyBestRuneSim(guaranteedItem, ctx);
      const rEval = AI.evaluateBuildFit(rTest.item, slot);
      const prevEval = AI.evaluateBuildFit(guaranteedItem, slot);
      const delta = rEval.score - prevEval.score;
      if (delta > 0 || hasEmptyOrMissingSocket) {
        guaranteedItem = rTest.item;
        if (simToggles.rune) curSimItem = applyBestRuneSim(curSimItem, ctx).item;
        steps.push({
          id: 'rune',
          tier: 'cheap',
          tierLabel: '1 · Дёшево (0% RNG)',
          title: rTest.currency,
          detail: rTest.desc,
          delta,
          simulatable: true,
          checked: !!simToggles.rune,
        });
      }
    }

    // Step C: Normal / Magic progression (Transmutation / Essence -> Augmentation -> Regal)
    if (canModifyMods && !hardStop && item.rarity === 'Normal') {
      steps.push({
        id: 'transmute',
        tier: 'cheap',
        tierLabel: '2 · Старт крафта',
        title: 'Orb of Transmutation (или целевая Essence)',
        detail:
          slot === 'bow'
            ? 'Если база актуальная (Dualstring / Twin / Obliterator), кидай Essence of Ice / Electricity / Torment или Transmutation → Augmentation.'
            : 'Преврати в Magic (или гарантируй нужный стат через Essence), затем добавь 2-й мод через Orb of Augmentation.',
        delta: null,
        simulatable: false,
      });
    } else if (canModifyMods && !hardStop && item.rarity === 'Magic') {
      const has1Mod = item.explicitMods.length <= 1;
      if (has1Mod) {
        steps.push({
          id: 'augment',
          tier: 'cheap',
          tierLabel: '2 · Очень дёшево',
          title: 'Orb of Augmentation (добавить 2-й мод)',
          detail: 'Синяя вещь с 1 сильным модом — всегда сначала кинь Augmentation, прежде чем тратить Regal Orb.',
          delta: null,
          simulatable: false,
        });
      }
      steps.push({
        id: 'regal',
        tier: 'medium',
        tierLabel: '3 · Средне',
        title: 'Regal Orb или Greater Essence → сделать Rare',
        detail: 'Если оба синих мода сильные (например, % Phys + Attack Speed или 25% MS + Life), апгрейд в Rare открывает путь к 6 модам.',
        delta: null,
        simulatable: false,
      });
    }

    // Step D: Exalted Orb for Rare with open slots (< 6 mods)
    let potentialItem = cloneItem(guaranteedItem);
    const openSlots = item.rarity === 'Rare' ? Math.max(0, 6 - item.explicitMods.length) : 0;
    if (canModifyMods && !hardStop && item.rarity === 'Rare' && openSlots > 0) {
      const exRes = applyExaltUpsideSim(guaranteedItem, ctx);
      const exEval = AI.evaluateBuildFit(exRes.item, slot);
      const gEval = AI.evaluateBuildFit(guaranteedItem, slot);
      const upsideDelta = exEval.score - gEval.score;
      const worthExalt = gEval.score >= 58 || (baseEval.coreMods >= 2 && baseEval.deadMods === 0);

      if (worthExalt && upsideDelta > 0) {
        potentialItem = exRes.item;
        if (simToggles.exalt) curSimItem = applyExaltUpsideSim(curSimItem, ctx).item;
        steps.push({
          id: 'exalt',
          tier: 'medium',
          tierLabel: `3 · Средне (${openSlots} свободн.)`,
          title: `1–${Math.min(2, openSlots)} × Exalted Orb (цель: ${exRes.addedDesc || 'доп. стат'})`,
          detail: `У вещи занято ${item.explicitMods.length} из 6 модов. При удачном ролле потенциал до ${exEval.score}/100 (проверь цену аналога на Trade во вкладке «Эталон»!).`,
          delta: upsideDelta,
          simulatable: true,
          checked: !!simToggles.exalt,
        });
      } else {
        steps.push({
          id: 'exalt_skip',
          tier: 'stop',
          tierLabel: 'Экономия валюты',
          title: `Не трать Exalted Orb (хотя свободно ${openSlots} слот.)`,
          detail: `Текущая база (${gEval.score}/100) слишком слаба для Exalted-роллов — за те же 1–2 Exalted на Trade Market проще купить готовую вещь на 80–90 баллов.`,
          delta: 0,
          simulatable: false,
        });
      }
    }

    // Step E: Amulet Anoint (Distilled Emotions)
    if (
      !item.corrupted &&
      !item.mirrored &&
      !hardStop &&
      slot === 'amulet' &&
      !item.implicitMods.some((l) => /allocates/i.test(l)) &&
      baseEval.score >= 58
    ) {
      steps.push({
        id: 'anoint',
        tier: 'medium',
        tierLabel: '3 · Гарантировано (Maps)',
        title: 'Anoint через Distilled Emotions',
        detail:
          ctx.lvl >= 75
            ? 'Намажь Master Fletching / Subterfuge Mask / Coming Calamity — экономит 3–5 очков пассивок на дереве!'
            : 'Бюджетный Anoint: Proficiency (+25 Dex) или Blur / Enhanced Reflexes.',
        delta: null,
        simulatable: false,
      });
    }

    // Step F: Expensive Endgame Options (Chaos Orb / Omen / Reforging Bench)
    if (canModifyMods && !hardStop && isFullRare) {
      if (baseEval.score >= 76 && baseEval.deadMods === 1) {
        steps.push({
          id: 'chaos',
          tier: 'expensive',
          tierLabel: '4 · Дорого (риск)',
          title: 'Chaos Orb (или Omen of Whittling в эндгейме)',
          detail: 'Вещь уже сильная (76+ баллов) с 1 слабым модом. В PoE 2 Chaos Orb меняет 1 случайный мод на 1 новый — используй только если не боишься задеть нужный стат (или с Omen).',
          delta: null,
          simulatable: false,
        });
      } else if (baseEval.score < 76) {
        steps.push({
          id: 'no_chaos',
          tier: 'stop',
          tierLabel: 'Не трать Chaos Orb',
          title: '6/6 модов заняты — дальше не крафтить',
          detail: 'Носи как есть до следующей замены. Накопив 3 слабых Rare этой же хорошей базы, слей их на Reforging Bench (3-к-1) в Act 3.',
          delta: 0,
          simulatable: false,
        });
      }
    }

    const guaranteedEval = AI.evaluateBuildFit(guaranteedItem, slot);
    const potentialEval = AI.evaluateBuildFit(potentialItem, slot);
    const simulatedEval = AI.evaluateBuildFit(curSimItem, slot);

    const cheapGain = guaranteedEval.score - baseEval.score;
    const totalGain = potentialEval.score - baseEval.score;

    let verdict;
    if (hardStop) {
      verdict = {
        code: 'sell_or_salvage',
        tone: 'warn',
        title: 'НЕ ПЕРЕДЕЛЫВАТЬ → ПРОДАТЬ / РАЗОБРАТЬ',
        summary: stopReasons[0] + ' Не вкладывай валюту — действуй по вердикту утилизации ниже.',
      };
    } else if (totalGain >= 10 || (item.rarity === 'Magic' && baseEval.coreMods >= 1) || (cheapGain >= 6 && guaranteedEval.score >= 70)) {
      verdict = {
        code: 'craft_high',
        tone: 'ok',
        title: `ОТЛИЧНЫЙ ПОТЕНЦИАЛ АЛХИМИИ: ${baseEval.score} → до ${potentialEval.score}/100 (+${totalGain})`,
        summary:
          cheapGain > 0
            ? `Дешёвыми шагами (Quality / Руны) гарантированно поднимается до ${guaranteedEval.score}/100 (${guaranteedEval.grade})${potentialEval.score > guaranteedEval.score ? `, с Exalted — до ${potentialEval.score}/100 (${potentialEval.grade})` : ''}.`
            : `Хорошая заготовка под дальнейший крафт по шагам от дешёвого к дорогому.`,
      };
    } else if (steps.some((s) => s.tier === 'cheap' || s.tier === 'medium')) {
      verdict = {
        code: 'cheap_only',
        tone: 'gold',
        title: `ТОЛЬКО ДЕШЁВЫЙ АПГРЕЙД (${baseEval.score} → ${guaranteedEval.score}/100)`,
        summary:
          'Сделай бесплатные/дешёвые улучшения (Quality/Руны), но дорогую валюту (Exalted/Chaos) прибереги на покупку 85–100 балльной вещи в Trade Market.',
      };
    } else if (baseEval.score >= 82) {
      verdict = {
        code: 'ready',
        tone: 'ok',
        title: `ВЕЩЬ УЖЕ ГОТОВА (${baseEval.score}/100 · ${baseEval.grade})`,
        summary: 'Все дешёвые и обязательные улучшения уже на месте — можно смело носить!',
      };
    } else {
      verdict = {
        code: 'sell_or_salvage',
        tone: 'warn',
        title: 'КРАФТИТЬ НЕВЫГОДНО → ЗАМЕНИ ЧЕРЕЗ TRADE / ДРОП',
        summary: 'Свободного потенциала почти нет — носи временно, а при замене разбери на Salvage Bench или продай.',
      };
    }

    return {
      verdict,
      stopReasons,
      steps,
      baseEval,
      guaranteedEval,
      potentialEval,
      simulatedEval,
      cheapGain,
      totalGain,
    };
  }

  // Extra crafting demo samples
  const CRAFT_SAMPLES = {
    bowDraft: `Item Class: Bows
Rarity: Rare
Storm Bite
Dualstring Bow
--------
Physical Damage: 36-64 (augmented)
Critical Hit Chance: 5.00%
Attacks per Second: 1.24 (augmented)
--------
Requires: Level 28, 52 Dex
--------
Item Level: 40
--------
Bow Attacks fire an additional Arrow (implicit)
--------
88% increased Physical Damage
8% increased Attack Speed
+15 to Dexterity
+62 to Accuracy Rating`,

    magicBoots: `Item Class: Boots
Rarity: Magic
Gazelle's Laced Boots
--------
Evasion Rating: 88
--------
Requires: Level 40, 56 Dex
--------
Item Level: 42
--------
25% increased Movement Speed`,
  };

  window.PoE2.alchemy = {
    analyzeCrafting,
    CRAFT_SAMPLES,
  };
})();
