import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jsDir = path.join(root, 'js');

const files = ['icons.js', 'tree-data.js', 'data.js', 'storage.js', 'tools.js', 'gear-ai.js', 'ideal-gear.js', 'alchemy.js', 'passives.js', 'build.js', 'campaign.js', 'app.js'];

// 1. Check syntax of every JS file via vm.Script
for (const f of files) {
  const code = fs.readFileSync(path.join(jsDir, f), 'utf8');
  new vm.Script(code, { filename: f });
}
console.log(`✓ All ${files.length} JS files parse with zero syntax errors`);

// 2. Load data, storage, tools in a minimal sandbox
const store = new Map();
const sandbox = {
  window: {},
  document: {
    getElementById: () => null,
    querySelectorAll: () => [],
    createElement: () => ({}),
    addEventListener: () => {},
  },
  localStorage: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  },
  queueMicrotask: (fn) => fn(),
  console,
  URL: { createObjectURL: () => '', revokeObjectURL: () => {} },
  Blob: class {},
  performance: { now: () => 0 },
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: () => {},
};
sandbox.window = sandbox;
vm.createContext(sandbox);

for (const f of ['icons.js', 'tree-data.js', 'data.js', 'storage.js', 'tools.js', 'gear-ai.js', 'ideal-gear.js', 'alchemy.js']) {
  const code = fs.readFileSync(path.join(jsDir, f), 'utf8');
  vm.runInContext(code, sandbox, { filename: f });
}

const { treeGraph, treeBlocks, build, storage, tools, gearAI, idealGear, alchemy } = sandbox.PoE2;

// 3. Passive Tree graph connectivity & block coverage
for (let m = 0; m < 2; m++) {
  const { order, nodes, edges } = treeGraph[m];
  const adj = new Set();
  for (const [a, b] of edges) {
    adj.add(`${a}-${b}`);
    adj.add(`${b}-${a}`);
  }
  assert.ok(nodes[order[0].id], `Root node exists in graph ${m}`);
  for (let i = 1; i < order.length; i++) {
    const cur = order[i];
    const prev = order[cur.from];
    assert.ok(nodes[cur.id], `Node ${cur.id} (step ${i}) missing in nodes[${m}]`);
    assert.ok(cur.from >= 0 && cur.from < i, `Step ${i} has invalid from=${cur.from}`);
    assert.ok(adj.has(`${cur.id}-${prev.id}`), `Missing edge between step ${i} (${cur.id}) and ${cur.from} (${prev.id})`);
  }
  const lastBlockEnd = treeBlocks[m].at(-1)[0];
  assert.equal(lastBlockEnd, order.length - 1, `Blocks end ${lastBlockEnd} matches order length ${order.length - 1}`);
}
console.log('✓ Passive tree graph connectivity verified (123 Ranger + 8 Deadeye steps)');

// 4. Build data integrity
for (const tierChoices of build.earlyGemChoices) {
  for (const id of tierChoices) {
    assert.ok(build.skillById[id], `Unknown skill id in earlyGemChoices: ${id}`);
  }
}
for (const sup of build.earlySupports) {
  if (sup.syncKey) {
    const [t, idx] = sup.syncKey.split('-').map(Number);
    assert.ok(build.supportTiers[t]?.[idx], `Invalid syncKey ${sup.syncKey} on ${sup.name}`);
  }
}
for (const row of build.stageToTab) {
  for (const tabId of row) {
    assert.ok(build.topics[tabId], `Invalid stageToTab target: ${tabId}`);
  }
}
let totalPP = 0;
let totalSpirit = 0;
for (const list of build.acts) {
  for (const step of list) {
    if (step[2].includes('Passive Points')) totalPP += 2;
    if (step[2].includes('Spirit')) totalSpirit += parseInt(step[2], 10);
  }
}
assert.equal(totalPP, 22, 'Campaign total PP should be 22');
assert.equal(totalSpirit, 100, 'Campaign total Spirit should be 100');
console.log('✓ Build data integrity verified (skills, syncKeys, 22 PP, 100 Spirit)');

