window.PoE2 = window.PoE2 || {};

(function () {
  const SLOTS = [
    { id: 'bow', label: 'Bow', classes: ['bows'] },
    { id: 'quiver', label: 'Quiver', classes: ['quivers'] },
    { id: 'helmet', label: 'Helmet', classes: ['helmets'] },
    { id: 'body', label: 'Body Armour', classes: ['body armours'] },
    { id: 'gloves', label: 'Gloves', classes: ['gloves'] },
    { id: 'boots', label: 'Boots', classes: ['boots'] },
    { id: 'amulet', label: 'Amulet', classes: ['amulets'] },
    { id: 'ring1', label: 'Ring 1', classes: ['rings'] },
    { id: 'ring2', label: 'Ring 2', classes: ['rings'] },
    { id: 'belt', label: 'Belt', classes: ['belts'] },
    { id: 'flaskLife', label: 'Life Flask', classes: ['life flasks'] },
    { id: 'flaskMana', label: 'Mana Flask', classes: ['mana flasks'] },
    { id: 'charm', label: 'Charm', classes: ['charms'] },
    { id: 'jewel', label: 'Jewel', classes: ['jewels'] },
  ];

  const SLOT_BY_ID = Object.fromEntries(SLOTS.map((s) => [s.id, s]));

  function detectSlot(item) {
    const cls = (item.itemClass || '').toLowerCase();
    const base = (item.baseType || item.name || '').toLowerCase();
    if (cls.includes('bow') || /\bbow\b/.test(base)) return 'bow';
    if (cls.includes('quiver') || /quiver/.test(base)) return 'quiver';
    if (cls.includes('helmet') || /hood|mask|circlet|helm|crown|cap|tiara|tricorne|visor|hat/.test(base)) return 'helmet';
    if (cls.includes('body') || /garb|coat|vest|jacket|armour|tunic|robe|mail|raiment|brigandine|doublet|jerkin/.test(base)) return 'body';
    if (cls.includes('glove') || /gloves|bracers|gauntlets|mitts|wraps/.test(base)) return 'gloves';
    if (cls.includes('boot') || /boots|greaves|shoes|slippers|sandals|sabatons/.test(base)) return 'boots';
    if (cls.includes('amulet') || /amulet|talisman/.test(base)) return 'amulet';
    if (cls.includes('ring') || /\bring\b/.test(base)) return 'ring1';
    if (cls.includes('belt') || /belt|sash|headhunter/.test(base)) return 'belt';
    if (cls.includes('life flask') || /life flask/.test(base)) return 'flaskLife';
    if (cls.includes('mana flask') || /mana flask/.test(base)) return 'flaskMana';
    if (cls.includes('charm') || /charm/.test(base)) return 'charm';
    if (cls.includes('jewel') || /sapphire|emerald|ruby|diamond|time-lost/.test(base)) return 'jewel';
    return 'unknown';
  }

  function parseFullItem(raw) {
    const base = window.PoE2.tools.parsePoE2Item(raw);
    if (!base) return null;

    const item = Object.assign({}, base, {
      slot: 'unknown',
      raw: raw.trim(),
      mana: 0,
      spirit: 0,
      str: 0,
      dex: 0,
      int: 0,
      fireRes: 0,
      coldRes: 0,
      lightRes: 0,
      chaosRes: 0,
      accuracy: 0,
      critChancePct: 0,
      critBonusPct: 0,
      eleAttackDmgPct: 0,
      coldDmgPct: 0,
      projDmgPct: 0,
      evasionIncPct: 0,
      esIncPct: 0,
      manaOnKillPct: 0,
      manaOnKillFlat: 0,
      lifeOnKill: 0,
      manaRegenPct: 0,
      rarityPct: 0,
      charmSlots: 0,
      instantFlask: false,
      flaskRecoveryPct: 0,
      flaskChargesPct: 0,
      extraArrow: 0,
      gainExtraCold: 0,
      modDetails: [],
      deadModCount: 0,
      coreModCount: 0,
    });

    item.slot = detectSlot(item);

    const allLines = [
      ...item.implicitMods.map((text) => ({ text, kind: 'implicit' })),
      ...item.explicitMods.map((text) => ({ text, kind: 'explicit' })),
    ];

    for (const entry of allLines) {
      const line = entry.text;
      let m;
      if ((m = line.match(/\+(\d+) to maximum Mana/i))) item.mana += +m[1];
      if ((m = line.match(/\+(\d+) to Spirit/i))) item.spirit += +m[1];
      if ((m = line.match(/\+(\d+) to Strength/i))) item.str += +m[1];
      if ((m = line.match(/\+(\d+) to Dexterity/i))) item.dex += +m[1];
      if ((m = line.match(/\+(\d+) to Intelligence/i))) item.int += +m[1];
      if ((m = line.match(/\+(\d+) to all Attributes/i))) {
        item.str += +m[1];
        item.dex += +m[1];
        item.int += +m[1];
      }
      if ((m = line.match(/\+(\d+)% to Fire Resistance/i))) item.fireRes += +m[1];
      if ((m = line.match(/\+(\d+)% to Cold Resistance/i))) item.coldRes += +m[1];
      if ((m = line.match(/\+(\d+)% to Lightning Resistance/i))) item.lightRes += +m[1];
      if ((m = line.match(/\+(\d+)% to Chaos Resistance/i))) item.chaosRes += +m[1];
      if ((m = line.match(/\+(\d+)% to all Elemental Resistances/i))) {
        item.fireRes += +m[1];
        item.coldRes += +m[1];
        item.lightRes += +m[1];
      }
      if ((m = line.match(/\+(\d+) to Accuracy Rating/i))) item.accuracy += +m[1];
      if ((m = line.match(/(\d+)% increased Critical Hit Chance/i))) item.critChancePct += +m[1];
      if ((m = line.match(/\+(\d+)% to Critical Damage Bonus|(\d+)% increased Critical Damage Bonus/i))) {
        item.critBonusPct += +(m[1] || m[2]);
      }
      if ((m = line.match(/(\d+)% increased Elemental Damage with Attacks/i))) item.eleAttackDmgPct += +m[1];
      if ((m = line.match(/(\d+)% increased Cold Damage/i))) item.coldDmgPct += +m[1];
      if ((m = line.match(/(\d+)% increased Projectile Damage/i))) item.projDmgPct += +m[1];
      if ((m = line.match(/(\d+)% increased Evasion Rating/i))) item.evasionIncPct += +m[1];
      if ((m = line.match(/(\d+)% increased (?:maximum )?Energy Shield/i))) item.esIncPct += +m[1];
      if ((m = line.match(/Recover (\d+(?:\.\d+)?)% of Mana on Kill/i))) item.manaOnKillPct += +m[1];
      if ((m = line.match(/Gain (\d+) Mana per Enemy Killed/i))) item.manaOnKillFlat += +m[1];
      if ((m = line.match(/Gain (\d+) Life per Enemy Killed/i))) item.lifeOnKill += +m[1];
      if ((m = line.match(/(\d+)% increased Mana Regeneration Rate/i))) item.manaRegenPct += +m[1];
      if ((m = line.match(/(\d+)% increased Rarity of Items found/i))) item.rarityPct += +m[1];
      if ((m = line.match(/Has (\d+) Charm Slots?|\+(\d+) Charm Slots?/i))) item.charmSlots += +(m[1] || m[2]);
      if (/Instant Recovery|Recovery is applied Instantly/i.test(line)) item.instantFlask = true;
      if ((m = line.match(/(\d+)% increased (?:Amount Recovered|Recovery Rate)/i))) item.flaskRecoveryPct += +m[1];
      if ((m = line.match(/(\d+)% (?:increased Charges|reduced Charges per use|increased Charges gained)|Gains [\d.]+ Charges per Second/i))) {
        item.flaskChargesPct += +(m[1] || 20);
      }
      if (/fire an additional Arrow|fires an additional Arrow|additional Projectile/i.test(line)) item.extraArrow += 1;
      if ((m = line.match(/Gain (\d+)% of Damage as Extra Cold Damage/i))) item.gainExtraCold += +m[1];
    }

    item.eleResTotal = item.fireRes + item.coldRes + item.lightRes;
    return item;
  }

  function getBuildContext() {
    const lvl = state.lvl;
    const phase = lvl >= 90 ? 'hybrid' : lvl >= 78 ? 'endgame' : lvl >= 65 ? 'maps' : 'campaign';
    const phaseLabel =
      phase === 'hybrid'
        ? 'Hybrid EV+ES (Lv 90+)'
        : phase === 'endgame'
          ? 'Endgame Maps (Lv 78–89)'
          : phase === 'maps'
            ? 'Early Maps (Lv 65–77)'
            : `Campaign · Act ${c.act + 1} (Lv ${lvl})`;
    const cs = window.PoE2.tools.computeCharacterStats();
    const res = window.PoE2.tools.computeResistances();
    const tree = cs.tree;
    const spirit = state.spirit;
    const needFire = Math.max(0, 75 - res.net.fire);
    const needCold = Math.max(0, 75 - res.net.cold);
    const needLight = Math.max(0, 75 - res.net.light);
    const needChaos = phase === 'campaign' ? 0 : Math.max(0, 50 - res.net.chaos);

    // Check if any active alert mentions Str / Dex / Int
    const alertText = cs.alerts.join(' ');
    const needStr = /Str/i.test(alertText) || cs.str < 15;
    const needDex = /Dex/i.test(alertText);
    const needInt = /Int/i.test(alertText) || (lvl >= 18 && cs.int < 24);

    return {
      lvl,
      phase,
      phaseLabel,
      cs,
      res,
      tree,
      spirit,
      needFire,
      needCold,
      needLight,
      needChaos,
      needStr,
      needDex,
      needInt,
    };
  }

  // Classify each individual mod line for Mod-by-Mod X-Ray
  function classifyMod(line, slot, ctx) {
    const l = line.toLowerCase();

    // Dead / useless mods for Ice Shot Deadeye
    if (
      /spell damage|cast speed|minion|totem|melee|mace|staff|wand|quarterstaff|crossbow|thorns|light radius|ignite|bleed|poison|armour\b(?!.*evasion)|block chance|reduced attribute requirements|life regeneration per second/.test(
        l,
      ) &&
      !/attack|bow|projectile|cold/.test(l)
    ) {
      return { tier: 'dead', label: 'Мимо билда', reason: 'Не усиливает Ice Shot / Snipe и защиту Deadeye.' };
    }

    // Core S-tier mods per slot
    if (slot === 'boots' && /movement speed/.test(l)) {
      return { tier: 'core', label: 'Ключевой', reason: 'Movement Speed — стат №1 на Boots для кайтинга и скорости фарма.' };
    }
    if (/level of all projectile skills/.test(l)) {
      return { tier: 'core', label: 'Ключевой', reason: 'Огромный множитель урона Ice Shot, Snipe и всех навыков лука.' };
    }
    if (/additional arrow|additional projectile/.test(l)) {
      return { tier: 'core', label: 'Ключевой', reason: 'Дополнительная стрела радикально ускоряет зачистку и Freeze.' };
    }
    if (/to spirit/.test(l) && (slot === 'amulet' || slot === 'body')) {
      return { tier: 'core', label: 'Ключевой', reason: 'Позволяет активировать дополнительные Spirit Gems (Wind Dancer / Ghost Dance / Mirage Archer).' };
    }
    if ((slot === 'bow' || slot === 'quiver' || slot === 'gloves' || slot === 'ring1' || slot === 'ring2') &&
        /adds \d+ to \d+ (?:physical|cold) damage to attacks|increased physical damage$|increased damage with bow skills|gain \d+% of damage as extra cold/.test(l)) {
      return { tier: 'core', label: 'Ключевой', reason: 'Напрямую разгоняет Ice Shot (80% Phys → Cold) и разовый удар Snipe.' };
    }
    if (slot === 'quiver' && /projectile speed/.test(l)) {
      return {
        tier: ctx.tree.flags.featheredFletching ? 'core' : 'useful',
        label: ctx.tree.flags.featheredFletching ? 'Ключевой (Feathered)' : 'Полезный',
        reason: ctx.tree.flags.featheredFletching
          ? 'Feathered Fletching конвертирует Projectile Speed в % Bow Damage (+ Quiver Effect)!'
          : 'Станет ключевым источником урона после взятия Feathered Fletching (№90).',
      };
    }
    if (slot === 'jewel' && /mana on kill|mana per enemy killed/.test(l)) {
      return { tier: 'core', label: 'Джекпот (Мана)', reason: 'Полностью решает проблему расхода Mana на картах (ставь в Jewel Socket №61).' };
    }
    if (slot === 'flaskLife' && /instant/.test(l)) {
      return { tier: 'core', label: 'Ключевой', reason: 'Instant Recovery спасает от резких просадок HP в бою.' };
    }
    if (slot === 'helmet' && /energy shield/.test(l) && (ctx.phase === 'hybrid' || ctx.phase === 'endgame' || ctx.tree.flags.subterfugeMask)) {
      return { tier: 'core', label: 'Ключевой (Hybrid)', reason: 'Через Subterfuge Mask каждый 1 ES на шлеме даёт ещё +1 базового Evasion!' };
    }
    if (slot === 'body' && /evasion rating/.test(l)) {
      return {
        tier: ctx.tree.flags.beastialSkin ? 'core' : 'useful',
        label: ctx.tree.flags.beastialSkin ? 'Ключевой (×2 Beastial)' : 'Полезный',
        reason: ctx.tree.flags.beastialSkin
          ? 'Beastial Skin удваивает Evasion Rating от Body Armour!'
          : 'Основная защитная база, которую удвоит Beastial Skin (№31).',
      };
    }
    if (/attack speed|skill speed/.test(l)) {
      return { tier: 'core', label: 'Ключевой', reason: 'Ускоряет накопление Freeze, DPS Ice Shot и плавность геймплея.' };
    }

    // Useful mods
    if (/maximum life/.test(l)) {
      return { tier: 'useful', label: 'Полезный', reason: 'Увеличивает пул выживаемости против пропущенных ударов.' };
    }
    if (/to (?:fire|cold|lightning|all elemental) resistance/.test(l)) {
      return { tier: 'useful', label: 'Полезный', reason: 'Помогает держать 75% Elemental Resistances после штрафов актов и Maps.' };
    }
    if (/chaos resistance/.test(l)) {
      return {
        tier: ctx.phase === 'campaign' ? 'situational' : 'core',
        label: ctx.phase === 'campaign' ? 'На будущее' : 'Ключевой (Maps)',
        reason: 'Критично на картах (цель 30–50%+ Chaos Res).',
      };
    }
    if (/to (?:dexterity|intelligence|strength|all attributes)/.test(l)) {
      return { tier: 'useful', label: 'Полезный', reason: 'Закрывает требования камней, луков и Support Gem Capacity.' };
    }
    if (/cold damage|elemental damage with attacks|projectile damage|freeze buildup|penetrates/.test(l)) {
      return { tier: 'useful', label: 'Полезный', reason: 'Надёжный прирост урона и скорости заморозки.' };
    }
    if (/accuracy rating|evasion rating|energy shield|charm slot|charges|recovery|mana regeneration|maximum mana/.test(l)) {
      return { tier: 'useful', label: 'Полезный', reason: 'Усиливает точность, защиту или сустейн маны/фласок.' };
    }
    if (/adds \d+ to \d+ (?:fire|lightning) damage to attacks/.test(l)) {
      return { tier: 'situational', label: 'Ситуативный', reason: 'Добавляет урон (помогает Harness the Elements через Shock/Ignite), но слабее Phys/Cold.' };
    }
    if (/critical/.test(l)) {
      return {
        tier: ctx.phase === 'hybrid' ? 'useful' : 'situational',
        label: 'Ситуативный',
        reason: 'Билд не собирает крит до позднего эндгейма — полезно, но не приоритет.',
      };
    }
    if (/rarity of items|life per enemy killed/.test(l)) {
      return { tier: 'situational', label: 'Бонус', reason: 'Приятный доп. стат для фарма.' };
    }

    if (/leech.*physical attack damage/i.test(l)) {
      return {
        tier: 'situational',
        label: 'Слабый Leech',
        reason: 'Работает только с оставшихся 20% физ. урона (Ice Shot конвертирует 80% в Cold).',
      };
    }

    return { tier: 'situational', label: 'Нейтральный', reason: 'Умеренное влияние на билд.' };
  }

  function gradeFromScore(score) {
    if (score >= 88) return { grade: 'S+', label: 'Идеал под билд', tone: 'ok' };
    if (score >= 74) return { grade: 'A', label: 'Отлично подходит', tone: 'ok' };
    if (score >= 56) return { grade: 'B', label: 'Хороший вариант', tone: 'gold' };
    if (score >= 38) return { grade: 'C', label: 'Временная / проходная', tone: 'warn' };
    return { grade: 'D', label: 'Слабо подходит билду', tone: 'warn' };
  }

  function clamp(v, lo = 0, hi = 100) {
    return Math.max(lo, Math.min(hi, Math.round(v)));
  }

  function evaluateBuildFit(rawOrItem, slotOverride = null) {
    const item = typeof rawOrItem === 'string' ? parseFullItem(rawOrItem) : rawOrItem;
    if (!item) return null;
    const slot = slotOverride && SLOT_BY_ID[slotOverride] ? slotOverride : item.slot;
    const ctx = getBuildContext();

    // Run Mod-by-Mod X-Ray
    const modXRay = [
      ...item.implicitMods.map((text) => Object.assign({ text, kind: 'implicit' }, classifyMod(text, slot, ctx))),
      ...item.explicitMods.map((text) => Object.assign({ text, kind: 'explicit' }, classifyMod(text, slot, ctx))),
    ];
    const deadMods = modXRay.filter((m) => m.tier === 'dead').length;
    const coreMods = modXRay.filter((m) => m.tier === 'core').length;

    let score = 15;
    const synergies = [];
    const advice = [];
    const metrics = [];

    // Helper for life / resistance scaling by phase & ilvl
    const lifeTarget = ctx.phase === 'campaign' ? Math.max(22, ctx.lvl * 1.35) : 95;
    const resTierMax =
      ctx.lvl < 14 ? 10 : ctx.lvl < 26 ? 15 : ctx.lvl < 38 ? 20 : ctx.lvl < 50 ? 25 : ctx.lvl < 65 ? 30 : 35;
    const resScore = () => {
      let pts = 0;
      const matchedGaps = [];
      if (item.fireRes > 0) {
        const bonus = ctx.needFire > 0 ? 1.35 : 0.7;
        pts += Math.min(22, (item.fireRes / resTierMax) * 14 * bonus);
        if (ctx.needFire > 0) matchedGaps.push(`+${item.fireRes}% Fire`);
      }
      if (item.coldRes > 0) {
        const bonus = ctx.needCold > 0 ? 1.35 : 0.7;
        pts += Math.min(22, (item.coldRes / resTierMax) * 14 * bonus);
        if (ctx.needCold > 0) matchedGaps.push(`+${item.coldRes}% Cold`);
      }
      if (item.lightRes > 0) {
        const bonus = ctx.needLight > 0 ? 1.35 : 0.7;
        pts += Math.min(22, (item.lightRes / resTierMax) * 14 * bonus);
        if (ctx.needLight > 0) matchedGaps.push(`+${item.lightRes}% Lightning`);
      }
      if (item.chaosRes > 0) {
        const bonus = ctx.phase === 'campaign' ? 0.5 : 1.4;
        pts += Math.min(18, (item.chaosRes / 25) * 12 * bonus);
        if (ctx.needChaos > 0) matchedGaps.push(`+${item.chaosRes}% Chaos`);
      }
      if (matchedGaps.length) {
        synergies.push(`Закрывает твои текущие дыры в сопротивлениях: ${matchedGaps.join(', ')}.`);
      }
      return Math.min(34, pts);
    };

    const attrTierMax = ctx.lvl < 15 ? 8 : ctx.lvl < 30 ? 12 : ctx.lvl < 45 ? 16 : 24;
    const attrScore = () => {
      let pts = 0;
      const hits = [];
      if (item.dex > 0) {
        pts += Math.min(12, (item.dex / attrTierMax) * (ctx.needDex ? 12 : 6));
        if (ctx.needDex) hits.push(`+${item.dex} Dex (закрывает нехватку!)`);
        if (ctx.tree.flags.falconTechnique && item.dex >= 20) {
          synergies.push(`Falcon Technique: +${item.dex} Dex даёт до +${Math.floor(item.dex / 20)}% Attack Speed.`);
        }
      }
      if (item.int > 0) {
        pts += Math.min(14, (item.int / attrTierMax) * (ctx.needInt ? 14 : 7));
        if (ctx.needInt) hits.push(`+${item.int} Int (нужно под Freezing Mark / Herald!)`);
      }
      if (item.str > 0) {
        pts += Math.min(12, (item.str / attrTierMax) * (ctx.needStr ? 12 : 6));
        if (ctx.needStr) hits.push(`+${item.str} Str (расширяет Red Support Capacity!)`);
      }
      if (hits.length) synergies.push(`Полезные атрибуты: ${hits.join(' · ')}.`);
      return Math.min(20, pts);
    };

    // Slot-specific intelligent scoring
    if (slot === 'bow') {
      const ev = window.PoE2.tools.evaluateBow(item);
      if (ev) {
        // Expected benchmark DPS by level for Ice Shot Deadeye
        const expectedDps =
          ctx.lvl < 15 ? 45 : ctx.lvl < 30 ? 95 : ctx.lvl < 50 ? 185 : ctx.lvl < 65 ? 290 : ctx.lvl < 80 ? 440 : 620;
        const dpsRatio = ev.totalDPS / expectedDps;
        const coldShare = ev.totalDPS > 0 ? ev.coldSynergyDPS / ev.totalDPS : 0;
        const earlyBowBonus = ctx.lvl < 28 ? 10 : 0;
        score = 18 + earlyBowBonus + Math.min(48, dpsRatio * 36) + coldShare * 16 + item.projLevels * 9 + item.extraArrow * 12;
        metrics.push(
          ['Total DPS', ev.totalDPS.toFixed(1)],
          ['Ice Shot Synergy', ev.coldSynergyDPS.toFixed(1)],
          ['Avg Hit (Snipe)', ev.avgHit.toFixed(1)],
          ['APS', ev.aps.toFixed(2)],
        );
        if (item.extraArrow) synergies.push('Дополнительная стрела (например, Dualstring Bow) — огромный прирост зачистки и Freeze!');
        if (item.projLevels > 0) synergies.push(`+${item.projLevels} к уровням Projectile Skills сильно бустит и Ice Shot, и Snipe (проверь Mana Cost).`);
        if (item.quality < 20) advice.push(`Качество ${item.quality}% → добавь Blacksmith’s Whetstone до 20% для прямого множителя физ. урона.`);
        if (item.sockets < 2) advice.push(`Сокетов ${item.sockets} → добавь Artificer’s Orb и вставь Iron Rune (+20% Phys) или Glacial Rune.`);
      }
    } else if (slot === 'quiver') {
      const qv = window.PoE2.tools.evaluateQuiver(item);
      if (qv) {
        const bench = ctx.phase === 'campaign' ? 65 : ctx.phase === 'maps' ? 120 : 175;
        score = 14 + Math.min(72, (qv.score / bench) * 60) + (item.life > 0 ? 6 : 0) + (item.dex > 0 ? 5 : 0);
        metrics.push(
          ['Индекс Quiver', qv.score.toFixed(0)],
          ['Quiver Effect', `×${qv.mult.toFixed(2)} (+${qv.quiverEffectPct}%)`],
          ['Flat Phys+Cold', (qv.phys + qv.cold).toFixed(1)],
          ['% Bow + ProjSpd', `${qv.totalIncDmg.toFixed(0)}%`],
        );
        if (qv.quiverEffectPct > 0) {
          synergies.push(`Твои пассивки Quiver Effect (+${qv.quiverEffectPct}%) усиливают каждый мод этого колчана в ×${qv.mult.toFixed(2)}!`);
        }
        if (item.projSpeedPct > 0) {
          synergies.push(
            qv.feathered
              ? `Feathered Fletching активен: ${item.projSpeedPct}% Proj Speed дают +${(item.projSpeedPct * qv.mult).toFixed(0)}% Bow Damage!`
              : `После взятия Feathered Fletching (№90) эти ${item.projSpeedPct}% Projectile Speed превратятся в % Bow Damage.`,
          );
        }
      }
    } else if (slot === 'boots') {
      const targetMs = ctx.lvl < 15 ? 10 : ctx.lvl < 30 ? 15 : ctx.lvl < 40 ? 20 : ctx.lvl < 55 ? 25 : 30;
      const msPts = item.moveSpeedPct >= targetMs ? 44 : (item.moveSpeedPct / targetMs) * 36;
      const lifePts = Math.min(20, (item.life / lifeTarget) * 16);
      const defPts =
        ctx.phase === 'hybrid'
          ? (item.evasion > 0 && item.es > 0 ? 14 : item.evasion > 0 || item.es > 0 ? 7 : 0)
          : item.evasion > 0
            ? 10
            : 0;
      score = 6 + msPts + lifePts + resScore() * 0.8 + defPts;
      metrics.push(
        ['Movement Speed', `${item.moveSpeedPct}% (цель ${targetMs}%)`],
        ['Maximum Life', `+${item.life}`],
        ['Elemental Res', `+${item.eleResTotal}%`],
        ['Evasion / ES', `${item.evasion} / ${item.es}`],
      );
      if (item.moveSpeedPct === 0) {
        advice.push('На Boots отсутствует Movement Speed — для Deadeye это почти всегда авто-отказ (кроме уникальных случаев).');
      } else if (item.moveSpeedPct >= targetMs) {
        synergies.push(`Отличный Movement Speed (${item.moveSpeedPct}%) — полностью закрывает ориентир для Lv ${ctx.lvl}.`);
      }
      if (ctx.phase === 'hybrid' && (!item.es || !item.evasion)) {
        advice.push('Для Hybrid (Lv 90+) на Boots желательна гибридная база Evasion + Energy Shield.');
      }
    } else if (slot === 'body') {
      const evTarget = ctx.lvl < 30 ? 180 : ctx.lvl < 65 ? 550 : ctx.lvl < 85 ? 1200 : 1800;
      const effEv = item.evasion * (ctx.tree.flags.beastialSkin ? 2 : 1);
      const evPts = Math.min(40, (item.evasion / evTarget) * 34);
      const lifePts = Math.min(20, (item.life / lifeTarget) * 16);
      const spiritPts = item.spirit > 0 ? Math.min(18, item.spirit * 0.45) : 0;
      score = 8 + evPts + lifePts + resScore() * 0.85 + spiritPts;
      metrics.push(
        ['Evasion Rating', `${item.evasion}${ctx.tree.flags.beastialSkin ? ` (×2 = ${effEv})` : ''}`],
        ['Maximum Life', `+${item.life}`],
        ['Elemental Res', `+${item.eleResTotal}%`],
        ['Spirit', item.spirit ? `+${item.spirit}` : '—'],
      );
      if (item.evasion > 0) {
        synergies.push(
          ctx.tree.flags.beastialSkin
            ? `Beastial Skin (№31) активен: эта броня даёт ${effEv} базового Evasion Rating!`
            : `С Beastial Skin (№31) эта броня даст ${item.evasion * 2} базового Evasion Rating.`,
        );
      } else if (item.armour > 0 && item.evasion === 0) {
        advice.push('Чистая Armour-база не синергирует с Beastial Skin, Deflection и Ghost Dance — ищи высокий Evasion Rating.');
      }
      if (item.spirit > 0) {
        checkSpiritBreakpoint(item.spirit, ctx.spirit, synergies, advice);
      }
    } else if (slot === 'helmet') {
      const wantHybridEs = ctx.phase === 'hybrid' || ctx.phase === 'endgame' || ctx.tree.flags.subterfugeMask;
      const esTarget = ctx.lvl >= 90 ? 350 : 250;
      const defPts = wantHybridEs
        ? Math.min(42, (item.es / esTarget) * 38) + Math.min(10, item.evasion / 60)
        : Math.min(30, (item.evasion / Math.max(60, ctx.lvl * 5)) * 26) + Math.min(12, item.es / 30);
      const lifePts = Math.min(22, (item.life / lifeTarget) * 18);
      score = 10 + defPts + lifePts + resScore() * 0.9 + attrScore() * 0.6;
      metrics.push(
        ['Energy Shield', `${item.es}${wantHybridEs ? ` (цель ${esTarget}+)` : ''}`],
        ['Evasion Rating', `${item.evasion}`],
        ['Maximum Life', `+${item.life}`],
        ['Elemental Res', `+${item.eleResTotal}%`],
      );
      if (item.es > 0) {
        synergies.push(
          ctx.tree.flags.subterfugeMask
            ? `Subterfuge Mask активен: ${item.es} ES на шлеме дополнительно дают +${item.es} базового Evasion Rating!`
            : `Под Hybrid (Subterfuge Mask №114) этот шлем добавит +${item.es} базового Evasion Rating.`,
        );
      } else if (wantHybridEs) {
        advice.push('На этапе Endgame/Hybrid ищи чистый Energy Shield Helmet (300–450+ ES) под Subterfuge Mask + Iron Runes.');
      }
    } else if (slot === 'gloves') {
      const flatDmg = item.addedPhysAvg * 1.15 + item.addedColdAvg + (item.addedFireAvg + item.addedLightAvg) * 0.65;
      const flatTarget = ctx.lvl < 15 ? 5 : ctx.lvl < 30 ? 11 : ctx.lvl < 65 ? 20 : 32;
      const dmgPts = Math.min(34, (flatDmg / flatTarget) * 28) + Math.min(16, item.attackSpeedPct * 1.2);
      const lifePts = Math.min(18, (item.life / lifeTarget) * 15);
      score = 10 + dmgPts + lifePts + resScore() * 0.8 + attrScore() * 0.5;
      metrics.push(
        ['Flat Phys+Cold', (item.addedPhysAvg + item.addedColdAvg).toFixed(1)],
        ['Attack Speed', item.attackSpeedPct ? `+${item.attackSpeedPct}%` : '—'],
        ['Maximum Life', `+${item.life}`],
        ['Elemental Res', `+${item.eleResTotal}%`],
      );
      if (flatDmg === 0) advice.push('На Gloves очень ценны Adds Physical или Cold Damage to Attacks + Attack Speed.');
    } else if (slot === 'ring1' || slot === 'ring2') {
      const flatDmg = item.addedPhysAvg * 1.15 + item.addedColdAvg + (item.addedFireAvg + item.addedLightAvg) * 0.65;
      const flatTarget = ctx.lvl < 15 ? 5 : ctx.lvl < 30 ? 10 : ctx.lvl < 65 ? 18 : 28;
      const dmgPts = Math.min(32, (flatDmg / flatTarget) * 26) + Math.min(10, (item.coldDmgPct + item.eleAttackDmgPct) * 0.3);
      const lifePts = Math.min(16, (item.life / lifeTarget) * 14);
      score = 10 + dmgPts + lifePts + resScore() + attrScore() * 0.7;
      metrics.push(
        ['Flat Phys+Cold', (item.addedPhysAvg + item.addedColdAvg).toFixed(1)],
        ['Elemental Res', `+${item.eleResTotal}%`],
        ['Chaos Res', item.chaosRes ? `+${item.chaosRes}%` : '—'],
        ['Maximum Life', `+${item.life}`],
      );
      if (item.eleResTotal >= 45) synergies.push('Сильное кольцо под закрытие Resistances (отлично держать даже как запасное перед боссом).');
    } else if (slot === 'amulet') {
      const lvlPts = Math.min(34, item.projLevels * 17);
      const spiritPts = item.spirit > 0 ? Math.min(26, item.spirit * 0.65) : 0;
      const lifePts = Math.min(18, (item.life / lifeTarget) * 14);
      const earlyAmmyBonus = ctx.lvl < 16 ? 26 : ctx.lvl < 35 ? 14 : 0;
      score = 10 + earlyAmmyBonus + lvlPts + spiritPts + lifePts + attrScore() * 1.25 + resScore() * 0.85;
      metrics.push(
        ['+Projectile Levels', item.projLevels ? `+${item.projLevels}` : '—'],
        ['+Spirit', item.spirit ? `+${item.spirit}` : '—'],
        ['Str / Dex / Int', `${item.str} / ${item.dex} / ${item.int}`],
        ['Elemental Res', `+${item.eleResTotal}%`],
      );
      if (item.spirit > 0) checkSpiritBreakpoint(item.spirit, ctx.spirit, synergies, advice);
      if (item.projLevels > 0) synergies.push(`+${item.projLevels} to Projectile Skills — главный эндгейм-мод на Amulet!`);
      if (!item.implicitMods.some((l) => /allocates/i.test(l)) && ctx.phase !== 'campaign') {
        advice.push('На амулете нет Anoint — намажь Notable через Distilled Emotions (см. раздел «Крафт и Руны»).');
      }
    } else if (slot === 'belt') {
      const lifePts = Math.min(28, (item.life / lifeTarget) * 22);
      const charmPts = ctx.lvl < 40 ? 16 : item.charmSlots >= 3 ? 20 : item.charmSlots === 2 ? 14 : 4;
      const strPts = Math.min(14, item.str * 0.5);
      const isHH = /headhunter/i.test(item.name);
      score = isHH ? 92 : 8 + lifePts + charmPts + strPts + resScore();
      metrics.push(
        ['Maximum Life', `+${item.life}`],
        ['Elemental Res', `+${item.eleResTotal}%`],
        ['+Strength', `+${item.str}`],
        ['Charm Slots', item.charmSlots ? String(item.charmSlots) : '1 (база)'],
      );
      if (isHH) synergies.push('Headhunter — абсолютный топ для зачистки плотных Maps! Для одиночных боссов держи запасной Rare Belt с Life/Res.');
    } else if (slot === 'flaskLife' || slot === 'flaskMana') {
      const isLife = slot === 'flaskLife';
      score =
        28 +
        (isLife && item.instantFlask ? 45 : 0) +
        Math.min(25, item.flaskRecoveryPct * 0.4) +
        Math.min(20, item.flaskChargesPct * 0.45) +
        (item.quality >= 15 ? 8 : 0);
      metrics.push(
        ['Тип', isLife ? 'Life Flask' : 'Mana Flask'],
        ['Instant', item.instantFlask ? 'Да ✓' : 'Нет'],
        ['Recovery / Charges', `+${item.flaskRecoveryPct}% / +${item.flaskChargesPct}%`],
        ['Quality', `+${item.quality}%`],
      );
      if (isLife && !item.instantFlask) advice.push('Для Life Flask крайне желателен префикс с Instant Recovery.');
    } else if (slot === 'charm') {
      const baseL = (item.name + ' ' + item.baseType).toLowerCase();
      const tierPts = /thawing/.test(baseL)
        ? 85
        : /stone/.test(baseL)
          ? 78
          : /grounding/.test(baseL)
            ? 72
            : /staunching|amethyst|golden/.test(baseL)
              ? 64
              : 45;
      score = tierPts + Math.min(15, item.flaskChargesPct * 0.35);
      metrics.push(['Charm', item.baseType || item.name], ['Quality', `+${item.quality}%`]);
      if (/thawing/.test(baseL)) synergies.push('Thawing Charm (иммунитет к Freeze) — самый важный Charm для Deadeye!');
    } else if (slot === 'jewel') {
      const manaPts = item.manaOnKillPct > 0 || item.manaOnKillFlat > 0 ? 46 : 0;
      const dmgPts = Math.min(
        40,
        (item.bowDmgPct + item.projDmgPct + item.coldDmgPct + item.eleAttackDmgPct) * 1.4 +
          item.attackSpeedPct * 3.5 +
          item.gainExtraCold * 4,
      );
      const defPts = Math.min(24, (item.evasionIncPct + item.esIncPct) * 1.2 + item.eleResTotal * 0.7);
      score = 12 + manaPts + dmgPts + defPts;
      metrics.push(
        ['Mana on Kill', item.manaOnKillPct ? `${item.manaOnKillPct}%` : item.manaOnKillFlat ? `+${item.manaOnKillFlat}` : '—'],
        ['Урон % / AS %', `+${item.bowDmgPct + item.projDmgPct + item.coldDmgPct + item.eleAttackDmgPct}% / +${item.attackSpeedPct}%`],
        ['Защита %', `+${item.evasionIncPct + item.esIncPct}%`],
      );
      if (manaPts > 0) synergies.push('Sapphire с Mana on Kill — обязательный первый самоцвет на Maps (Jewel Socket №61)!');
    } else {
      score = 20 + resScore() * 0.6 + attrScore() * 0.6 + coreMods * 14;
      advice.push('Не удалось точно определить слот — проверь, что скопировал предмет вместе со строкой «Item Class:».');
    }

    // Penalize dead mods & reward clean mod density
    score = score - deadMods * 8 + Math.min(10, coreMods * 2.5);

    // Check attribute & level requirement warnings
    if (item.reqLvl > ctx.lvl) {
      advice.push(`Требуется Character Level ${item.reqLvl} (у тебя Lv ${ctx.lvl}) — пока положи в Stash до апа.`);
    }
    if (item.reqDex > ctx.cs.dex) advice.push(`Не хватает ${item.reqDex - ctx.cs.dex} Dexterity (нужно ${item.reqDex}, есть ${ctx.cs.dex}).`);
    if (item.reqInt > ctx.cs.int) advice.push(`Не хватает ${item.reqInt - ctx.cs.int} Intelligence (нужно ${item.reqInt}, есть ${ctx.cs.int}).`);
    if (item.reqStr > ctx.cs.str) advice.push(`Не хватает ${item.reqStr - ctx.cs.str} Strength (нужно ${item.reqStr}, есть ${ctx.cs.str}).`);

    // Open affix / rune suggestion
    if (item.rarity === 'Rare' && item.explicitMods.length > 0 && item.explicitMods.length < 6 && score >= 58) {
      advice.push(`Свободных слотов под моды примерно ${6 - item.explicitMods.length} из 6 — можно усилить Exalted Orb.`);
    }
    if (['helmet', 'body', 'gloves', 'boots'].includes(slot) && item.sockets === 0 && score >= 62) {
      advice.push('Нет Socket — добавь Artificer’s Orb и вставь Rune под недостающий резист или Iron Rune (в ES-шлем/EV-броню).');
    }
    if (item.bondedMods?.length > 0) {
      advice.push('Строки Bonded: на рунах неактивны для Deadeye и не учитываются в оценке.');
    }

    const finalScore = clamp(score, 0, 100);
    const gradeInfo = gradeFromScore(finalScore);
    const triage = window.PoE2.tools.triageLootItem(item);

    return {
      item,
      slot,
      slotLabel: SLOT_BY_ID[slot]?.label || item.itemClass || 'Неизвестный слот',
      score: finalScore,
      grade: gradeInfo.grade,
      gradeLabel: gradeInfo.label,
      tone: gradeInfo.tone,
      phaseLabel: ctx.phaseLabel,
      modXRay,
      deadMods,
      coreMods,
      metrics,
      synergies,
      advice,
      triage,
    };
  }

  function checkSpiritBreakpoint(addedSpirit, currentSpirit, synergies, advice) {
    const nextTotal = currentSpirit + addedSpirit;
    const breakpoints = [30, 60, 90, 120, 150];
    const crossed = breakpoints.filter((bp) => currentSpirit < bp && nextTotal >= bp);
    if (crossed.length) {
      const names = {
        30: 'Herald of Ice',
        60: 'Combat Frenzy',
        90: 'Wind Dancer',
        120: 'Mirage Archer / Ghost Dance',
        150: 'полный эндгейм-набор Spirit',
      };
      synergies.push(`+${addedSpirit} Spirit (${currentSpirit} → ${nextTotal}) открывает порог ${crossed[0]} Spirit → ${names[crossed[0]]}!`);
    } else {
      advice.push(`+${addedSpirit} Spirit (${currentSpirit} → ${nextTotal}) пока не пересекает новый 30-Spirit порог — не переплачивай за Spirit, если он не включает новый навык.`);
    }
  }

  function compareItems(rawA, rawB, bowSim = { quality20: false, runes: 'none' }) {
    const evalA = evaluateBuildFit(rawA);
    const evalB = evaluateBuildFit(rawB);
    if (!evalA || !evalB) return { evalA, evalB, verdict: null, diffs: [] };

    const diffs = [];
    const pushDiff = (label, a, b, unit = '', goodUp = true) => {
      if (a === 0 && b === 0) return;
      const d = b - a;
      if (Math.abs(d) < 0.05) return;
      diffs.push({
        label,
        a: formatVal(a, unit),
        b: formatVal(b, unit),
        delta: `${d > 0 ? '+' : ''}${Number.isInteger(d) ? d : d.toFixed(1)}${unit}`,
        positive: goodUp ? d > 0 : d < 0,
      });
    };

    const A = evalA.item;
    const B = evalB.item;
    if (evalA.slot === 'bow' && evalB.slot === 'bow') {
      const ba = window.PoE2.tools.evaluateBow(A, { quality20: false, runes: 'none' });
      const bb = window.PoE2.tools.evaluateBow(B, bowSim);
      if (ba && bb) {
        pushDiff('Total DPS', ba.totalDPS, bb.totalDPS);
        pushDiff('Ice Shot Synergy DPS', ba.coldSynergyDPS, bb.coldSynergyDPS);
        pushDiff('Avg Hit (Snipe)', ba.avgHit, bb.avgHit);
        pushDiff('Attacks/sec', ba.aps, bb.aps);
      }
    } else if (evalA.slot === 'quiver' && evalB.slot === 'quiver') {
      const qa = window.PoE2.tools.evaluateQuiver(A);
      const qb = window.PoE2.tools.evaluateQuiver(B);
      if (qa && qb) {
        pushDiff('Индекс Quiver (с деревом)', qa.score, qb.score);
        pushDiff('Flat Phys+Cold (с деревом)', qa.phys + qa.cold, qb.phys + qb.cold);
        pushDiff('% Bow + Proj Speed', qa.totalIncDmg, qb.totalIncDmg, '%');
        pushDiff('Attack Speed', qa.atkSpd, qb.atkSpd, '%');
      }
    }

    pushDiff('Build Fit Score', evalA.score, evalB.score, '/100');
    pushDiff('Movement Speed', A.moveSpeedPct, B.moveSpeedPct, '%');
    pushDiff('Maximum Life', A.life, B.life);
    pushDiff('Evasion Rating', A.evasion, B.evasion);
    pushDiff('Energy Shield', A.es, B.es);
    pushDiff('Elemental Res (сумма)', A.eleResTotal, B.eleResTotal, '%');
    pushDiff('Chaos Resistance', A.chaosRes, B.chaosRes, '%');
    pushDiff('+Projectile Levels', A.projLevels, B.projLevels);
    pushDiff('+Spirit', A.spirit, B.spirit);
    pushDiff('Flat Phys+Cold to Attacks', A.addedPhysAvg + A.addedColdAvg, B.addedPhysAvg + B.addedColdAvg);
    pushDiff('Dexterity', A.dex, B.dex);
    pushDiff('Intelligence', A.int, B.int);
    pushDiff('Strength', A.str, B.str);

    const scoreDelta = evalB.score - evalA.score;
    const verdict =
      scoreDelta >= 6
        ? { title: 'КАНДИДАТ ЛУЧШЕ → НАДЕВАЙ ✓', tone: 'ok', text: `Прирост соответствия билду: +${scoreDelta} баллов (${evalA.grade} → ${evalB.grade}).` }
        : scoreDelta <= -6
          ? { title: 'ОСТАВЬ ТЕКУЩУЮ ВЕЩЬ', tone: 'warn', text: `Кандидат слабее на ${-scoreDelta} баллов (${evalA.grade} vs ${evalB.grade}).` }
          : { title: 'БЛИЗКО (СИТУАТИВНО)', tone: 'gold', text: `Разница всего ${scoreDelta >= 0 ? '+' : ''}${scoreDelta} баллов — выбирай по нужным Resistances / Attributes / комфорту.` };

    return { evalA, evalB, diffs, verdict };
  }

  function formatVal(v, unit) {
    return (Number.isInteger(v) ? String(v) : v.toFixed(1)) + unit;
  }

  // Rich demo items covering every archetype so the user can test immediately
  const SAMPLES = {
    boots: `Item Class: Boots
Rarity: Rare
Gale Stride
Laced Boots
--------
Evasion Rating: 142 (augmented)
--------
Requirements:
Level: 44
Dex: 62
--------
Sockets: S
--------
25% increased Movement Speed
+74 to maximum Life
+34% to Cold Resistance
+28% to Lightning Resistance
+12 to Dexterity`,

    helmet: `Item Class: Helmets
Rarity: Rare
Frostveil Crown
Kamasan Tiara
--------
Quality: +20% (augmented)
Energy Shield: 388 (augmented)
--------
Requirements:
Level: 78
Int: 120
--------
Sockets: S
--------
88% increased Energy Shield
+62 to maximum Energy Shield
+36% to Cold Resistance
+24% to Chaos Resistance
+18 to Intelligence`,

    body: `Item Class: Body Armours
Rarity: Rare
Windrunner Coat
Sleek Jacket
--------
Quality: +20% (augmented)
Evasion Rating: 1680 (augmented)
--------
Requirements:
Level: 72
Dex: 138
--------
Sockets: S S
--------
112% increased Evasion Rating
+105 to maximum Life
+38% to Fire Resistance
+31% to Lightning Resistance
+34 to Spirit`,

    amulet: `Item Class: Amulets
Rarity: Rare
Viper Pendant
Solar Amulet
--------
Requirements:
Level: 65
--------
+15 to Spirit (implicit)
--------
+2 to Level of all Projectile Skills
+32 to Spirit
+24 to Intelligence
+22 to Strength
+64 to maximum Life
+26% to Fire Resistance`,

    jewel: `Item Class: Jewels
Rarity: Rare
Mindspark
Sapphire
--------
Recover 2% of Mana on Kill
14% increased Cold Damage
10% increased Attack Speed with Bows
12% increased Evasion Rating`,

    badBoots: `Item Class: Boots
Rarity: Rare
Rusty Treads
Iron Greaves
--------
Armour: 85
--------
+22 to maximum Life
14% increased Spell Damage
+11 to Thorns Damage
15% increased Light Radius
+12% to Fire Resistance`,

    bowA: `Item Class: Bows
Rarity: Rare
Frostbite Recurve
Recurve Bow
--------
Quality: +10% (augmented)
Physical Damage: 32-68 (augmented)
Cold Damage: 14-26 (augmented)
Critical Hit Chance: 5.00%
Attacks per Second: 1.21 (augmented)
--------
Requirements:
Level: 16
Dex: 34
--------
Sockets: S
--------
58% increased Physical Damage
Adds 14 to 26 Cold Damage to Attacks
10% increased Attack Speed`,

    bowB: `Item Class: Bows
Rarity: Rare
Stormsong Dualstring
Dualstring Bow
--------
Physical Damage: 46-88 (augmented)
Critical Hit Chance: 5.00%
Attacks per Second: 1.18 (augmented)
--------
Requirements:
Level: 28
Dex: 58
--------
Sockets: S S
--------
Bow Attacks fire an additional Arrow (implicit)
--------
82% increased Physical Damage
Adds 8 to 15 Physical Damage to Attacks
7% increased Attack Speed
+2 to Level of all Projectile Skills`,

    quiver: `Item Class: Quivers
Rarity: Rare
Frostfeather Quiver
Primed Quiver
--------
7% increased Attack Speed (implicit)
--------
Adds 14 to 26 Cold Damage to Attacks
Adds 10 to 18 Physical Damage to Attacks
34% increased Damage with Bow Skills
26% increased Projectile Speed
+2 to Level of all Projectile Skills`,
  };

  window.PoE2.gearAI = {
    SLOTS,
    SLOT_BY_ID,
    SAMPLES,
    detectSlot,
    parseFullItem,
    evaluateBuildFit,
    compareItems,
    getBuildContext,
  };
})();
