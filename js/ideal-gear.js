window.PoE2 = window.PoE2 || {};

(function () {
  // Verified PoE 2 1.0 item bases & ilvl-gated modifier tier tables (PoE2DB / wiki)
  const BOW_BASES = [
    { reqLvl: 1, name: 'Crude Bow', min: 6, max: 9, aps: 1.2, dex: 0, imp: null },
    { reqLvl: 5, name: 'Shortbow', min: 7, max: 14, aps: 1.25, dex: 12, imp: null },
    { reqLvl: 11, name: 'Warden Bow', min: 12, max: 20, aps: 1.15, dex: 23, imp: 'Projectile Attacks have 30% chance to Chain (implicit)' },
    { reqLvl: 16, name: 'Recurve Bow', min: 15, max: 31, aps: 1.1, dex: 31, imp: null },
    { reqLvl: 22, name: 'Composite Bow', min: 19, max: 31, aps: 1.2, dex: 41, imp: null },
    { reqLvl: 28, name: 'Dualstring Bow', min: 19, max: 35, aps: 1.15, dex: 52, imp: 'Bow Attacks fire an additional Arrow (implicit)' },
    { reqLvl: 33, name: 'Cultist Bow', min: 22, max: 37, aps: 1.2, dex: 60, imp: null },
    { reqLvl: 48, name: 'Protector Bow', min: 35, max: 53, aps: 1.15, dex: 86, imp: 'Projectile Attacks have 30% chance to Chain (implicit)' },
    { reqLvl: 54, name: 'Twin Bow', min: 32, max: 60, aps: 1.15, dex: 96, imp: 'Bow Attacks fire an additional Arrow (implicit)' },
    { reqLvl: 65, name: 'Heavy Bow', min: 45, max: 75, aps: 1.2, dex: 114, imp: null },
    { reqLvl: 75, name: 'Warbow', min: 46, max: 77, aps: 1.1, dex: 153, imp: null },
    { reqLvl: 77, name: 'Warmonger Bow', min: 52, max: 86, aps: 1.2, dex: 160, imp: null },
    { reqLvl: 78, name: 'Obliterator Bow', min: 56, max: 94, aps: 1.15, dex: 163, imp: null },
  ];

  // Tier tables: [minIlvl, minVal, maxVal, tierName]
  const BOOT_MS_TIERS = [
    [1, 10, 10, 'T6 (ilvl 1+)'],
    [15, 15, 15, 'T5 (ilvl 15+)'],
    [30, 20, 20, 'T4 (ilvl 30+)'],
    [40, 25, 25, 'T3 (ilvl 40+)'],
    [55, 30, 30, 'T2 (ilvl 55+)'],
    [74, 35, 35, 'T1 (ilvl 74+)'],
  ];

  const ELE_RES_TIERS = [
    [1, 6, 10, 'T8 (ilvl 1+)'],
    [14, 11, 15, 'T7 (ilvl 14+)'],
    [26, 16, 20, 'T6 (ilvl 26+)'],
    [38, 21, 25, 'T5 (ilvl 38+)'],
    [50, 26, 30, 'T4 (ilvl 50+)'],
    [60, 31, 35, 'T3 (ilvl 60+)'],
    [71, 36, 40, 'T2 (ilvl 71+)'],
    [82, 41, 45, 'T1 (ilvl 82+)'],
  ];

  const CHAOS_RES_TIERS = [
    [16, 7, 11, 'T5 (ilvl 16+)'],
    [32, 12, 16, 'T4 (ilvl 32+)'],
    [48, 17, 21, 'T3 (ilvl 48+)'],
    [64, 22, 26, 'T2 (ilvl 64+)'],
    [78, 27, 31, 'T1 (ilvl 78+)'],
  ];

  const LIFE_BODY_TIERS = [
    [1, 15, 24, 'T12 (ilvl 1+)'],
    [11, 25, 39, 'T10 (ilvl 11+)'],
    [22, 40, 59, 'T9 (ilvl 22+)'],
    [33, 60, 84, 'T8 (ilvl 33+)'],
    [44, 85, 104, 'T7 (ilvl 44+)'],
    [54, 105, 124, 'T6 (ilvl 54+)'],
    [60, 125, 149, 'T5 (ilvl 60+)'],
    [65, 150, 174, 'T4 (ilvl 65+)'],
    [70, 175, 189, 'T3 (ilvl 70+)'],
    [75, 190, 199, 'T2 (ilvl 75+)'],
    [80, 200, 214, 'T1 (ilvl 80+)'],
  ];

  const LIFE_STD_TIERS = [
    [1, 18, 26, 'T9 (ilvl 1+)'],
    [12, 27, 38, 'T8 (ilvl 12+)'],
    [24, 39, 52, 'T7 (ilvl 24+)'],
    [35, 53, 68, 'T6 (ilvl 35+)'],
    [46, 69, 86, 'T5 (ilvl 46+)'],
    [56, 87, 104, 'T4 (ilvl 56+)'],
    [66, 105, 124, 'T3 (ilvl 66+)'],
    [76, 125, 144, 'T2 (ilvl 76+)'],
    [82, 145, 159, 'T1 (ilvl 82+)'],
  ];

  const BOW_PHYS_PCT_TIERS = [
    [1, 40, 49, 'T8 (ilvl 1+)'],
    [11, 50, 64, 'T7 (ilvl 11+)'],
    [23, 65, 84, 'T6 (ilvl 23+)'],
    [35, 85, 109, 'T5 (ilvl 35+)'],
    [46, 110, 134, 'T4 (ilvl 46+)'],
    [60, 135, 154, 'T3 (ilvl 60+)'],
    [73, 155, 169, 'T2 (ilvl 73+)'],
    [82, 170, 179, 'T1 (ilvl 82+)'],
  ];

  // [minIlvl, lowRoll, highRoll, tierName]
  const BOW_FLAT_PHYS_TIERS = [
    [1, 3, 6, 'T8 (ilvl 1+)'],
    [14, 7, 13, 'T7 (ilvl 14+)'],
    [26, 11, 21, 'T6 (ilvl 26+)'],
    [38, 16, 29, 'T5 (ilvl 38+)'],
    [50, 22, 39, 'T4 (ilvl 50+)'],
    [64, 28, 50, 'T3 (ilvl 64+)'],
    [74, 34, 60, 'T2 (ilvl 74+)'],
    [82, 40, 72, 'T1 (ilvl 82+)'],
  ];

  const BOW_FLAT_COLD_TIERS = [
    [1, 4, 8, 'T8 (ilvl 1+)'],
    [14, 9, 17, 'T7 (ilvl 14+)'],
    [26, 15, 28, 'T6 (ilvl 26+)'],
    [38, 22, 41, 'T5 (ilvl 38+)'],
    [50, 30, 56, 'T4 (ilvl 50+)'],
    [64, 40, 72, 'T3 (ilvl 64+)'],
    [74, 50, 88, 'T2 (ilvl 74+)'],
    [82, 60, 105, 'T1 (ilvl 82+)'],
  ];

  const BOW_AS_TIERS = [
    [1, 5, 7, 'T6 (ilvl 1+)'],
    [16, 8, 10, 'T5 (ilvl 16+)'],
    [30, 11, 13, 'T4 (ilvl 30+)'],
    [46, 14, 16, 'T3 (ilvl 46+)'],
    [60, 17, 19, 'T2 (ilvl 60+)'],
    [77, 20, 25, 'T1 (ilvl 77+)'],
  ];

  const BOW_PROJ_LVL_TIERS = [
    [36, 2, 2, 'T3 (ilvl 36+)'],
    [55, 3, 3, 'T2 (ilvl 55+)'],
    [81, 4, 4, 'T1 (ilvl 81+)'],
  ];

  const QUIVER_BOW_DMG_TIERS = [
    [4, 5, 10, 'T4 (ilvl 4+)'],
    [15, 11, 20, 'T3 (ilvl 15+)'],
    [30, 21, 30, 'T2 (ilvl 30+)'],
    [60, 31, 36, 'T1 (ilvl 60+)'],
  ];

  const QUIVER_PROJ_SPD_TIERS = [
    [14, 10, 17, 'T3 (ilvl 14+)'],
    [27, 18, 25, 'T2 (ilvl 27+)'],
    [41, 26, 33, 'T1 (ilvl 41+)'],
  ];

  const FLAT_ATK_PHYS_TIERS = [
    [1, 1, 3, 'T7 (ilvl 1+)'],
    [14, 3, 6, 'T6 (ilvl 14+)'],
    [28, 5, 10, 'T5 (ilvl 28+)'],
    [42, 8, 15, 'T4 (ilvl 42+)'],
    [56, 11, 20, 'T3 (ilvl 56+)'],
    [70, 14, 25, 'T2 (ilvl 70+)'],
    [80, 18, 31, 'T1 (ilvl 80+)'],
  ];

  const FLAT_ATK_COLD_TIERS = [
    [1, 2, 4, 'T7 (ilvl 1+)'],
    [14, 5, 9, 'T6 (ilvl 14+)'],
    [28, 9, 16, 'T5 (ilvl 28+)'],
    [42, 13, 23, 'T4 (ilvl 42+)'],
    [56, 18, 31, 'T3 (ilvl 56+)'],
    [70, 23, 39, 'T2 (ilvl 70+)'],
    [80, 29, 48, 'T1 (ilvl 80+)'],
  ];

  const GLOVE_AS_TIERS = [
    [1, 5, 7, 'T4 (ilvl 1+)'],
    [24, 8, 10, 'T3 (ilvl 24+)'],
    [48, 11, 13, 'T2 (ilvl 48+)'],
    [72, 14, 16, 'T1 (ilvl 72+)'],
  ];

  const AMULET_SPIRIT_TIERS = [
    [16, 20, 25, 'T4 (ilvl 16+)'],
    [30, 26, 34, 'T3 (ilvl 30+)'],
    [46, 43, 46, 'T2 (ilvl 46+)'],
    [54, 47, 50, 'T1 (ilvl 54+)'],
  ];

  const AMULET_PROJ_TIERS = [
    [35, 1, 1, 'T3 (ilvl 35+)'],
    [55, 2, 2, 'T2 (ilvl 55+)'],
    [75, 3, 3, 'T1 (ilvl 75+)'],
  ];

  const ATTR_TIERS = [
    [1, 5, 8, 'T6 (ilvl 1+)'],
    [15, 9, 12, 'T5 (ilvl 15+)'],
    [30, 13, 16, 'T4 (ilvl 30+)'],
    [45, 17, 21, 'T3 (ilvl 45+)'],
    [60, 22, 27, 'T2 (ilvl 60+)'],
    [75, 28, 33, 'T1 (ilvl 75+)'],
  ];

  const RUNE_BY_ILVL = [
    { minIlvl: 1, tier: 'Lesser', ironPhys: 14, ironDef: 14, eleRes: 10, glacialMin: 3, glacialMax: 5 },
    { minIlvl: 31, tier: 'Normal', ironPhys: 20, ironDef: 20, eleRes: 14, glacialMin: 6, glacialMax: 10 },
    { minIlvl: 55, tier: 'Greater', ironPhys: 25, ironDef: 25, eleRes: 18, glacialMin: 9, glacialMax: 15 },
    { minIlvl: 75, tier: 'Perfect', ironPhys: 30, ironDef: 30, eleRes: 22, glacialMin: 16, glacialMax: 20 },
  ];

  const STAGE_PRESETS = [
    { id: 'auto', label: 'Авто по текущему прогрессу' },
    { id: 'act1', label: 'Act 1 · Ogham (ilvl 12)', ilvl: 12, actIdx: 0 },
    { id: 'act2', label: 'Act 2 · Vastiri (ilvl 28)', ilvl: 28, actIdx: 1 },
    { id: 'act3', label: 'Act 3 · Vaal Jungle (ilvl 40)', ilvl: 40, actIdx: 2 },
    { id: 'act4', label: 'Act 4 · Kingsmarch (ilvl 51)', ilvl: 51, actIdx: 3 },
    { id: 'act5', label: 'Act 5 · Oriath (ilvl 58)', ilvl: 58, actIdx: 4 },
    { id: 'act6', label: 'Act 6 · Dreams (ilvl 64)', ilvl: 64, actIdx: 5 },
    { id: 'maps_early', label: 'Early Maps T1–T6 (ilvl 70)', ilvl: 70, actIdx: 5 },
    { id: 'maps_high', label: 'High Maps T10–T15 (ilvl 79)', ilvl: 79, actIdx: 5 },
    { id: 'hybrid', label: 'Endgame Hybrid EV+ES (ilvl 84)', ilvl: 84, actIdx: 5 },
  ];

  const ACT_RANGES = [
    [1, 15],
    [16, 31],
    [33, 45],
    [46, 53],
    [54, 60],
    [61, 64],
  ];

  function pickTier(table, ilvl) {
    let best = null;
    for (const row of table) {
      if (row[0] <= ilvl) best = row;
    }
    return best;
  }

  function pickRune(ilvl) {
    let best = RUNE_BY_ILVL[0];
    for (const r of RUNE_BY_ILVL) if (r.minIlvl <= ilvl) best = r;
    return best;
  }

  function estimateCurrentIlvl() {
    const B = window.PoE2.build;
    const actIdx = c.act || 0;
    const pos = c.pos[actIdx] || 0;
    const actLen = Math.max(1, B.acts[actIdx].length - 1);
    const inMaps = state.lvl >= 65 || !!c.marks['5-' + (B.acts[5].length - 1)];

    if (inMaps) {
      const ilvl = Math.max(65, Math.min(84, state.lvl >= 90 ? 84 : state.lvl));
      const stageLabel =
        state.lvl >= 90
          ? `Endgame Hybrid (Lv ${state.lvl} → ilvl ${ilvl})`
          : state.lvl >= 78
            ? `High Maps (Lv ${state.lvl} → ilvl ${ilvl})`
            : `Early Maps (Lv ${state.lvl} → ilvl ${ilvl})`;
      return { ilvl, actIdx: 5, inMaps: true, stageLabel, zoneName: 'Maps / Atlas' };
    }

    const [lo, hi] = ACT_RANGES[actIdx] || [1, 15];
    const zoneIlvl = Math.round(lo + (hi - lo) * (pos / actLen));
    const ilvl = Math.max(zoneIlvl, Math.min(hi, state.lvl));
    const zoneName = B.acts[actIdx][pos]?.[0] || `Act ${actIdx + 1}`;
    return {
      ilvl,
      actIdx,
      inMaps: false,
      stageLabel: `Act ${actIdx + 1} · ${zoneName} (ilvl ${ilvl})`,
      zoneName,
    };
  }

  function pickPriorityResistances(actIdx) {
    const res = window.PoE2.tools.computeResistances();
    const list = [
      { key: 'Cold', label: 'Cold Resistance', rune: 'Glacial Rune', need: 75 - res.net.cold },
      { key: 'Lightning', label: 'Lightning Resistance', rune: 'Storm Rune', need: 75 - res.net.light },
      { key: 'Fire', label: 'Fire Resistance', rune: 'Desert Rune', need: 75 - res.net.fire },
    ];
    // Boost Act boss element
    const bossRes = window.PoE2.build.actInfo[actIdx]?.bossRes || 'Cold';
    list.forEach((r) => {
      if (bossRes.includes(r.key)) r.need += 25;
    });
    list.sort((a, b) => b.need - a.need);
    return list;
  }

  function generateIdealItem(slotId, presetOrIlvl = 'auto') {
    const AI = window.PoE2.gearAI;
    let ilvl;
    let actIdx;
    let stageLabel;

    if (typeof presetOrIlvl === 'number') {
      ilvl = Math.max(1, Math.min(86, Math.floor(presetOrIlvl)));
      actIdx = ACT_RANGES.findIndex(([lo, hi]) => ilvl >= lo && ilvl <= hi);
      if (actIdx < 0) actIdx = 5;
      stageLabel = ilvl >= 82 ? `Endgame Hybrid (ilvl ${ilvl})` : ilvl >= 65 ? `Maps (ilvl ${ilvl})` : `Act ${actIdx + 1} (ilvl ${ilvl})`;
    } else if (presetOrIlvl && presetOrIlvl !== 'auto') {
      const p = STAGE_PRESETS.find((x) => x.id === presetOrIlvl);
      ilvl = p ? p.ilvl : 40;
      actIdx = p ? p.actIdx : 2;
      stageLabel = p ? p.label : `ilvl ${ilvl}`;
    } else {
      const est = estimateCurrentIlvl();
      ilvl = est.ilvl;
      actIdx = est.actIdx;
      stageLabel = est.stageLabel;
    }

    const rune = pickRune(ilvl);
    const resPrio = pickPriorityResistances(actIdx);
    const r1 = resPrio[0];
    const r2 = resPrio[1];
    const wantHybrid = ilvl >= 78 || state.lvl >= 90;

    const resT = pickTier(ELE_RES_TIERS, ilvl);
    const chaosT = pickTier(CHAOS_RES_TIERS, ilvl);
    const lifeBodyT = pickTier(LIFE_BODY_TIERS, ilvl);
    const lifeStdT = pickTier(LIFE_STD_TIERS, ilvl);
    const attrT = pickTier(ATTR_TIERS, ilvl);

    const reqLvlCap = Math.min(ilvl, Math.max(1, ilvl - 1));
    let itemClass = 'Equipment';
    let baseName = '';
    let reqLvl = reqLvlCap;
    let reqDex = Math.round(ilvl * 1.4);
    let quality = ilvl >= 16 ? 20 : 10;
    let sockets = 0;
    let runeAdvice = '';
    let anointAdvice = '';
    const implicits = [];
    const prefixes = [];
    const suffixes = [];
    const statsHeader = [];
    const tradeBudget = [];
    const tradeIdeal = [];

    const addTrade = (arr, field, min, note) => arr.push({ field, min, note });
    const midRoll = (lo, hi) => Math.round(lo + (hi - lo) * 0.85); // near-top realistic roll within [lo, hi]

    if (slotId === 'bow') {
      itemClass = 'Bows';
      // Prefer Dualstring/Twin/Warmonger/Obliterator when available at ilvl
      const eligible = BOW_BASES.filter((b) => b.reqLvl <= ilvl);
      let base = eligible[eligible.length - 1] || BOW_BASES[0];
      // In Act 3 (ilvl 33..47) Dualstring Bow (+1 Arrow) often outperforms Cultist Bow for Ice Shot!
      if (ilvl >= 28 && ilvl < 48) {
        base = BOW_BASES.find((b) => b.name === 'Dualstring Bow') || base;
      } else if (ilvl >= 54 && ilvl < 65) {
        base = BOW_BASES.find((b) => b.name === 'Twin Bow') || base;
      }
      baseName = base.name;
      reqLvl = base.reqLvl;
      reqDex = base.dex;
      sockets = ilvl >= 26 ? 2 : 1;
      const physPctT = pickTier(BOW_PHYS_PCT_TIERS, ilvl);
      const flatPhysT = pickTier(BOW_FLAT_PHYS_TIERS, ilvl);
      const flatColdT = pickTier(BOW_FLAT_COLD_TIERS, ilvl);
      const asT = pickTier(BOW_AS_TIERS, ilvl);
      const projT = pickTier(BOW_PROJ_LVL_TIERS, ilvl);

      const physPctVal = midRoll(physPctT[1], physPctT[2]);
      const asVal = midRoll(asT[1], asT[2]);
      const runeIronTotal = sockets * rune.ironPhys;
      const qualMult = 1 + quality / 100;
      const totalPhysMult = 1 + (physPctVal + runeIronTotal) / 100;

      const finalPhysMin = Math.round((base.min + flatPhysT[1]) * totalPhysMult * qualMult);
      const finalPhysMax = Math.round((base.max + flatPhysT[2]) * totalPhysMult * qualMult);
      const finalAps = +(base.aps * (1 + asVal / 100)).toFixed(2);
      const idealDps = Math.round(((finalPhysMin + finalPhysMax) / 2 + (flatColdT[1] + flatColdT[2]) / 2) * finalAps);
      const budgetDps = Math.round(idealDps * 0.72);

      statsHeader.push(
        `Quality: +${quality}% (augmented)`,
        `Physical Damage: ${finalPhysMin}-${finalPhysMax} (augmented)`,
        `Cold Damage: ${flatColdT[1]}-${flatColdT[2]} (augmented)`,
        `Critical Hit Chance: 5.00%`,
        `Attacks per Second: ${finalAps.toFixed(2)} (augmented)`,
      );

      if (base.imp) implicits.push(base.imp);
      implicits.push(`${runeIronTotal}% increased Physical Damage (rune)`);
      runeAdvice = `${sockets} × ${rune.tier === 'Normal' ? '' : rune.tier + ' '}Iron Rune (+${runeIronTotal}% Physical Damage) + +${quality}% Quality (Blacksmith’s Whetstone).`;

      prefixes.push(
        { mod: `${physPctVal}% increased Physical Damage`, tier: physPctT[3] },
        { mod: `Adds ${flatPhysT[1]} to ${flatPhysT[2]} Physical Damage`, tier: flatPhysT[3] },
        { mod: `Adds ${flatColdT[1]} to ${flatColdT[2]} Cold Damage`, tier: flatColdT[3] },
      );
      suffixes.push({ mod: `${asVal}% increased Attack Speed`, tier: asT[3] });
      if (projT) {
        suffixes.push({ mod: `+${projT[2]} to Level of all Projectile Skills`, tier: projT[3] });
      } else {
        suffixes.push({ mod: `+${midRoll(attrT[1], attrT[2])} to Dexterity`, tier: attrT[3] });
      }
      suffixes.push({ mod: `+${Math.round(40 + ilvl * 3.5)} to Accuracy Rating`, tier: 'Suffix' });

      addTrade(tradeBudget, 'Item Category', 'Bow', `База: ${base.name} или аналог`);
      addTrade(tradeBudget, 'Max Level Requirement', String(ilvl), 'Чтобы сразу надеть');
      addTrade(tradeBudget, 'Total DPS (Weapon Filters)', `≥ ${budgetDps}`, 'С учётом Phys + Cold');
      addTrade(tradeBudget, 'Attacks per Second', `≥ ${(base.aps * 1.05).toFixed(2)}`, 'Для быстрого Freeze');

      addTrade(tradeIdeal, 'Item Category / Base', base.name, base.imp ? 'Со встроенной доп. стрелой / Chain!' : 'Топ база на этот ilvl');
      addTrade(tradeIdeal, 'Total DPS (Weapon Filters)', `≥ ${idealDps}`, `pDPS + Cold DPS (${finalPhysMin}-${finalPhysMax} Phys)`);
      addTrade(tradeIdeal, '#% increased Attack Speed', `≥ ${asT[1]}%`, asT[3]);
      if (projT) addTrade(tradeIdeal, '+# to Level of all Projectile Skills', `≥ +${projT[1]}`, projT[3]);
      addTrade(tradeIdeal, 'Sockets', `≥ ${sockets}`, `Под ${rune.tier} Iron Rune`);
    } else if (slotId === 'quiver') {
      itemClass = 'Quivers';
      baseName = ilvl >= 44 ? 'Primed Quiver' : ilvl >= 22 ? 'Broadhead Quiver' : 'Broadhead Quiver';
      reqLvl = Math.max(1, ilvl - 2);
      reqDex = 0;
      quality = 0;
      sockets = 0;
      const bowDmgT = pickTier(QUIVER_BOW_DMG_TIERS, ilvl) || QUIVER_BOW_DMG_TIERS[0];
      const projSpdT = pickTier(QUIVER_PROJ_SPD_TIERS, ilvl);
      const fpT = pickTier(FLAT_ATK_PHYS_TIERS, ilvl);
      const fcT = pickTier(FLAT_ATK_COLD_TIERS, ilvl);
      const asT = pickTier(GLOVE_AS_TIERS, ilvl);
      const projLvl = ilvl >= 65 ? 2 : ilvl >= 5 ? 1 : 0;

      if (baseName === 'Primed Quiver') implicits.push('7% increased Attack Speed (implicit)');
      else implicits.push(`Adds ${Math.max(1, Math.round(fpT[1] * 0.4))} to ${Math.max(3, Math.round(fpT[2] * 0.5))} Physical Damage to Attacks (implicit)`);

      const bowDmgVal = midRoll(bowDmgT[1], bowDmgT[2]);
      const asVal = midRoll(asT[1], asT[2]);
      prefixes.push(
        { mod: `Adds ${fpT[1]} to ${fpT[2]} Physical Damage to Attacks`, tier: fpT[3] },
        { mod: `Adds ${fcT[1]} to ${fcT[2]} Cold Damage to Attacks`, tier: fcT[3] },
        { mod: `${bowDmgVal}% increased Damage with Bow Skills`, tier: bowDmgT[3] },
      );
      if (projLvl > 0) suffixes.push({ mod: `+${projLvl} to Level of all Projectile Skills`, tier: ilvl >= 65 ? 'T1 (Maps)' : 'ilvl 5+' });
      suffixes.push({ mod: `${asVal}% increased Attack Speed`, tier: asT[3] });
      if (projSpdT) suffixes.push({ mod: `${midRoll(projSpdT[1], projSpdT[2])}% increased Projectile Speed`, tier: projSpdT[3] });
      else suffixes.push({ mod: `+${midRoll(attrT[1], attrT[2])} to Dexterity`, tier: attrT[3] });

      runeAdvice = 'Колчаны не имеют сокетов — сила зависит от Quiver Effect (+64% с дерева) и Feathered Fletching.';

      addTrade(tradeBudget, 'Item Category', 'Quiver', 'Primed / Broadhead / Visceral');
      addTrade(tradeBudget, 'Adds # to # Cold/Phys Damage to Attacks', `≥ ${Math.round((fcT[1] + fcT[2]) * 0.35)} avg`, 'Хотя бы 1 плоский урон');
      addTrade(tradeBudget, '#% increased Damage with Bow Skills', `≥ ${bowDmgT[1]}%`, bowDmgT[3]);
      if (projLvl > 0) addTrade(tradeBudget, '+# to Level of all Projectile Skills', `≥ +1`, 'Очень сильный буст DPS');

      addTrade(tradeIdeal, 'Adds # to # Cold Damage to Attacks', `≥ ${fcT[1]}–${fcT[2]}`, fcT[3]);
      addTrade(tradeIdeal, 'Adds # to # Physical Damage to Attacks', `≥ ${fpT[1]}–${fpT[2]}`, fpT[3]);
      addTrade(tradeIdeal, '#% increased Damage with Bow Skills', `≥ ${bowDmgVal}%`, bowDmgT[3]);
      addTrade(tradeIdeal, '#% increased Attack Speed', `≥ ${asT[1]}%`, asT[3]);
      if (projSpdT) addTrade(tradeIdeal, '#% increased Projectile Speed', `≥ ${projSpdT[1]}%`, 'Конвертируется в Bow Dmg с Feathered Fletching');
      if (projLvl > 0) addTrade(tradeIdeal, '+# to Level of all Projectile Skills', `≥ +${projLvl}`, 'Топ суффикс');
    } else if (slotId === 'boots') {
      itemClass = 'Boots';
      baseName = wantHybrid ? 'Frayed Shoes (EV + ES)' : ilvl >= 50 ? 'Lizardscale Boots' : ilvl >= 28 ? 'Laced Boots' : 'Rawhide Boots';
      reqLvl = Math.max(1, ilvl - 2);
      sockets = 1;
      const msT = pickTier(BOOT_MS_TIERS, ilvl);
      const msVal = msT[2];
      const lifeVal = midRoll(lifeStdT[1], lifeStdT[2]);
      const res1Val = midRoll(resT[1], resT[2]);
      const res2Val = midRoll(resT[1], resT[2]);
      const evVal = Math.round(28 + ilvl * 3.1);
      const esVal = wantHybrid ? Math.round(ilvl * 1.4) : 0;

      statsHeader.push(`Quality: +${quality}% (augmented)`, `Evasion Rating: ${evVal} (augmented)`);
      if (esVal > 0) statsHeader.push(`Energy Shield: ${esVal} (augmented)`);
      implicits.push(`+${rune.eleRes}% to ${r1.label} (rune)`);
      runeAdvice = `1 × ${rune.tier === 'Normal' ? '' : rune.tier + ' '}${r1.rune} (+${rune.eleRes}% ${r1.key} Res) под босса/дыру в резах.`;

      prefixes.push(
        { mod: `${msVal}% increased Movement Speed`, tier: msT[3] },
        { mod: `+${lifeVal} to maximum Life`, tier: lifeStdT[3] },
        { mod: `${Math.min(100, 30 + ilvl)}% increased Evasion Rating`, tier: 'Prefix' },
      );
      suffixes.push(
        { mod: `+${res1Val}% to ${r1.label}`, tier: resT[3] },
        { mod: `+${res2Val}% to ${r2.label}`, tier: resT[3] },
      );
      if (chaosT && ilvl >= 64) suffixes.push({ mod: `+${midRoll(chaosT[1], chaosT[2])}% to Chaos Resistance`, tier: chaosT[3] });
      else suffixes.push({ mod: `+${midRoll(attrT[1], attrT[2])} to Dexterity`, tier: attrT[3] });

      const budgetMs = Math.max(10, msVal - 5);
      addTrade(tradeBudget, 'Item Category', 'Boots', wantHybrid ? 'Evasion + ES база' : 'Evasion база');
      addTrade(tradeBudget, '#% increased Movement Speed', `≥ ${budgetMs}%`, `Макс. для ilvl ${ilvl}: ${msVal}%`);
      addTrade(tradeBudget, '+# to maximum Life', `≥ ${Math.round(lifeStdT[1] * 0.8)}`, lifeStdT[3]);
      addTrade(tradeBudget, 'Pseudo: +#% total Elemental Resistance', `≥ ${Math.round(resT[1] * 1.5)}%`, 'Любая пара резистов');

      addTrade(tradeIdeal, '#% increased Movement Speed', `≥ ${msVal}%`, msT[3]);
      addTrade(tradeIdeal, '+# to maximum Life', `≥ ${lifeVal}`, lifeStdT[3]);
      addTrade(tradeIdeal, 'Pseudo: +#% total Elemental Resistance', `≥ ${res1Val + res2Val}%`, `${r1.key} + ${r2.key}`);
      if (wantHybrid) addTrade(tradeIdeal, 'Energy Shield (Armour Filters)', `≥ ${Math.round(esVal * 0.8)}`, 'Для Hybrid EV+ES');
    } else if (slotId === 'body') {
      itemClass = 'Body Armours';
      baseName = ilvl >= 65 ? 'Sleek Jacket' : ilvl >= 35 ? 'Scout’s Vest' : 'Leather Vest';
      reqLvl = Math.max(1, ilvl - 2);
      sockets = 2;
      const evVal = Math.round(90 + ilvl * 22);
      const lifeVal = midRoll(lifeBodyT[1], lifeBodyT[2]);
      const res1Val = midRoll(resT[1], resT[2]);
      const res2Val = midRoll(resT[1], resT[2]);
      const spiritVal = ilvl >= 60 ? 45 : ilvl >= 35 ? 30 : 0;

      statsHeader.push(`Quality: +${quality}% (augmented)`, `Evasion Rating: ${evVal} (augmented)`);
      implicits.push(`${sockets * rune.ironDef}% increased Evasion Rating (rune)`);
      runeAdvice =
        ilvl >= 60
          ? `2 × ${rune.tier} Iron Rune (+${sockets * rune.ironDef}% Evasion → ×2 от Beastial Skin!) или 2 × ${r1.rune}, если не хватает резов.`
          : `2 × ${rune.tier === 'Normal' ? '' : rune.tier + ' '}${r1.rune} (+${sockets * rune.eleRes}% ${r1.key} Res) или Iron Rune.`;

      prefixes.push(
        { mod: `+${lifeVal} to maximum Life`, tier: lifeBodyT[3] },
        { mod: `${Math.min(120, 40 + ilvl)}% increased Evasion Rating`, tier: 'Prefix (×2 Beastial Skin)' },
      );
      if (spiritVal > 0) prefixes.push({ mod: `+${spiritVal} to Spirit`, tier: 'Prefix (открывает доп. ауру)' });
      else prefixes.push({ mod: `+${Math.round(20 + ilvl * 2)} to Evasion Rating`, tier: 'Prefix' });

      suffixes.push(
        { mod: `+${res1Val}% to ${r1.label}`, tier: resT[3] },
        { mod: `+${res2Val}% to ${r2.label}`, tier: resT[3] },
      );
      if (chaosT && ilvl >= 60) suffixes.push({ mod: `+${midRoll(chaosT[1], chaosT[2])}% to Chaos Resistance`, tier: chaosT[3] });
      else suffixes.push({ mod: `+${midRoll(attrT[1], attrT[2])} to Dexterity`, tier: attrT[3] });

      addTrade(tradeBudget, 'Evasion Rating (Armour Filters)', `≥ ${Math.round(evVal * 0.65)}`, 'Удваивается Beastial Skin!');
      addTrade(tradeBudget, '+# to maximum Life', `≥ ${Math.round(lifeBodyT[1] * 0.85)}`, lifeBodyT[3]);
      addTrade(tradeBudget, 'Pseudo: +#% total Elemental Resistance', `≥ ${Math.round(resT[1] * 1.6)}%`, 'Закрытие резов');

      addTrade(tradeIdeal, 'Evasion Rating (Armour Filters)', `≥ ${evVal}`, 'Топ база под Beastial Skin');
      addTrade(tradeIdeal, '+# to maximum Life', `≥ ${lifeVal}`, lifeBodyT[3]);
      addTrade(tradeIdeal, 'Pseudo: +#% total Elemental Resistance', `≥ ${res1Val + res2Val}%`, `${r1.key} + ${r2.key}`);
      if (spiritVal > 0) addTrade(tradeIdeal, '+# to Spirit', `≥ ${spiritVal}`, 'Если открывает новый 30-Spirit порог');
    } else if (slotId === 'helmet') {
      itemClass = 'Helmets';
      baseName = wantHybrid ? 'Kamasan Tiara (Pure ES)' : ilvl >= 45 ? 'Hunter Hood' : 'Felt Cap';
      reqLvl = Math.max(1, ilvl - 2);
      sockets = 1;
      const lifeVal = midRoll(lifeStdT[1], lifeStdT[2]);
      const res1Val = midRoll(resT[1], resT[2]);
      const res2Val = midRoll(resT[1], resT[2]);
      const esVal = wantHybrid ? Math.round(180 + (ilvl - 60) * 9.5) : 0;
      const evVal = wantHybrid ? 0 : Math.round(45 + ilvl * 5.2);

      statsHeader.push(`Quality: +${quality}% (augmented)`);
      if (wantHybrid) {
        statsHeader.push(`Energy Shield: ${esVal} (augmented)`);
        implicits.push(`${rune.ironDef}% increased Energy Shield (rune)`);
        runeAdvice = `1 × ${rune.tier} Iron Rune (+${rune.ironDef}% ES → даёт и ES, и Evasion через Subterfuge Mask!)`;
        prefixes.push(
          { mod: `${Math.min(110, 40 + ilvl)}% increased Energy Shield`, tier: 'Prefix (Subterfuge Mask!)' },
          { mod: `+${Math.round(esVal * 0.22)} to maximum Energy Shield`, tier: 'Prefix' },
          { mod: `+${lifeVal} to maximum Life`, tier: lifeStdT[3] },
        );
      } else {
        statsHeader.push(`Evasion Rating: ${evVal} (augmented)`);
        implicits.push(`+${rune.eleRes}% to ${r1.label} (rune)`);
        runeAdvice = `1 × ${rune.tier === 'Normal' ? '' : rune.tier + ' '}${r1.rune} (+${rune.eleRes}% ${r1.key} Res).`;
        prefixes.push(
          { mod: `+${lifeVal} to maximum Life`, tier: lifeStdT[3] },
          { mod: `${Math.min(100, 30 + ilvl)}% increased Evasion Rating`, tier: 'Prefix' },
          { mod: `+${Math.round(15 + ilvl * 2)} to Accuracy Rating`, tier: 'Prefix' },
        );
      }
      suffixes.push(
        { mod: `+${res1Val}% to ${r1.label}`, tier: resT[3] },
        { mod: `+${res2Val}% to ${r2.label}`, tier: resT[3] },
      );
      if (chaosT && ilvl >= 64) suffixes.push({ mod: `+${midRoll(chaosT[1], chaosT[2])}% to Chaos Resistance`, tier: chaosT[3] });
      else suffixes.push({ mod: `+${midRoll(attrT[1], attrT[2])} to Intelligence`, tier: attrT[3] });

      if (wantHybrid) {
        addTrade(tradeBudget, 'Energy Shield (Armour Filters)', `≥ ${Math.round(esVal * 0.72)}`, 'Под Subterfuge Mask (+1 EV за 1 ES)');
        addTrade(tradeIdeal, 'Energy Shield (Armour Filters)', `≥ ${esVal}`, 'Топ ES Tiara');
      } else {
        addTrade(tradeBudget, 'Evasion Rating (Armour Filters)', `≥ ${Math.round(evVal * 0.65)}`, 'Evasion база');
        addTrade(tradeIdeal, 'Evasion Rating (Armour Filters)', `≥ ${evVal}`, 'Высокий Evasion');
      }
      addTrade(tradeBudget, '+# to maximum Life', `≥ ${Math.round(lifeStdT[1] * 0.8)}`, lifeStdT[3]);
      addTrade(tradeBudget, 'Pseudo: +#% total Elemental Resistance', `≥ ${Math.round(resT[1] * 1.5)}%`, 'Любые резы');
      addTrade(tradeIdeal, '+# to maximum Life', `≥ ${lifeVal}`, lifeStdT[3]);
      addTrade(tradeIdeal, 'Pseudo: +#% total Elemental Resistance', `≥ ${res1Val + res2Val}%`, `${r1.key} + ${r2.key}`);
    } else if (slotId === 'gloves') {
      itemClass = 'Gloves';
      baseName = ilvl >= 55 ? 'Spined Bracers' : ilvl >= 26 ? 'Suede Bracers' : 'Suede Bracers';
      reqLvl = Math.max(1, ilvl - 2);
      sockets = 1;
      const fpT = pickTier(FLAT_ATK_PHYS_TIERS, ilvl);
      const fcT = pickTier(FLAT_ATK_COLD_TIERS, ilvl);
      const asT = pickTier(GLOVE_AS_TIERS, ilvl);
      const lifeVal = midRoll(lifeStdT[1], lifeStdT[2]);
      const asVal = midRoll(asT[1], asT[2]);
      const res1Val = midRoll(resT[1], resT[2]);
      const evVal = Math.round(35 + ilvl * 3.4);

      statsHeader.push(`Quality: +${quality}% (augmented)`, `Evasion Rating: ${evVal} (augmented)`);
      implicits.push(`+${rune.eleRes}% to ${r1.label} (rune)`);
      runeAdvice = `1 × ${rune.tier === 'Normal' ? '' : rune.tier + ' '}${r1.rune} (+${rune.eleRes}% ${r1.key} Res).`;

      prefixes.push(
        { mod: `Adds ${fcT[1]} to ${fcT[2]} Cold Damage to Attacks`, tier: fcT[3] },
        { mod: `Adds ${fpT[1]} to ${fpT[2]} Physical Damage to Attacks`, tier: fpT[3] },
        { mod: `+${lifeVal} to maximum Life`, tier: lifeStdT[3] },
      );
      suffixes.push(
        { mod: `${asVal}% increased Attack Speed`, tier: asT[3] },
        { mod: `+${res1Val}% to ${r1.label}`, tier: resT[3] },
        { mod: `+${midRoll(attrT[1], attrT[2])} to Dexterity`, tier: attrT[3] },
      );

      addTrade(tradeBudget, 'Adds # to # Cold/Phys Damage to Attacks', `≥ ${Math.round((fcT[1] + fcT[2]) * 0.4)} avg`, 'Плоский урон к атакам');
      addTrade(tradeBudget, '+# to maximum Life', `≥ ${Math.round(lifeStdT[1] * 0.8)}`, lifeStdT[3]);
      addTrade(tradeBudget, '#% increased Attack Speed', `≥ ${asT[1]}%`, asT[3]);

      addTrade(tradeIdeal, 'Adds # to # Cold Damage to Attacks', `≥ ${fcT[1]}–${fcT[2]}`, fcT[3]);
      addTrade(tradeIdeal, 'Adds # to # Physical Damage to Attacks', `≥ ${fpT[1]}–${fpT[2]}`, fpT[3]);
      addTrade(tradeIdeal, '#% increased Attack Speed', `≥ ${asVal}%`, asT[3]);
      addTrade(tradeIdeal, '+# to maximum Life', `≥ ${lifeVal}`, lifeStdT[3]);
    } else if (slotId === 'ring1' || slotId === 'ring2') {
      itemClass = 'Rings';
      baseName = ilvl >= 50 ? 'Breach Ring / Sapphire Ring' : `${r1.key === 'Cold' ? 'Sapphire' : r1.key === 'Lightning' ? 'Topaz' : 'Ruby'} Ring`;
      reqLvl = Math.max(1, ilvl - 2);
      quality = 0;
      const fpT = pickTier(FLAT_ATK_PHYS_TIERS, ilvl);
      const fcT = pickTier(FLAT_ATK_COLD_TIERS, ilvl);
      const lifeVal = midRoll(lifeStdT[1], lifeStdT[2]);
      const res1Val = midRoll(resT[1], resT[2]);
      const res2Val = midRoll(resT[1], resT[2]);

      implicits.push(`+${Math.min(30, 18 + Math.floor(ilvl / 5))}% to ${r1.label} (implicit)`);
      runeAdvice = 'Кольца не имеют сокетов; на Maps можно улучшать Catalyst (Adaptive / Cold / Flesh).';

      prefixes.push(
        { mod: `Adds ${fcT[1]} to ${fcT[2]} Cold Damage to Attacks`, tier: fcT[3] },
        { mod: `Adds ${fpT[1]} to ${fpT[2]} Physical Damage to Attacks`, tier: fpT[3] },
        { mod: `+${lifeVal} to maximum Life`, tier: lifeStdT[3] },
      );
      suffixes.push(
        { mod: `+${res1Val}% to ${r1.label}`, tier: resT[3] },
        { mod: `+${res2Val}% to ${r2.label}`, tier: resT[3] },
      );
      if (chaosT && ilvl >= 60) suffixes.push({ mod: `+${midRoll(chaosT[1], chaosT[2])}% to Chaos Resistance`, tier: chaosT[3] });
      else suffixes.push({ mod: `+${midRoll(attrT[1], attrT[2])} to Intelligence`, tier: attrT[3] });

      addTrade(tradeBudget, 'Adds # to # Cold/Phys Damage to Attacks', `≥ ${Math.round((fcT[1] + fcT[2]) * 0.4)} avg`, 'Урон к атакам');
      addTrade(tradeBudget, 'Pseudo: +#% total Elemental Resistance', `≥ ${Math.round(resT[1] * 1.8)}%`, 'Включая implicit кольца');
      addTrade(tradeBudget, '+# to maximum Life', `≥ ${Math.round(lifeStdT[1] * 0.75)}`, lifeStdT[3]);

      addTrade(tradeIdeal, 'Adds # to # Cold Damage to Attacks', `≥ ${fcT[1]}–${fcT[2]}`, fcT[3]);
      addTrade(tradeIdeal, 'Adds # to # Physical Damage to Attacks', `≥ ${fpT[1]}–${fpT[2]}`, fpT[3]);
      addTrade(tradeIdeal, 'Pseudo: +#% total Elemental Resistance', `≥ ${res1Val + res2Val + 20}%`, '2 тира резов + implicit');
      addTrade(tradeIdeal, '+# to maximum Life', `≥ ${lifeVal}`, lifeStdT[3]);
    } else if (slotId === 'amulet') {
      itemClass = 'Amulets';
      baseName = ilvl >= 45 ? 'Solar Amulet (+Spirit)' : 'Amber / Lapis Amulet';
      reqLvl = Math.max(1, ilvl - 2);
      quality = 0;
      const spT = pickTier(AMULET_SPIRIT_TIERS, ilvl);
      const prT = pickTier(AMULET_PROJ_TIERS, ilvl);
      const lifeVal = midRoll(lifeStdT[1], lifeStdT[2]);
      const res1Val = midRoll(resT[1], resT[2]);
      const attrVal = midRoll(attrT[1], attrT[2]);

      if (ilvl >= 45) implicits.push('+15 to Spirit (implicit)');
      else implicits.push('+18 to Intelligence (implicit)');
      if (ilvl >= 65) {
        implicits.push('Allocates Master Fletching (enchant)');
        anointAdvice = 'Anoint (Distilled Emotions): Master Fletching / Subterfuge Mask / Proficiency (бюджет).';
      } else {
        anointAdvice = 'В Campaign Anoint не обязателен; на Maps намажь Notable через Distilled Emotions.';
      }
      runeAdvice = 'Амулеты не имеют сокетов — главный слот под +Projectile Skills, Spirit и закрытие Int/Str.';

      prefixes.push({ mod: `+${lifeVal} to maximum Life`, tier: lifeStdT[3] });
      if (spT) prefixes.push({ mod: `+${midRoll(spT[1], spT[2])} to Spirit`, tier: spT[3] });
      else prefixes.push({ mod: `${Math.min(40, 12 + ilvl)}% increased Evasion Rating`, tier: 'Prefix' });
      prefixes.push({ mod: `${Math.min(45, 15 + Math.round(ilvl * 0.4))}% increased Evasion Rating`, tier: 'Prefix' });

      if (prT) suffixes.push({ mod: `+${prT[2]} to Level of all Projectile Skills`, tier: prT[3] });
      else suffixes.push({ mod: `+${attrVal} to Strength`, tier: attrT[3] });
      suffixes.push(
        { mod: `+${attrVal} to Intelligence`, tier: attrT[3] },
        { mod: `+${res1Val}% to ${r1.label}`, tier: resT[3] },
      );

      addTrade(tradeBudget, '+# to maximum Life', `≥ ${Math.round(lifeStdT[1] * 0.75)}`, lifeStdT[3]);
      addTrade(tradeBudget, '+# to Intelligence / Strength', `≥ ${attrT[1]}`, 'Закрытие требований камней');
      if (prT) addTrade(tradeBudget, '+# to Level of all Projectile Skills', `≥ +1`, 'Лучший прирост урона');

      if (prT) addTrade(tradeIdeal, '+# to Level of all Projectile Skills', `≥ +${prT[2]}`, prT[3]);
      if (spT) addTrade(tradeIdeal, '+# to Spirit', `≥ ${spT[1]}`, 'Если открывает Wind Dancer / Mirage Archer / Ghost Dance');
      addTrade(tradeIdeal, '+# to maximum Life', `≥ ${lifeVal}`, lifeStdT[3]);
      addTrade(tradeIdeal, '+# to all Attributes / Intelligence', `≥ ${attrVal}`, attrT[3]);
    } else if (slotId === 'belt') {
      itemClass = 'Belts';
      baseName = ilvl >= 60 ? 'Utility Belt / Fine Belt' : 'Rawhide Belt';
      reqLvl = Math.max(1, ilvl - 2);
      quality = 0;
      const lifeVal = midRoll(lifeStdT[1], lifeStdT[2]);
      const res1Val = midRoll(resT[1], resT[2]);
      const res2Val = midRoll(resT[1], resT[2]);
      const strVal = midRoll(attrT[1], attrT[2]);
      const charmSlots = ilvl >= 70 ? 3 : ilvl >= 40 ? 2 : 1;

      implicits.push(`Has ${charmSlots} Charm Slots (implicit)`);
      runeAdvice = 'Ищи пояс с 2–3 Charm Slots (под Thawing + Stone + Grounding Charm). В эндгейме на плотные карты — Headhunter.';

      prefixes.push(
        { mod: `+${lifeVal} to maximum Life`, tier: lifeStdT[3] },
        { mod: `+${Math.round(20 + ilvl)} to maximum Mana`, tier: 'Prefix' },
        { mod: `${Math.min(35, 10 + Math.round(ilvl * 0.3))}% increased Flask Life Recovery rate`, tier: 'Prefix' },
      );
      suffixes.push(
        { mod: `+${res1Val}% to ${r1.label}`, tier: resT[3] },
        { mod: `+${res2Val}% to ${r2.label}`, tier: resT[3] },
        { mod: `+${strVal} to Strength`, tier: attrT[3] },
      );

      addTrade(tradeBudget, '+# to maximum Life', `≥ ${Math.round(lifeStdT[1] * 0.8)}`, lifeStdT[3]);
      addTrade(tradeBudget, 'Pseudo: +#% total Elemental Resistance', `≥ ${Math.round(resT[1] * 1.5)}%`, 'Любая пара резистов');
      if (charmSlots >= 2) addTrade(tradeBudget, 'Charm Slots', `≥ 2`, 'Под Thawing + Stone Charm');

      addTrade(tradeIdeal, '+# to maximum Life', `≥ ${lifeVal}`, lifeStdT[3]);
      addTrade(tradeIdeal, 'Pseudo: +#% total Elemental Resistance', `≥ ${res1Val + res2Val}%`, `${r1.key} + ${r2.key}`);
      addTrade(tradeIdeal, '+# to Strength', `≥ ${strVal}`, 'Для Red Support Gem Capacity');
      addTrade(tradeIdeal, 'Charm Slots', `≥ ${charmSlots}`, 'Макс. защита от Freeze/Stun/Shock');
    } else if (slotId === 'flaskLife' || slotId === 'flaskMana') {
      const isLife = slotId === 'flaskLife';
      itemClass = isLife ? 'Life Flasks' : 'Mana Flasks';
      const tierName = ilvl >= 60 ? 'Ultimate' : ilvl >= 50 ? 'Gargantuan' : ilvl >= 40 ? 'Colossal' : ilvl >= 30 ? 'Giant' : ilvl >= 23 ? 'Grand' : ilvl >= 16 ? 'Greater' : ilvl >= 10 ? 'Medium' : 'Lesser';
      baseName = `${tierName} ${isLife ? 'Life' : 'Mana'} Flask`;
      reqLvl = Math.min(60, ilvl);
      quality = 20;
      statsHeader.push(`Quality: +20% (augmented)`);
      runeAdvice = 'Подними Quality до +20% через Glassblower’s Bauble.';
      if (isLife) {
        prefixes.push({ mod: 'Instant Recovery', tier: 'Prefix (S-tier!)' });
        suffixes.push({ mod: '35% increased Charges', tier: 'Suffix' });
        addTrade(tradeBudget, 'Item Category', 'Life Flask', `База: ${baseName}`);
        addTrade(tradeBudget, 'Mod', 'Instant Recovery', 'Обязательный мод выживания');
        addTrade(tradeIdeal, 'Base', baseName, 'Актуальный тир под уровень');
        addTrade(tradeIdeal, 'Mod', 'Instant Recovery + Increased Charges / Charges per Second', 'Идеал + 20% Quality');
      } else {
        prefixes.push({ mod: '45% increased Amount Recovered', tier: 'Prefix' });
        suffixes.push({ mod: 'Gains 0.25 Charges per Second', tier: 'Suffix' });
        addTrade(tradeBudget, 'Item Category', 'Mana Flask', `База: ${baseName}`);
        addTrade(tradeBudget, 'Mod', 'Increased Amount Recovered / Charges', 'Для боссов');
        addTrade(tradeIdeal, 'Base', baseName, 'Актуальный тир + 20% Quality');
        addTrade(tradeIdeal, 'Mod', 'Increased Recovery Rate + Gains Charges per Second', 'Бесконечная мана на боссах');
      }
    } else if (slotId === 'charm') {
      itemClass = 'Charms';
      baseName = actIdx === 1 || actIdx === 4 ? 'Grounding Charm' : 'Thawing Charm';
      reqLvl = Math.max(1, Math.min(50, ilvl));
      quality = 20;
      statsHeader.push(`Quality: +20% (augmented)`);
      prefixes.push({ mod: '25% increased Duration', tier: 'Prefix' });
      suffixes.push({ mod: '25% reduced Charges per use', tier: 'Suffix' });
      runeAdvice = 'Thawing Charm (от Freeze) — №1 всегда; на Jamanra (Act 2) и Lumerius (Act 5) ставь Grounding Charm; 2-м слотом — Stone Charm.';
      addTrade(tradeBudget, 'Base', baseName, 'Снимает главный статус акта');
      addTrade(tradeIdeal, 'Base', 'Thawing Charm + Stone Charm', 'С reduced Charges per use / increased Duration');
    } else {
      // Jewel
      itemClass = 'Jewels';
      baseName = 'Sapphire';
      reqLvl = 0;
      quality = 0;
      runeAdvice = 'Первый Jewel Socket (№61) — обязательно Sapphire с Recover 2% of Mana on Kill! Второй (№91) — чистый урон/защита.';
      prefixes.push(
        { mod: '14% increased Cold Damage', tier: 'Prefix' },
        { mod: '14% increased Projectile Damage', tier: 'Prefix' },
      );
      suffixes.push(
        { mod: 'Recover 2% of Mana on Kill', tier: 'Suffix (Джекпот!)' },
        { mod: '8% increased Attack Speed with Bows', tier: 'Suffix' },
      );
      addTrade(tradeBudget, 'Base', 'Sapphire', 'Синий самоцвет');
      addTrade(tradeBudget, 'Recover #% of Mana on Kill', '≥ 2%', 'Решает ману на зачистке Maps!');
      addTrade(tradeIdeal, 'Recover #% of Mana on Kill', '≥ 2%', 'Обязательно для Socket №61');
      addTrade(tradeIdeal, '#% increased Cold / Projectile / Bow Damage', '≥ 12%', '1–2 мода урона');
      addTrade(tradeIdeal, '#% increased Attack Speed with Bows', '≥ 6%', 'Или +% Evasion / ES');
    }

    // Build authentic PoE 2 Ctrl+C item text
    const lines = [`Item Class: ${itemClass}`, `Rarity: Rare`, `Идеал · ${stageLabel.split('(')[0].trim()}`, baseName];
    if (statsHeader.length) lines.push('--------', ...statsHeader);
    if (reqLvl > 0) lines.push('--------', `Requires: Level ${reqLvl}${reqDex > 0 ? `, ${reqDex} Dex` : ''}`);
    if (sockets > 0) lines.push('--------', `Sockets: ${Array(sockets).fill('S').join(' ')}`);
    lines.push('--------', `Item Level: ${ilvl}`);
    if (implicits.length) lines.push('--------', ...implicits);
    lines.push('--------', ...prefixes.map((p) => p.mod), ...suffixes.map((s) => s.mod));
    const rawText = lines.join('\n');

    return {
      slotId,
      slotLabel: AI.SLOT_BY_ID[slotId]?.label || slotId,
      ilvl,
      actIdx,
      stageLabel,
      itemClass,
      baseName,
      reqLvl,
      reqDex,
      quality,
      sockets,
      runeAdvice,
      anointAdvice,
      implicits,
      prefixes,
      suffixes,
      rawText,
      tradeFilters: {
        budget: tradeBudget,
        ideal: tradeIdeal,
      },
    };
  }

  window.PoE2.idealGear = {
    STAGE_PRESETS,
    BOW_BASES,
    estimateCurrentIlvl,
    generateIdealItem,
  };
})();