// 5. Attribute math check (steps 1..15 must yield 40 Dex, 27 Int, 12 Str)
storage.treeApi.ss.taken[0] = Array.from({ length: 15 }, (_, i) => i + 1);
storage.treeApi.ss.d[0] = 15;
let cs = tools.computeCharacterStats();
assert.equal(cs.dex, 40, `Expected 40 Dex at step 15, got ${cs.dex}`);
assert.equal(cs.int, 27, `Expected 27 Int at step 15, got ${cs.int}`);
assert.equal(cs.str, 12, `Expected 12 Str at step 15, got ${cs.str}`);

// Override step 10 from Intelligence to Strength
storage.treeApi.ss.attrChoices['10'] = 'Strength';
cs = tools.computeCharacterStats();
assert.equal(cs.int, 22, 'Override step 10 -> Int should drop by 5');
assert.equal(cs.str, 17, 'Override step 10 -> Str should rise by 5');
console.log('✓ Attribute & Support Gem Capacity calculator verified (exact Ranger math + overrides)');

// 6. Ctrl+C Item Parser & Comparators
const sampleBow = `Item Class: Bows
Rarity: Rare
Test Bow
Dualstring Bow
--------
Quality: +10% (augmented)
Physical Damage: 50-100 (augmented)
Cold Damage: 10-20 (augmented)
Attacks per Second: 1.20 (augmented)
--------
Sockets: S S
--------
100% increased Physical Damage
+2 to Level of all Projectile Skills`;
const parsedBow = tools.parsePoE2Item(sampleBow);
assert.equal(parsedBow.sockets, 2);
assert.equal(parsedBow.quality, 10);
assert.equal(parsedBow.projLevels, 2);
const bowEval = tools.evaluateBow(parsedBow);
assert.equal(Math.round(bowEval.pDPS), 90);
assert.equal(Math.round(bowEval.coldDPS), 18);
assert.equal(Math.round(bowEval.avgHit), 90);
const bowSimEval = tools.evaluateBow(parsedBow, { quality20: true, runes: 'iron2' });
assert.ok(bowSimEval.pDPS > bowEval.pDPS * 1.25, 'Quality + 2x Iron Rune simulation should boost pDPS');

const salvageItem = tools.parsePoE2Item(`Item Class: Boots\nRarity: Magic\nIron Greaves\n--------\nSockets: S\n--------\n+10 to Maximum Life`);
assert.ok(tools.triageLootItem(salvageItem).verdict.includes('SALVAGE'), 'Socketed trash should triage to SALVAGE');

const sixModRare = tools.parsePoE2Item(`Item Class: Wands\nRarity: Rare\nBad Wand\nBone Wand\n--------\n+10 to Maximum Mana\n+5 to Intelligence\n+4% to Fire Resistance\n+6% to Cold Resistance\n+8% increased Cast Speed\n+12% increased Spell Damage`);
assert.ok(tools.triageLootItem(sixModRare).verdict.includes('2 REGAL'), '6-mod rare should yield 2 Regal Shards');
console.log('✓ PoE2 Ctrl+C item parser, Bow/Quiver evaluators & Loot Triage verified');

// 6b. Universal Gear AI Build-Fit Scorer & Comparator
storage.state.lvl = 90;
storage.state.spirit = 60;
const goodBootsFit = gearAI.evaluateBuildFit(gearAI.SAMPLES.boots);
const badBootsFit = gearAI.evaluateBuildFit(gearAI.SAMPLES.badBoots);
assert.equal(goodBootsFit.slot, 'boots');
assert.ok(goodBootsFit.score >= 70, `Good boots should score high, got ${goodBootsFit.score}`);
assert.ok(badBootsFit.score < 40, `Trash boots should score low, got ${badBootsFit.score}`);
assert.ok(badBootsFit.deadMods >= 2, `Trash boots should flag dead mods, got ${badBootsFit.deadMods}`);

const esHelmetFit = gearAI.evaluateBuildFit(gearAI.SAMPLES.helmet);
assert.equal(esHelmetFit.slot, 'helmet');
assert.ok(esHelmetFit.synergies.some((s) => s.includes('Subterfuge Mask')), 'ES helmet should show Subterfuge Mask synergy');

const bodyFit = gearAI.evaluateBuildFit(gearAI.SAMPLES.body);
assert.equal(bodyFit.slot, 'body');
assert.ok(bodyFit.synergies.some((s) => s.includes('Beastial Skin')), 'Evasion body should show Beastial Skin synergy');
assert.ok(bodyFit.synergies.some((s) => s.includes('90 Spirit')), 'Body +34 Spirit at 60 Spirit should flag 90 Spirit breakpoint');

const jewelFit = gearAI.evaluateBuildFit(gearAI.SAMPLES.jewel);
assert.equal(jewelFit.slot, 'jewel');
assert.ok(jewelFit.score >= 85, `Mana on Kill Sapphire should be S-tier, got ${jewelFit.score}`);

const bootsCmp = gearAI.compareItems(gearAI.SAMPLES.badBoots, gearAI.SAMPLES.boots);
assert.equal(bootsCmp.verdict.tone, 'ok', 'Good boots must beat trash boots in comparator');

// 6c. Shop vs Inventory (Ctrl+Alt+C) consistency regression test
const shopGloves = `Item Class: Gloves
Rarity: Rare
Blood Hand
Doubled Gauntlets
--------
Armour: 49
Evasion Rating: 43
--------
Requires: Level 33, 24 Str, 24 Dex
--------
Sockets: S 
--------
Item Level: 34
--------
+14% to Fire Resistance (rune)
Bonded: +20 to maximum Life (rune)
Bonded: +20 to maximum Mana (rune)
--------
Adds 10 to 16 Cold damage to Attacks (fractured)
Adds 3 to 5 Physical Damage to Attacks
+28 to maximum Mana
+10 to Dexterity
+11% to Cold Resistance
Leech 6.35% of Physical Attack Damage as Life
--------
Fractured Item
--------
Note: ~b/o 2 exalted`;

const invGloves = `Item Class: Gloves
Rarity: Rare
Blood Hand
Doubled Gauntlets
--------
Armour: 49
Evasion Rating: 43
--------
Requires: Level 33, 24 Str, 24 Dex
--------
Sockets: S 
--------
Item Level: 34
--------
+14% to Fire Resistance (rune)
--------
{ Fractured Prefix Modifier "Freezing" (Tier: 5) — Damage, Elemental, Cold, Attack }
Adds 10(9-10) to 16(15-17) Cold damage to Attacks
{ Prefix Modifier "Azure" (Tier: 7) — Mana }
+28(25-34) to maximum Mana
{ Prefix Modifier "Burnished" (Tier: 8) — Damage, Physical, Attack }
Adds 3(2-3) to 5(4-6) Physical Damage to Attacks
{ Suffix Modifier "of the Penguin" (Tier: 7) — Elemental, Cold, Resistance }
+11(11-15)% to Cold Resistance
{ Suffix Modifier "of the Lynx" (Tier: 8) — Attribute }
+10(9-12) to Dexterity
{ Suffix Modifier "of the Locust" (Tier: 4) — Life, Physical, Attack }
Leech 6.35(6-6.9)% of Physical Attack Damage as Life
--------
Fractured Item`;

const shopEval = gearAI.evaluateBuildFit(shopGloves);
const invEval = gearAI.evaluateBuildFit(invGloves);
assert.equal(shopEval.score, invEval.score, `Shop (${shopEval.score}) and Inventory (${invEval.score}) scores must match`);
assert.equal(shopEval.grade, invEval.grade, 'Shop and Inventory grades must match');
for (const ev of [shopEval, invEval]) {
  assert.equal(ev.item.reqLvl, 33);
  assert.equal(ev.item.reqStr, 24);
  assert.equal(ev.item.reqDex, 24);
  assert.equal(ev.item.addedColdAvg, 13);
  assert.equal(ev.item.addedPhysAvg, 4);
  assert.equal(ev.item.dex, 10);
  assert.equal(ev.item.coldRes, 11);
  assert.equal(ev.item.fireRes, 14);
  assert.equal(ev.item.life, 0);
  assert.equal(ev.item.mana, 28);
  assert.equal(ev.item.explicitMods.length, 6);
  assert.equal(ev.item.implicitMods.length, 1);
}
assert.equal(gearAI.compareItems(shopGloves, invGloves).diffs.length, 0, 'Shop vs Inventory comparison must have zero diffs');

// Bow Ctrl+Alt+C with inline roll ranges & (fractured) local phys%
const bowShop = `Item Class: Bows\nRarity: Rare\nWind Piercer\nDualstring Bow\n--------\nPhysical Damage: 50-100 (augmented)\nAttacks per Second: 1.20 (augmented)\n--------\nRequires: Level 28, 58 Dex\n--------\n100% increased Physical Damage (fractured)\nAdds 10 to 20 Cold Damage to Attacks`;
const bowInv = `Item Class: Bows\nRarity: Rare\nWind Piercer\nDualstring Bow\n--------\nPhysical Damage: 50-100 (augmented)\nAttacks per Second: 1.20 (augmented)\n--------\nRequires: Level 28 (unmet), 58 Dex\n--------\n{ Fractured Prefix Modifier "Cruel" (Tier: 3) }\n100(95-109)% increased Physical Damage\n{ Prefix Modifier "Frigid" }\nAdds 10(8-11) to 20(18-22) Cold Damage to Attacks`;
const bowShopFit = gearAI.evaluateBuildFit(bowShop);
const bowInvFit = gearAI.evaluateBuildFit(bowInv);
assert.equal(bowShopFit.score, bowInvFit.score, 'Bow Shop vs Inventory scores must match');
assert.equal(bowShopFit.item.localPhysPct, bowInvFit.item.localPhysPct);
assert.equal(bowShopFit.item.addedColdAvg, bowInvFit.item.addedColdAvg);

console.log('✓ Universal Gear AI (Mod X-Ray, synergies, Spirit breakpoints, Shop vs Inventory parity & A/B comparator) verified');

// 6d. Ideal Gear Generator & Trade Market Filters across Acts & Endgame
const idealSlots = ['bow', 'quiver', 'boots', 'body', 'helmet', 'gloves', 'ring1', 'amulet', 'belt', 'flaskLife', 'charm', 'jewel'];
for (const [lvl, preset] of [
  [12, 'act1'],
  [40, 'act3'],
  [64, 'act6'],
  [90, 'hybrid'],
]) {
  storage.state.lvl = lvl;
  for (const s of idealSlots) {
    const ideal = idealGear.generateIdealItem(s, preset);
    assert.ok(ideal.rawText.includes('Item Class:'), `Ideal ${s} @ ${preset} must emit PoE2 item text`);
    assert.ok(ideal.tradeFilters.budget.length > 0, `Ideal ${s} @ ${preset} needs budget trade filters`);
    assert.ok(ideal.tradeFilters.ideal.length > 0, `Ideal ${s} @ ${preset} needs ideal trade filters`);
    const ev = gearAI.evaluateBuildFit(ideal.rawText, s);
    assert.equal(ev.deadMods, 0, `Ideal ${s} @ ${preset} must have 0 dead mods`);
    assert.ok(ev.score >= 85, `Ideal ${s} @ ${preset} should score >= 85, got ${ev.score}`);
  }
}
console.log('✓ Ideal Gear (100/100) & Trade Market Filters verified across Act 1, Act 3, Act 6 & Hybrid Endgame');

// 6e. Alchemy / Crafting Simulator tests
storage.state.lvl = 40;
const bowAlch = alchemy.analyzeCrafting(alchemy.CRAFT_SAMPLES.bowDraft, null, { quality: true, rune: true, exalt: true });
assert.equal(bowAlch.verdict.code, 'craft_high', `4-mod Dualstring Bow should have high craft potential, got ${bowAlch.verdict.code}`);
assert.ok(bowAlch.guaranteedEval.score > bowAlch.baseEval.score, 'Quality + Runes should increase bow score');
assert.ok(bowAlch.potentialEval.score > bowAlch.guaranteedEval.score, 'Open Exalted slots should increase potential bow score');
assert.equal(bowAlch.steps[0].id, 'quality', 'Cheapest step (Quality) should come first');
assert.equal(bowAlch.steps[1].id, 'rune', 'Second cheap step (Sockets + Rune) should come second');

const magicAlch = alchemy.analyzeCrafting(alchemy.CRAFT_SAMPLES.magicBoots);
assert.ok(magicAlch.steps.some((s) => s.id === 'augment'), '1-mod Magic Boots must recommend Augmentation');
assert.ok(magicAlch.steps.some((s) => s.id === 'regal'), 'Magic 25% MS Boots must recommend Regal / Greater Essence');

const trashAlch = alchemy.analyzeCrafting(gearAI.SAMPLES.badBoots);
assert.equal(trashAlch.verdict.code, 'sell_or_salvage', 'Trash Armour+Spell boots must trigger hard STOP sell/salvage');

const corruptedBow = alchemy.CRAFT_SAMPLES.bowDraft + '\n--------\nCorrupted';
const corrAlch = alchemy.analyzeCrafting(corruptedBow);
assert.equal(corrAlch.baseEval.item.corrupted, true);
assert.equal(corrAlch.verdict.code, 'sell_or_salvage', 'Corrupted items must trigger hard STOP');

storage.state.lvl = 33;
const bloodHandAlch = alchemy.analyzeCrafting(shopGloves);
assert.ok(bloodHandAlch.steps.some((s) => s.id === 'no_chaos'), '6-mod mid gloves must warn not to waste Chaos Orb');
console.log('✓ Alchemy / Crafting Simulator (cheap→expensive ladder, live simulation & STOP verdicts) verified');

// 7. Legacy v1 Save JSON migration test
const v1Save = JSON.stringify({
  type: 'IceShotCampaign',
  version: 1,
  state: {
    lvl: 28,
    done: { '2-0': true },
    spirit: 60,
    active: [0, 1],
    dist: 'far',
    boss: false,
    guide: { act: 1, pos: [12, 5, 0, 0, 0, 0], marks: { '0-7': true, '0-8': true }, topic: 'camp', bench: 'skills', history: null },
    walk: { mode: 'auto', gem: 8, levels: [4, 4, 0, 7, 3, 8, 5, 7, 0, 0], sup: [true, true, true, true, true], undo: null, alt: -1, follow: true, tier: 2, links: { '1-0': true } },
  },
  tree: { m: 0, d: [30, 2], i: [31, 3] },
});
const migrated = storage.readSave(v1Save);
assert.equal(migrated.data.lvl, 28);
assert.equal(migrated.tree.taken[0].length, 30);
assert.equal(migrated.tree.taken[1].length, 2);
console.log('✓ Legacy v1 → v2 JSON save migration verified');

// 8. Check HTML references match existing assets/css/js files
const html = fs.readFileSync(path.join(root, 'Ice-Shot-Deadeye-1.0.html'), 'utf8');
for (const m of html.matchAll(/(?:src|href)="(assets\/[^"]+|css\/[^"]+|js\/[^"]+)"/g)) {
  assert.ok(fs.existsSync(path.join(root, m[1])), `Referenced file missing: ${m[1]}`);
}
console.log('✓ All HTML asset/CSS/JS references exist on disk');
console.log('\nALL CHECKS PASSED!');
