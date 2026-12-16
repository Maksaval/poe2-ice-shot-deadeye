window.PoE2 = window.PoE2 || {};

const BUILD = {
  id: 'ice-shot-deadeye-1.0',
  title: 'Ice Shot',
  className: 'Ranger',
  ascendancy: 'Deadeye',
  version: '2.0',
  gameVersion: 'PoE 2 · 1.0',
  baseStats: { str: 7, dex: 15, int: 7 },

  topics: {
    camp: 'Campaign',
    endgame: 'Endgame & Atlas',
    skills: 'Skill Gems',
    supports: 'Support Gems',
    spiritPage: 'Spirit Gems',
    atlas: 'Passives',
    weapon: 'Bow & Quiver',
    armour: 'Armour & Jewellery',
    flasks: 'Flasks & Charms',
    craft: 'Крафт и Руны',
    loot: 'Loot',
    tools: 'Оценщик вещей',
    combat: 'Combat',
  },

  navGroups: {
    camp: 'Маршрут',
    skills: 'Развитие',
    weapon: 'Экипировка',
    tools: 'Инструменты и Бой',
  },

  // String-ID skill definitions (order matches legacy save array 0..9 for seamless v1 migration)
  skills: [
    {
      id: 'la',
      name: 'Lightning Arrow',
      minGem: 1,
      attr: 'dex',
      why: 'Стреляй по группам. В начале проверь стартовый камень у Ranger.',
    },
    {
      id: 'rod',
      name: 'Lightning Rod',
      minGem: 1,
      attr: 'dex',
      why: 'Поставь на отдельную кнопку. На боссе используй 3–4 раза подряд и стреляй Lightning Arrow.',
    },
    {
      id: 'frost_bomb',
      name: 'Frost Bomb',
      minGem: 1,
      attr: 'int',
      optional: true,
      why: 'Необязательно. Ищи в Elemental. Применяй перед Lightning Rod ради Elemental Exposure.',
    },
    {
      id: 'snipe',
      name: 'Snipe',
      minGem: 3,
      attr: 'dex',
      why: 'Для боссов. После Freeze нажми Barrage, затем удерживай Snipe и отпусти в момент идеального выстрела. Если Barrage ещё нет, стреляй сразу.',
    },
    {
      id: 'salvo',
      name: 'Freezing Salvo',
      minGem: 3,
      attr: 'dex',
      optional: true,
      why: 'Необязательно. Используй для быстрого накопления Freeze.',
    },
    {
      id: 'ice_shot',
      name: 'Ice Shot',
      minGem: 5,
      attr: 'dex',
      why: 'Основная атака. Замени Lightning Arrow, перенеси Elemental Armament I и добавь Ice Bite I. Оставь Lightning Arrow в Inventory.',
    },
    {
      id: 'barrage',
      name: 'Barrage',
      minGem: 5,
      attr: 'dex',
      why: 'Нажимай непосредственно перед Snipe. Между ними не используй другую атаку. Работает и без Support Gems.',
    },
    {
      id: 'mark',
      name: 'Freezing Mark',
      minGem: 7,
      attr: 'dexInt',
      why: 'Наложи на босса до первого Ice Shot. Когда метка сработает, используй окно Freeze. Если не хватает Intelligence, оставь Mark для следующего камня.',
    },
    {
      id: 'ice_tipped',
      name: 'Ice-Tipped Arrows',
      minGem: 9,
      attr: 'dex',
      why: 'Поставь на отдельную кнопку. Активируй перед серией Ice Shot по Rare Monster или боссу.',
    },
    {
      id: 'tornado',
      name: 'Tornado Shot',
      minGem: 11,
      attr: 'dex',
      why: 'Создай торнадо перед боссом и стреляй через него. При перемещении цели поставь новое. На обычных группах продолжай использовать Ice Shot.',
    },
  ],

  gemReqLevel: [0, 1, 3, 6, 10, 14, 18, 22, 26, 31, 36, 41, 46, 52, 58, 64, 66, 72, 78, 84, 90],
  gemReqStat: [0, 4, 9, 14, 21, 28, 35, 41, 48, 57, 65, 74, 82, 92, 103, 113, 116, 126, 137, 147, 157],
  gemReqHybrid: [0, 0, 0, 0, 0, 0, 0, 24, 28, 32, 37, 41, 46, 51, 57, 62, 64, 70, 75, 80, 86],

  earlyGemChoices: [
    ['la', 'rod', 'frost_bomb'],
    ['la', 'rod'],
    ['la', 'rod', 'snipe', 'salvo'],
    ['la', 'rod', 'snipe', 'salvo'],
    ['ice_shot', 'barrage', 'snipe'],
  ],

  routeTips: [
    '',
    'Стартовый Lightning Arrow → Lightning Rod → по желанию Frost Bomb.',
    'Lightning Arrow → Lightning Rod. Если Rod отсутствует, начни с него.',
    'Lightning Arrow → Lightning Rod → Snipe → по желанию Freezing Salvo.',
    'Подними Lightning Arrow и Lightning Rod. Подготовь Snipe для перехода.',
    'Первый — Ice Shot. Второй — Barrage. Для Snipe используй оставшийся Level 3–4 или следующий свободный камень.',
    'Ice Shot → Snipe. Сохрани свободный камень для пропущенного Barrage. Подготовь 24 Intelligence к Level 7.',
    'Открой Freezing Mark, если есть 24 Dex и 24 Int. Затем Ice Shot → Snipe. При нехватке Int используй кнопку пропуска.',
    'Ice Shot → Snipe. Combat Frenzy открывается отдельным Uncut Spirit Gem Level 8. Сохрани его до 60 Spirit.',
    'Открой Ice-Tipped Arrows. Затем улучши Ice Shot и Snipe. Включай усиление перед атакой по сильной цели.',
    'Ice Shot → Snipe. Сравни Mana Cost с доступной Mana. Не спеши повышать Freezing Mark, если не хватает Int.',
    'Открой Tornado Shot. Затем Ice Shot → Snipe. Поставь торнадо на пути стрелы между собой и целью.',
    'Ice Shot → Snipe → при запасе Mana улучши Ice-Tipped Arrows. Важнее стабильно стрелять по боссу, чем поднять все камни.',
    'Ice Shot → Snipe. Убедись, что после повышения уровня амулет можно будет заменить без потери Dexterity.',
    'Ice Shot → Snipe. На боссах отдельный запас Mana нужен ещё для Freezing Mark и Barrage.',
    'Ice Shot → Snipe. Перед The Beast проверь расход полной серии. Безопасно оставить вспомогательные навыки на прежнем уровне.',
  ],

  // Explicit syncLinkKey maps early supports to Ice Shot Tier-1 links cleanly (no magic index arrays)
  earlySupports: [
    {
      name: 'Innervate',
      skill: 'Lightning Arrow',
      attr: 'int',
      syncKey: null,
      note: 'В Skills (G) найди Lightning Arrow. Вставь Innervate в первое маленькое гнездо справа. При Shock или Electrocute получишь дополнительный Lightning Damage.',
    },
    {
      name: 'Elemental Armament I',
      skill: 'Lightning Arrow',
      attr: 'str',
      syncKey: '1-1',
      note: 'Вставь во второе гнездо рядом с Innervate. Перед боссом можно перенести в Lightning Rod.',
    },
    {
      name: 'Concentrated Area',
      skill: 'Lightning Rod',
      attr: 'int',
      syncKey: '1-2',
      note: 'Вставь в первое гнездо Lightning Rod. Ставь Lightning Rod близко к боссу.',
    },
    {
      name: 'Elemental Armament I',
      skill: 'Lightning Rod',
      attr: 'str',
      syncKey: '1-3',
      note: 'Вставь вторую копию рядом с Concentrated Area. Если Strength не хватает (нужно 10 Str на 2 красные поддержки), пользуйся одной копией и переходи к №5.',
    },
    {
      name: 'Ice Bite I',
      skill: 'Ice Shot',
      attr: 'dex',
      syncKey: '1-0',
      note: 'Подготовь для перехода. Пока у тебя только Lightning Arrow, оставь камень в Inventory.',
    },
  ],

  supportTiers: [
    [],
    [
      { name: 'Ice Bite I', skill: 'Ice Shot', attr: 'dex', note: 'Вместо Innervate. Основа для зачистки.' },
      { name: 'Elemental Armament I', skill: 'Ice Shot', attr: 'str', note: 'Перенеси с Lightning Arrow. Если уже есть II, оставь II.' },
      { name: 'Concentrated Area', skill: 'Snipe', attr: 'int', note: 'Перенеси с Lightning Rod.' },
      {
        name: 'Elemental Armament I',
        skill: 'Snipe',
        attr: 'str',
        note: 'Вторая копия с Lightning Rod. При нехватке Strength переставляй одну копию с Ice Shot на боссе.',
      },
      { name: 'Magnified Area I', skill: 'Herald of Ice', attr: 'int', note: 'Увеличивает область взрывов.' },
      { name: 'Rapid Attacks I', skill: 'Ice Shot', attr: 'dex', note: 'Только при третьем гнезде.' },
      {
        name: 'Window of Opportunity I',
        skill: 'Snipe',
        attr: 'dex',
        note: 'Третье гнездо. Бери, когда стабильно попадаешь в идеальный момент.',
      },
      { name: 'Prolonged Duration I', skill: 'Freezing Mark', attr: 'int', note: 'Если метка уже открыта.' },
      { name: 'Charge Profusion I', skill: 'Combat Frenzy', attr: 'dex', note: 'Когда хватает Spirit на Combat Frenzy.' },
    ],
    [
      {
        name: 'Elemental Armament II',
        skill: 'Ice Shot',
        attr: 'str',
        note: 'Замени I в том же гнезде. Освободившийся I можно перенести в Snipe.',
      },
      { name: 'Elemental Armament II', skill: 'Snipe', attr: 'str', note: 'Для второго навыка нужна отдельная копия.' },
      { name: 'Freeze', skill: 'Ice Shot', attr: 'int', note: 'Для босса вместо Fork или Rapid Attacks, если Freeze набирается медленно.' },
      { name: 'Elemental Armament II', skill: 'Herald of Ice', attr: 'str', note: 'Только после двух основных атак.' },
    ],
    [
      { name: 'Ice Bite II', skill: 'Ice Shot', attr: 'dex', note: 'Вместо Ice Bite I.' },
      { name: 'Fork', skill: 'Ice Shot', attr: 'dex', note: 'Для групп при наличии четвёртого гнезда. На боссе поменяй на Freeze.' },
      { name: 'Elemental Focus', skill: 'Snipe', attr: 'int', note: 'Только для выстрела по уже Frozen цели. Не ставь в Ice Shot.' },
      { name: 'Eternal Mark', skill: 'Freezing Mark', attr: 'dex', note: 'После открытия метки.' },
      { name: 'Cooldown Recovery I', skill: 'Barrage', attr: 'int', note: 'Когда часто ждёшь восстановления.' },
    ],
    [
      { name: 'Rapid Attacks II', skill: 'Ice Shot', attr: 'dex', note: 'Замени Rapid Attacks I. Проверь Mana.' },
      { name: 'Mark of Siphoning II', skill: 'Freezing Mark', attr: 'int', note: 'При проблемах с Mana на боссах.' },
    ],
    [
      {
        name: 'Charged Mark',
        skill: 'Freezing Mark',
        attr: 'dex',
        note: 'Приоритет для боссов. Если места мало, освободи гнездо Prolonged Duration I.',
      },
      {
        name: 'Charge Profusion II',
        skill: 'Combat Frenzy',
        attr: 'dex',
        note: 'Вместо Charge Profusion I. Дальше можно сохранить камень до Maps.',
      },
    ],
  ],

  spiritSkills: [
    { name: 'Herald of Ice', cost: 30, reqLvl: 10, reqDex: 13, reqInt: 13, gemLvl: 4, note: 'Взрывы замороженных врагов, основа зачистки.' },
    { name: 'Combat Frenzy', cost: 30, reqLvl: 26, reqDex: 48, reqInt: 0, gemLvl: 8, note: 'Генерирует Frenzy Charges при Freeze (для Barrage).' },
    { name: 'Wind Dancer', cost: 30, reqLvl: 10, reqDex: 21, reqInt: 0, gemLvl: 4, note: 'Сильный защитный слой Evasion (Gale Force).' },
    { name: 'Ghost Dance', cost: 30, reqLvl: 10, reqDex: 13, reqInt: 13, gemLvl: 4, note: 'Для Hybrid EV+ES. Доведи Quality до 20%.' },
    { name: 'Mirage Archer', cost: 60, reqLvl: 31, reqDex: 57, reqInt: 0, gemLvl: 9, note: 'Дополнительный урон в эндгейме (отдельно от Mirage Deadeye).' },
  ],

  bowBases: [
    { lvl: 5, name: 'Shortbow', dex: 12, aps: 1.25, note: 'Первая быстрая база с Act 1.' },
    { lvl: 11, name: 'Warden Bow', dex: 24, aps: 1.15, note: 'Хороший базовый физ. урон на конец Act 1.' },
    { lvl: 16, name: 'Recurve Bow', dex: 34, aps: 1.1, note: 'Отличный апгрейд под переход на Ice Shot.' },
    { lvl: 22, name: 'Composite Bow', dex: 46, aps: 1.2, note: 'Сбалансированный урон и скорость в Act 2.' },
    { lvl: 28, name: 'Dualstring Bow', dex: 58, aps: 1.1, note: 'Встроенная дополнительная стрела — сильнейший скачок для зачистки!' },
    { lvl: 77, name: 'Warmonger Bow', dex: 160, aps: 1.2, note: 'Эндгейм-база с высокой скоростью атаки.' },
    { lvl: 78, name: 'Obliterator Bow', dex: 163, aps: 1.15, note: 'Топовый базовый урон для огромного Snipe.' },
  ],

  stages: [
    [
      1,
      'Lightning Arrow',
      'Начни с Lightning Arrow и Lightning Rod. Ищи Bow с высоким уроном и вещи с Added Damage to Attacks.',
      '3–4 × Lightning Rod рядом с целью → Lightning Arrow в босса. Переставляй Lightning Rod, если цель ушла.',
      'От портрета Ranger иди через Projectile Damage и Attack Speed к Honed Instincts. Пропусти узлы только для Lightning Damage и Critical Hits.',
      [
        'Возьми Lightning Arrow и Lightning Rod. В Act 1 убей The Devourer и Areagne, чтобы получить Support Gems. Если хватает Intelligence, добавь Frost Bomb.',
        'Поставь Innervate и Elemental Armament I в Lightning Arrow, а Concentrated Area — в Lightning Rod. Второй Elemental Armament I отдай Lightning Rod. Если он один, переноси его перед боссом.',
        'С уровня 5 проверяй Shortbow, с 11 — Warden Bow. Ищи Quiver с уроном, Boots с Movement Speed, Gloves и Rings с Added Damage to Attacks.',
        'С уровня 6 подготовь Snipe и Freezing Salvo. В Act 1 убей The King in the Mists в Freythorn и используй Gembloom Skull для +30 Spirit.',
        'Если Uncut Spirit Gem один, сохрани его для Herald of Ice. Перед сменой навыков проверь 28 Dexterity для Ice Shot и 13 Intelligence для первого Herald of Ice.',
      ],
    ],
    [
      14,
      'Ice Shot + Snipe',
      'Используй первый Uncut Skill Gem уровня 5 для Ice Shot. Доступ открывается на уровне персонажа 14, но сам камень нужно найти.',
      'Freezing Salvo → Ice Shot до Freeze → Barrage → Snipe. Отпусти кнопку в идеальный момент.',
      'Бери бонусы к Bow Damage, Projectile Damage и Attack Speed. Если часто промахиваешься, проверь Accuracy Rating. Spell Damage здесь не нужен.',
      [
        'Поставь Ice Bite I и Elemental Armament I в Ice Shot. Для Herald of Ice выдели 30 Spirit.',
        'Перенеси Concentrated Area и Elemental Armament I из Lightning Rod в Snipe. Следующим Uncut Skill Gem уровня 5 открой Barrage. Сохрани старую связку до первого уверенного убийства босса.',
        'С уровня 16 сравни Recurve Bow с текущим Bow по урону Ice Shot и Snipe. Blacksmith’s Whetstone трать на экземпляр с хорошим Physical Damage.',
        'Первый Lesser Jeweller’s Orb отдай Snipe, второй — Ice Shot. Отложи Window of Opportunity I, пока не научишься вовремя отпускать Snipe.',
        'Подготовь 24 Intelligence и сохрани Uncut Skill Gem уровня 7 для Freezing Mark.',
      ],
    ],
    [
      22,
      'Freezing Mark + Combat Frenzy',
      'Freezing Mark ускоряет накопление Freeze и при срабатывании даёт дополнительный Cold Damage.',
      'Freezing Mark → Freezing Salvo или Ice Shot до Freeze → Barrage → Snipe прямо в цель.',
      'После первого Trial выбери Deadeye и возьми Projectile Proximity Specialisation → Far Shot. За вторую пару Ascendancy Points открой Endless Munitions.',
      [
        'С уровня 22 открой Freezing Mark. Не переноси метку на случайную цель, пока нужен бонус от неё на боссе.',
        'На уровнях 22 и 28 проверь Composite Bow и Dualstring Bow. Сравни Physical Damage и Attack Speed.',
        'С уровня 26 при наличии ещё 30 Spirit добавь Combat Frenzy. Если всего 30 Spirit, оставь Herald of Ice. В Act 3 забери +30 Spirit у Ignagduk, the Bog Witch в The Azak Bog.',
        'Подготовь Elemental Armament II, Rapid Attacks II и Eternal Mark по мере получения нужных Support Gems.',
      ],
    ],
    [
      31,
      'Ice-Tipped Arrows',
      'Ice-Tipped Arrows усиливает четыре следующие подходящие атаки. Включай перед боем с сильным противником.',
      'Ice-Tipped Arrows → Freezing Mark → Ice Shot до Freeze → Barrage → Snipe.',
      'Распределяй Passive Skill Points как общие для обоих Weapon Sets. В этой схеме все навыки используют один Bow.',
      [
        'Открой Ice-Tipped Arrows с помощью Uncut Skill Gem уровня 9. Если босс быстро получает Freeze, убери Freezing Salvo с панели.',
        'В Ice Shot поставь Elemental Armament II, Rapid Attacks II и Ice Bite I или II. В Freezing Mark добавь Eternal Mark, когда он станет доступен.',
        'Сохрани Body Armour с высокими Evasion Rating, Maximum Life и Resistances. Проверь Boots с более высоким Movement Speed и обнови Life Flask и Mana Flask.',
        'Потренируйся вовремя отпускать Snipe. Window of Opportunity сужает допустимый интервал. Если часто ошибаешься, временно убери эту поддержку.',
      ],
    ],
    [
      41,
      'Tornado Shot · Campaign',
      'Tornado Shot помогает против плотных групп и неподвижных боссов. После смены фазы дождись возвращения цели.',
      'Tornado Shot на цель → Ice-Tipped Arrows → Freezing Mark → Ice Shot до Freeze → Barrage → Snipe.',
      'Beastial Skin усиливает Evasion Rating от Body Armour. С Projectile Speed на Quiver полезен Feathered Fletching. Третья пара Ascendancy Points — ветка Gathering Winds.',
      [
        'С уровня 41 открой Tornado Shot с помощью Uncut Skill Gem уровня 11. Стреляй через торнадо. Для обычных групп достаточно Ice Shot.',
        'Первый Greater Jeweller’s Orb используй для Snipe, второй — для Ice Shot под Fork. Первый Uncut Support Gem уровня 5 отдай Charged Mark.',
        'При 90 Spirit добавь Wind Dancer. Проверь доступный Spirit после включения всех трёх навыков.',
        'К выходу на Maps стремись к 75% каждого Elemental Resistance с учётом штрафов. После Campaign переходи к следующему этапу, даже если уровень отличается.',
      ],
    ],
    [
      65,
      'Early Maps',
      'Сначала закрой Resistances и расход Mana. Для старта хватит редких вещей с Maximum Life и Evasion Rating.',
      'Для групп используй Ice Shot, против Rare Monsters добавляй Freezing Mark. На боссах применяй полную комбинацию с Snipe.',
      'При частых смертях усиливай Evasion Rating и Deflection Rating. Четвёртая пара Ascendancy Points — ветка Mirage Deadeye. Вставь в неё отдельный Ice Shot.',
      [
        'Проверь Fire, Cold и Lightning Resistance — по 75%. Начальный ориентир для Chaos Resistance — 30–50%. При замене вещей следи за Maximum Life и Movement Speed.',
        'Найди Sapphire с восстановлением Mana on Kill. Для одиночной цели используй Mark of Siphoning II и Eternal Mark. Проверь расход Mana без обычных врагов.',
        'Ищи Quiver с 3–4 полезными свойствами. Сравни урон с текущим Bow, не меняя остальных вещей.',
        'Порядок улучшения Quality — Freezing Mark, Herald of Ice, Snipe, Ice Shot. Perfect Jeweller’s Orb сначала трать на Snipe, затем на Ice Shot и Herald of Ice.',
      ],
    ],
    [
      78,
      'Endgame · Maps & Bosses',
      'Усиливай базовый урон и защиту. Вкладываться в Critical Hit Chance и Critical Damage Bonus пока необязательно.',
      'Против одиночной цели замени Fork на Freeze. Используй Barrage прямо перед Snipe, когда цель уже получила Freeze.',
      'Obliterator Bow требует 163 Dexterity. Если все требования закрыты с запасом, дополнительные Attribute можно направить в Strength ради Life.',
      [
        'Сравни редкие Obliterator Bow и Warmonger Bow со своим. Учитывай Attack Speed, урон одного попадания и Mana Cost. Не покупай слабый экземпляр ради названия базы.',
        'Доведи Ice Shot и Snipe до пяти Support Gems. При наличии Spirit добавь Mirage Archer. Это отдельное умение, которое можно использовать вместе с Mirage Deadeye.',
        'Подготовь Helmet с высоким Energy Shield, Body Armour с высоким Evasion Rating и Boots с Evasion Rating и Energy Shield. Проверь Dexterity, Intelligence и Resistances на новом комплекте.',
        'Пройди несколько похожих Maps. Сравни время, смерти и число циклов Freeze на боссе. Оцени покупку по тому, какой показатель она улучшит.',
      ],
    ],
    [
      90,
      'Hybrid · Evasion + Energy Shield',
      'Переходи на Evasion и Energy Shield единым комплектом. Уровень 90 — ориентир, важнее готовность вещей.',
      'Оставь Snipe для сложных боссов. Его можно убрать из обычного фарма, когда босс карты стабильно умирает до второго Freeze.',
      'Возьми Subterfuge Mask под Helmet с высоким Energy Shield. Сохрани Beastial Skin. Добавь узлы Evasion and Energy Shield. Переход на Critical Hits оценивай по всему комплекту.',
      [
        'Надень Helmet на Energy Shield, Body Armour на Evasion и включи Ghost Dance. Доведи Quality у Ghost Dance до 20%. Проверь восстановление Energy Shield.',
        'Если не хватает Spirit или мест, отключи Mirage Archer либо Combat Frenzy. Сохрани Herald of Ice и Ghost Dance. Верни прежние вещи, если персонаж стал чаще погибать.',
        'Для дальнейшего роста сравни Bow, Quiver, уровни Projectile Skills на Amulet и Jewels. Проверь Heart of the Well и Against the Darkness с подходящими свойствами Gain as Extra.',
        'Headhunter рассматривай для плотных Maps. Для одиночного босса сохрани Belt с Maximum Life и Resistances. Сравни время на похожих картах до смены пояса и после неё.',
      ],
    ],
  ],

  stageToTab: [
    ['skills', 'supports', 'weapon', 'skills', 'spiritPage'],
    ['supports', 'supports', 'weapon', 'supports', 'skills'],
    ['skills', 'weapon', 'spiritPage', 'supports'],
    ['skills', 'supports', 'armour', 'combat'],
    ['skills', 'supports', 'spiritPage', 'armour'],
    ['armour', 'combat', 'weapon', 'supports'],
    ['weapon', 'supports', 'armour', 'combat'],
    ['armour', 'spiritPage', 'weapon', 'armour'],
  ],

  acts: [
    [
      [
        'The Riverbank',
        'Подними Bow и Lightning Arrow, открой Skills (G) и назначь атаку. Победи The Bloated Miller. В Clearfell Encampment проверь награды и торговца.',
        'Lightning Arrow',
      ],
      [
        'Clearfell',
        'От Waypoint осмотри лагерь и Abandoned Stash. Первым свободным Uncut Skill Gem открой Lightning Rod. Убей Beira of the Rotten Pack и используй выпавший предмет.',
        '+10% Cold Resistance',
      ],
      [
        'Mud Burrow',
        'Зайди из Clearfell. Победи The Devourer, ставя 3–4 Lightning Rod у босса и стреляя Lightning Arrow. Забери награду, выбери Innervate для Lightning Arrow.',
        'Support Gem',
      ],
      [
        'The Grelwood',
        'Поговори с Una. Найди Areagne’s Hut и возьми второй Support Gem для Elemental Armament I. Открой пути к The Grim Tangle и The Red Vale.',
        'Support Gem',
      ],
      [
        'The Red Vale',
        'Активируй три Obelisks of Rust. Победи The Rust King, вернись к Renly, забери Runed Spikes. В The Grelwood используй их на Runic Seals.',
        'Runed Spikes',
      ],
      [
        'The Grim Tangle',
        'Вызови Una у прохода. Пройди через корни, победи Ervig и выйди к Cemetery of the Eternals.',
        'Путь к кладбищу',
      ],
      [
        'Cemetery of the Eternals',
        'В Mausoleum of the Praetor и Tomb of the Consort победи Draven и Asinia. Соедини две части ключа, пройди мемориал и победи Lachlann. Вернись в город к Una и The Hooded One.',
        'Memorial Key',
      ],
      [
        'Hunting Grounds',
        'Найди арену The Crowbell. Следуй за ним при смене площадки. После победы используй Book of Specialisation. Найди проход в Freythorn.',
        '+2 Passive Points',
      ],
      [
        'Freythorn',
        'Заверши три ритуала, затем центральный. Убей The King in the Mists, используй Gembloom Skull. При 13 Dex и 13 Int из Uncut Spirit Gem 4 возьми Herald of Ice. До перехода можно сохранить камень.',
        '+30 Spirit',
      ],
      [
        'Ogham Farmlands',
        'Открой Lute Box, отнеси Una’s Lute в Clearfell Encampment. Используй книгу. Вернись к Waypoint в Farmlands и иди в деревню.',
        '+2 Passive Points',
      ],
      [
        'Ogham Village',
        'Найди Smithing Tools и верни Renly. Осмотри Blacksmith’s Chest. Убей The Executioner и освободи Leitis, затем иди в поместье.',
        'Salvage Bench',
      ],
      [
        'Ogham Manor · Candlemass',
        'На пути вниз найди Candlemass, the Living Rite. Используй награду. Перед финалом проверь Cold Resistance и Life Flask. При наличии Gem 5 и 28 Dex подготовь Ice Shot.',
        '+20 Maximum Life',
      ],
      [
        'Ogham Manor · Count Geonor',
        'В тумане двигайся по дуге и уклоняйся от рывков. Во второй фазе перекатывайся через замах. Когда босс остановится, проведи серию. После победы вернись в город и поговори с The Hooded One.',
        'Финал Act 1',
      ],
    ],
    [
      [
        'Vastiri Outskirts',
        'Победи Rathbreaker, поговори с Zarka. Поднимись на The Ardura Caravan. Для перемещения между областями пользуйся Desert Map на караване.',
        'Desert Map',
      ],
      [
        'Mawdun Quarry → Mawdun Mine',
        'Открой Faridun War Cache, найди шахту. Победи Rudja и освободи Risu. Вернись на караван и поговори с Asala.',
        'Risu',
      ],
      [
        'Traitor’s Passage',
        'Активируй печати на двери и победи Balbala, the Traitor. Подбери Balbala’s Barya. Продолжай к The Halani Gates.',
        'Balbala’s Barya',
      ],
      [
        'The Halani Gates',
        'Дойди с Asala до первой встречи с Jamanra. После отступления вернись на караван. Через Desert Map открой Trial of the Sekhemas.',
        'Доступ к Trial',
      ],
      [
        'Trial of the Sekhemas',
        'Вставь Balbala’s Barya. Избегай попаданий ради Honour, выбирай комнаты без опасных Afflictions. После Rattlecage подойди к Altar of Ascendancy. Выбери Deadeye → Projectile Speed → Projectile Proximity Specialisation → Far Shot. При необходимости вернись позже.',
        '+2 Ascendancy Points',
      ],
      [
        'Mastodon Badlands → The Bone Pits',
        'Подбери Sun Clan Relic в Badlands. В The Bone Pits победи Iktab и Ekbab, забери Mastodon Tusks. Поговори с NPC у Well of Souls, если доступно.',
        'Mastodon Tusks',
      ],
      [
        'Keth',
        'Подбери Kabala Clan Relic. В боковой арене победи Kabala, Constrictor Queen, используй книгу. Продолжай к The Lost City.',
        '+2 Passive Points',
      ],
      [
        'The Lost City → Buried Shrines',
        'Пройди через Golden Tomb и подготовь подношение. В The Heart of Keth победи Azarian и активируй Goddess Essence of Water. Вернись на караван.',
        'Элемент для Horn',
      ],
      [
        'Valley of the Titans',
        'Вставь две Relics в Medallion у Waypoint. Выбери бонус для Charms. Открой три Ancient Seals в долине, чтобы попасть в The Titan Grotto.',
        'Medallion',
      ],
      [
        'The Titan Grotto',
        'Убей Zalmarath и забери The Flame Ruby. Сдай части Horn на караване. В Traitor’s Passage примени Horn of the Vastiri у песчаной бури и двигайся к Deshar.',
        'Horn of the Vastiri',
      ],
      [
        'Deshar',
        'Обыщи тело Lailuma. Передай Final Letter персонажу Shambrin на караване и используй книгу. При желании победи Hunin и Mugin. Через Path of Mourning иди к шпилям.',
        '+2 Passive Points',
      ],
      [
        'The Spires of Deshar',
        'Обязательно активируй святилище Sisters of Garukhan. Победи Tor Gul. Вернись к Asala и отправляйся к The Dreadnought.',
        '+10% Lightning Resistance',
      ],
      [
        'The Dreadnought · Jamanra',
        'Перейди по мостикам к Dreadnought Vanguard. Во время песчаной бури спрячься за барьером Asala. После смены арены обходи движущиеся разряды. После победы над Jamanra, the Abomination поговори с караваном.',
        'Финал Act 2',
      ],
    ],
    [
      [
        'Sandswept Marsh',
        'Проверь корзину в Orok Campsite. Используй первый Lesser Jeweller’s Orb на Snipe, следующий на Ice Shot. Доберись до Ziggurat Encampment, поговори с Alva и Oswald.',
        'Lesser Jeweller’s Orb',
      ],
      [
        'Jungle Ruins',
        'Убей Mighty Silverfist и используй книгу. Активируй Vaal Beacon у руин. Отметь Waypoint рядом с алтарём для возвращения.',
        '+2 Passive Points',
      ],
      [
        'The Venom Crypts',
        'Активируй Vaal Beacon. Отнеси Orok Poison к Servi. Мой выбор для частых выстрелов — Mana Regeneration Rate. При хорошей Mana можно предпочесть Elemental Ailment Threshold. Выбирай внимательно.',
        'Постоянный бонус',
      ],
      [
        'Infested Barrens',
        'Найди Alva, Waypoint и Vaal Beacon. Запомни ответвления к Chimeral Wetlands, The Matlan Waterways и The Azak Bog. Сначала иди к Chimera.',
        'Vaal Beacon',
      ],
      [
        'Chimeral Wetlands',
        'Активируй Beacon. Убей Xyclucian, the Chimera, возьми Chimeral Inscribed Ultimatum. Открой Waypoint у Temple of Chaos.',
        'Ключ к Trial',
      ],
      [
        'Trial of Chaos',
        'Используй сюжетный Ultimatum. Выбирай модификаторы, которые не мешают двигаться и стрелять. После победы возьми в Deadeye вторую пару по той же ветке — Projectile Speed → Endless Munitions.',
        '+2 Ascendancy Points',
      ],
      [
        'Jiquani’s Machinarium',
        'Вставляй Soul Cores в механизмы. В боковом зале победи Blackjaw, the Remnant и используй Flame Core. Иди в Jiquani’s Sanctum.',
        '+10% Fire Resistance',
      ],
      [
        'Jiquani’s Sanctum',
        'Активируй Beacon. Убей Zicoatl, забери Large Soul Core. Вернись к Stone Altar у Waypoint в Jungle Ruins и установи Core.',
        'Large Soul Core',
      ],
      [
        'The Matlan Waterways',
        'Из Infested Barrens иди к каналу. Нажми все напольные плиты и Canal Lever. Активируй Beacon. Проверь шесть мест с Beacon в списке этого акта, если Vaal Ruins закрыты.',
        'Открытие Vaal Ruins',
      ],
      [
        'The Azak Bog',
        'Убей Ignagduk, the Bog Witch. Используй Gemrot Skull. Отнеси копьё Servi. Теперь без бонусов экипировки доступно 60 Spirit. При наличии Uncut Spirit Gem 8 включи Combat Frenzy вместе с Herald of Ice.',
        '+30 Spirit',
      ],
      [
        'The Molten Vault',
        'Боковой путь. Победи Mektul до того, как лава отрежет площадку. Отнеси Hammer of Kamasa к Oswald. Если тяжело, вернись после обновления Bow.',
        'Reforging Bench',
      ],
      [
        'Apex of Filth → Temple of Kopec',
        'Забери идола у Queen of Filth. С его помощью открой храм. Поднимись к Ketzuli и победи его. Через портал у Ziggurat отправляйся в прошлое.',
        'Путь в Utzaal',
      ],
      [
        'Utzaal → Aggorat',
        'Победи Viper Napuatzi. Подбери Sacrificial Heart с противников в Utzaal или Aggorat. Найди Sacrificial Altar в Aggorat и используй там сердце и кинжал.',
        '+2 Passive Points',
      ],
      [
        'The Black Chambers · Doryani',
        'Доберись до Doryani, Royal Thaumaturge. Уходи в сторону от лучей, кнопку Snipe держи только в безопасное окно. После перехода во вторую фазу заново наложи Freezing Mark. Поговори с Doryani и следуй к Kingsmarch.',
        'Финал Act 3',
      ],
    ],
    [
      [
        'Kingsmarch',
        'Поговори с Farrow о Runeseeker и с Makoru о плавании. Острова можно посещать в разном порядке. Для Plunder’s Point потребуются четыре Map Pieces. Отмечай только посещённые места.',
        'Корабль Makoru',
      ],
      [
        'Whakapanu Island',
        'Обыщи Petrified Pirate. Победи Great White One ради Shark Fin. Пройди Singing Caverns и победи Diamora. Сохрани плавник до встречи с Kaimana.',
        'Frayed Map Piece',
      ],
      [
        'Ngakanu',
        'Отдай Shark Fin NPC Kaimana. Для варианта с Evasion выбери 30% increased Global Defences, если доступно. Поговори с Ange для открытия Hideout.',
        'Lesson и Hideout',
      ],
      [
        'Shrike Island',
        'Найди Ragged Map Piece и убей Scourge of the Skies. Перед отплытием проверь, что фрагмент действительно взят.',
        'Ragged Map Piece',
      ],
      [
        'Abandoned Prison',
        'Победи Forael, выбери благословение Goddess of Justice. Рекомендую Life Recovery from Flasks. При постоянной нехватке Mana доступна альтернатива.',
        'Flask Recovery',
      ],
      [
        'Isle of Kin',
        'Забери Torn Map Piece. Убей Blind Beast, используй Sulphite Potion. Разберись с Mimok и Krutog. Проверь итоговую Lightning Resistance.',
        '+10% Lightning Resistance',
      ],
      [
        'Eye of Hinekora',
        'Освободи Matiki и пройди три испытания. Посети The Silent Hall и получи бонус. Двигайся к Halls of the Dead.',
        '+5% Maximum Mana',
      ],
      [
        'Halls of the Dead',
        'Пройди испытания Tawhoa, Tasalio и Ngamahu. Для каждой Tattoo сначала проверь нехватку Resistances, затем требования Dex, Int и Str. Убей Yama the White и возьми Silver Coin.',
        '3 Tattoos',
      ],
      [
        'Trial of the Ancestors',
        'Используй Silver Coin, заверши испытание и поговори с Navali. Получи Tattoo of Hinekora. Эти очки вкладывай в обычное дерево Ranger.',
        '+2 Passive Points',
      ],
      [
        'Kedge Bay',
        'Открой Dead Man’s Chest. Проверь четыре фрагмента — Frayed, Ragged, Torn и Ripped. Следуй в Journey’s End.',
        'Ripped Map Piece',
      ],
      [
        'Journey’s End',
        'Вызови Tujen, победи Captain Hartlin. Передай Verisium Ingots NPC Dannig для Spikes. Победи Omniphobia и получи у Tujen в Kingsmarch Mist-shrouded Tome. Используй его.',
        '+2 Passive Points',
      ],
      [
        'Plunder’s Point',
        'Покажи Makoru четыре фрагмента и отправляйся в экспедицию. Дойди до Deserted Post, закончи Runeseeker. У Verisium Anvil проверь доступные улучшения.',
        'Runeforging',
      ],
      [
        'Arastas → The Excavation',
        'Следуй за миссионером. Сними щит и победи Torvian. У Precursor Forge победи Benedictus. Позвони в колокола и выбери награду.',
        'Награда за The Excavation',
      ],
      [
        'Heart of the Tribe · Tavakai',
        'Через Ngakanu доберись до Tavakai. Уходи с отмеченных участков, стреляй после окончания его серии. Поговори с ним после боя. В Kingsmarch выбери плавание в Oriath Harbour.',
        'Финал Act 4',
      ],
    ],
    [
      [
        'Oriath Harbour',
        'Освободи Cedrus и победи Odyg, the Watch Sergeant. В The Hideaway поговори с Cedrus, The Hooded One и Elwynian. Прими доступные задания.',
        'The Hideaway',
      ],
      [
        'Slums of Theopolis → The Cisterns',
        'В трущобах найди вход в The Cisterns. Победи The Vermin Lord, уничтожь Roach Nests для запуска Waterwheel. У Elwynian забери Mysterious Vial и используй его.',
        '+5% Maximum Life',
      ],
      [
        'Plaza of Patrons',
        'Победи Profane Colossus, вызови Cedrus. Перед уходом найди ответвление в The Grand Arena, чтобы закрыть Dear Veronica.',
        'Путь в The Grand Arena',
      ],
      [
        'The Grand Arena',
        'Победи Thrax, Cyclops of Trarthus. Верни Veronica в The Hideaway, забери Book of Specialisation и используй её.',
        '+2 Passive Points',
      ],
      [
        'Eternal Pantheon → The Hallowed Tombs',
        'Поговори с Innocence. В гробницах убей Caelus, Blighted Knight. До перехода к имениям найди боковой путь в Blighted Crypt.',
        'Путь в Blighted Crypt',
      ],
      [
        'Blighted Crypt',
        'Победи Heart of the Blight. Используй Gemcrust Skull. С двумя предыдущими наградами получится 100 Spirit. Вернись к Elwynian за Uncut Skill Gem.',
        '+40 Spirit',
      ],
      [
        'Fallen Estates → Estate of the High Templar',
        'Доберись до ворот. Внутри поместья найди четыре бюста и расставь их на пьедесталах. Убей Siro и проверь проход в Den of Pleasure.',
        'Четыре бюста',
      ],
      [
        'Den of Pleasure',
        'В боковой зоне победи Armando, the Showman. Забери и используй награду. Проверь очки в P до спуска в The Undercroft.',
        '+2 Passive Points',
      ],
      [
        'The Undercroft → Cradle of the Nine',
        'Найди Rafe в Makeshift Prison. В Cradle of the Nine победи Paulius, Protector of the Nine. Двигайся к The Procession Hall.',
        'Спасение Rafe',
      ],
      [
        'The Procession Hall → Noble Terraces',
        'Победи Nero, Pontifex of Utopia. На террасах победи Magnus, открой Sea Gate. Проверь Lightning и Fire Resistance перед финалом.',
        'Sea Gate',
      ],
      [
        'Square of the Saviour · Lumerius',
        'В первой фазе выходи из колец и артиллерийских меток. Во второй уходи поперёк луча и сохраняй Dodge Roll на приземление. После рывка Lumerius заново прицелься. Победа открывает All That Remains.',
        'Финал Act 5',
      ],
    ],
    [
      [
        'All That Remains → Corrupted Expanse',
        'Поговори с The Hooded One в лагере. Исследуй Corrupted Expanse и снова поговори с ним. В трёх следующих снах после победы обязательно освободи союзника из кокона.',
        'Вход в Dreams',
      ],
      [
        'Asala’s Dream',
        'Найди Asala, the Divine Sekhema. Держи свободный путь отхода, атакуй между сериями. После победы открой кокон и вернись в Corrupted Expanse.',
        'Asala освобождена',
      ],
      [
        'Doryani’s Dream',
        'Победи Doryani, the Prodigium. Когда босс меняет позицию, заново поставь Tornado Shot. Открой кокон, вернись к остальным снам.',
        'Doryani освобождён',
      ],
      [
        'Tavakai’s Dream',
        'Победи Tavakai, the Ngakuramakoi. Освободи его из кокона. Вернись и проверь все три спасения, если путь к Oriana ещё закрыт.',
        'Tavakai освобождён',
      ],
      [
        'Oriana’s Dream',
        'Выслушай Oriana и пройди в Church of the Fractured. Уклоняйся от World Splitter. Победи Oriana, the Fractured и забери очки перед финалом.',
        '+2 Passive Points',
      ],
      [
        'Domain of the Beast',
        'Собери Essences и дойди до Nexus of Nightmare. Проверь заряд Flasks, три Elemental Resistances и активные Spirit Gems. На Ice Shot замени Fork на Freeze, если они есть.',
        'Вход в Nexus of Nightmare',
      ],
      [
        'Nexus of Nightmare · The Beast',
        'Форма 1 — сразу выходи из прямоугольника Orbit Pulse. Форма 2 — не стой на отметках шипов и уходи от стихийных лучей. Форма 3 — двигайся при погружении босса, обходи огонь и столбы. После каждой смены цели обновляй Mark. Стреляй Snipe только из безопасной позиции.',
        'Финал Act 6',
      ],
      [
        'Ziggurat Refuge',
        'После победы поговори с Doryani и перейди в Ziggurat Refuge. Проверь постоянные награды всех шести актов. Верни Fork для групп. У Doryani проверь Legacy of the Precursors и возьми Book of Specialisation ещё на 2 очка. Они уже за пределами счётчика Campaign. Переходи к первым Maps.',
        'Campaign завершена',
      ],
    ],
  ],

  actInfo: [
    {
      title: 'Clearfell → Ogham',
      place: 'Ogham',
      area: '1–15',
      boss: 'Count Geonor',
      bossRes: 'Cold',
      penalty: 0,
      gearTip: 'Проверь Shortbow с Lv 5 и Warden Bow с Lv 11. На Boots ищи Movement Speed. К Count Geonor подготовь Cold Resistance и Thawing Charm.',
    },
    {
      title: 'The Vastiri Desert',
      place: 'Vastiri',
      area: '16–31',
      boss: 'Jamanra',
      bossRes: 'Lightning',
      penalty: -10,
      gearTip: 'Сравни Recurve Bow с Lv 16, Composite Bow с Lv 22 и Dualstring Bow с Lv 28. К Jamanra подними Lightning Resistance и возьми Grounding Charm. До Freezing Mark добери 24 Intelligence.',
    },
    {
      title: 'The Vaal Jungle',
      place: 'Vaal Jungle',
      area: '33–45',
      boss: 'Doryani',
      bossRes: 'Fire / Lightning',
      penalty: -20,
      gearTip: 'Сравнивай урон Ice Shot с одинаковыми поддержками. На Rings и Gloves ищи Physical или Cold Damage to Attacks. Проверь Flasks около Lv 40.',
    },
    {
      title: 'Kingsmarch и острова',
      place: 'Kingsmarch',
      area: '46–53',
      boss: 'Tavakai',
      bossRes: 'Fire / Cold',
      penalty: -30,
      gearTip: 'Примеряй Body Armour с большим Evasion Rating, Maximum Life и Resistances. Обнови Flasks на Lv 50. В Quiver ищи Added Damage и Attack Speed.',
    },
    {
      title: 'Oriath',
      place: 'Oriath',
      area: '54–60',
      boss: 'Lumerius',
      bossRes: 'Lightning / Fire',
      penalty: -40,
      gearTip: 'Перед Lumerius сначала добери Lightning Resistance, затем Fire Resistance. Сравни Life и Mana Flask на Lv 60. Переход на новый Bow оправдан ростом урона основной атаки.',
    },
    {
      title: 'Dreams → The Beast',
      place: 'Dreams',
      area: '61–64',
      boss: 'The Beast',
      bossRes: 'All Elemental (75%)',
      penalty: -50,
      gearTip: 'Ориентир — 75% Fire, Cold и Lightning Resistance после штрафов. Не жертвуй Life и Movement Speed ради небольшой прибавки DPS. Возьми свежие Flasks.',
    },
  ],

  charms: [
    {
      name: 'Thawing Charm',
      effect: 'Снимает и защищает от Freeze',
      when: 'Обязательно с Act 1 (Count Geonor) и почти всегда на Maps. Заморозка для Deadeye с низким Life — мгновенная смерть.',
      priority: 'S-tier · Основной',
    },
    {
      name: 'Stone Charm',
      effect: 'Защита от Stun после получения оглушения',
      when: 'Критически важен с Act 3 и на Maps (особенно в плотных Ritual/Breach паках и при низком Life). Второй слот при расширении пояса.',
      priority: 'A-tier · Выживание',
    },
    {
      name: 'Grounding Charm',
      effect: 'Снимает Shock и даёт иммунитет',
      when: 'Топ-выбор против Jamanra (Act 2), Lumerius (Act 5) и Lightning-боссов на Maps.',
      priority: 'Боссы · Lightning',
    },
    {
      name: 'Staunching Charm',
      effect: 'Защита от Bleeding',
      when: 'Полезен на картах с Bleed-модификаторами до взятия Staunch Deflection на дереве.',
      priority: 'Ситуативный',
    },
    {
      name: 'Golden / Amethyst Charm',
      effect: 'Rarity of Items / Chaos Resistance',
      when: 'Amethyst — для карт с Chaos-уроном, пока Chaos Res < 50%. Golden — для комфортного фарма, когда выживаемость закрыта.',
      priority: 'Endgame / Фарм',
    },
  ],

  crafting: {
    runes: [
      {
        slot: 'Bow (Campaign)',
        item: 'Iron Rune (+20% Physical Damage) или Glacial Rune (+Cold Damage)',
        tip: 'До Lv 25–30 на луках с низким базовым физ. уроном Glacial Rune часто даёт больше DPS. На луках с высоким % Phys / Flat Phys лучше работает Iron Rune. Проверь оба варианта в калькуляторе Bow!',
      },
      {
        slot: 'Bow (Endgame)',
        item: '2 × Iron Rune (или Soul Core of Azcapa / Storm / Cold)',
        tip: 'На Warmonger / Obliterator Bow с хорошим физ. уроном 2 × Iron Rune (+40% local Phys) сильнее всего разгоняют и Ice Shot (80% конвертация), и базовый удар Snipe.',
      },
      {
        slot: 'Armour (Campaign → Maps)',
        item: 'Desert / Glacial / Storm / Body Rune',
        tip: 'Используй руны в броне как гибкую заплатку под Resistances перед боссом акта (Cold перед Geonor, Lightning перед Jamanra). Помни: руны можно перезаписывать новой руной поверх старой!',
      },
      {
        slot: 'Armour (Hybrid EV+ES)',
        item: 'Soul Core of Tacati (+7% Chaos Res) или Iron Rune (+20% Armour/Evasion/ES)',
        tip: 'В Helmet с высоким Energy Shield вставка Iron Rune напрямую увеличивает Evasion через Subterfuge Mask!',
      },
    ],
    anoints: [
      {
        tier: 'Бюджет (Early Maps)',
        notable: 'Proficiency (+25 Dex) или Enhanced Reflexes / Blur',
        emotions: 'Дешёвые Distilled Ire / Guilt / Greed',
        why: 'Позволяет сэкономить 3–4 очка на дереве или закрыть требования Dexterity/Evasion при переходе на карты.',
      },
      {
        tier: 'Средний бюджет (Maps T8–T15)',
        notable: 'Master Fletching или Wrapped Quiver / Feathered Fletching',
        emotions: 'Средние Distilled Paranoia / Envy / Disgust',
        why: 'Если твой Quiver сильный, а до одного из кластеров далеко тянуться, Anoint освобождает целую ветку пассивок под защиту или урон.',
      },
      {
        tier: 'Эндгейм (Max DPS / Def)',
        notable: 'Subterfuge Mask / Coming Calamity / Piercing Ice / Wild Storm',
        emotions: 'Высокие Distilled Fear / Suffering / Isolation',
        why: 'Выбирай Notable, до которого тратится максимум проходных точек Attribute, либо редкий урон/защиту вне ветки Ranger.',
      },
    ],
    benches: [
      {
        name: 'Salvage Bench (Act 1 · Ogham Village)',
        rule: 'Разбирай все ненужные вещи с Socket (Artificer’s Shard) и Quality (Whetstone / Armourer’s Scrap / Glassblower’s Bauble). Вставленные руны сгорают.',
      },
      {
        name: 'Reforging Bench (Act 3 · Molten Vault)',
        rule: 'Сливай 3 одинаковых базы Rare-луков (Dualstring / Warmonger / Obliterator), Quiver, Rings или Waystones одного тира → получаешь 1 новую переролленную вещь (или Waystone тиром выше!).',
      },
      {
        name: 'Essences (Campaign & Maps)',
        rule: 'Essence of Electricity / Ice / Torment / Battle трать на белые (Normal) базы актуального лука (Recurve → Dualstring → Obliterator) или ботинок, затем усиливай Greater Essence или Regal + Exalted.',
      },
      {
        name: 'Loot Filter (FilterBlade / NeverSink)',
        rule: 'В Campaign держи Strictness «Regular», подсвечивай Shortbow → Warden → Recurve → Composite → Dualstring, все Uncut Gems, Boots и вещи с Quality/Sockets. С Maps T5+ переходи на «Semi-Strict» / «Strict», скрывая слабые базы.',
      },
    ],
  },

  endgame: {
    steps: [
      {
        id: 'eg_doryani',
        phase: 'Старт Maps (Lv 64–68)',
        title: 'Забрать +2 Passive Points у Doryani (Legacy of the Precursors)',
        detail: 'После Ziggurat Refuge проверь диалог/квест у Doryani — это 23-е и 24-е квестовые очки пассивок.',
      },
      {
        id: 'eg_res',
        phase: 'Старт Maps (Lv 64–68)',
        title: 'Закрыть 75% Fire / Cold / Lightning Resistance (с учётом -60% штрафа)',
        detail: 'Chaos Resistance подтяни минимум до 30–50%. Без капа стихийных резистов не заходи выше T3 Waystones.',
      },
      {
        id: 'eg_mana',
        phase: 'Старт Maps (Lv 64–68)',
        title: 'Решить Mana Sustain: Sapphire Jewel (Mana on Kill) + Mark of Siphoning II',
        detail: 'Вставь Sapphire в первый Jewel Socket (№61) для карт и поставь Mark of Siphoning II в Freezing Mark для боссов.',
      },
      {
        id: 'eg_trial3',
        phase: 'T1–T8 Waystones (Lv 68–76)',
        title: 'Закрыть 3-й Ascendancy Trial → Gathering Winds (5–6 очки Deadeye)',
        detail: 'Нужен Djinn Barya (3 этажа, Area Lv 60+) в Trial of the Sekhemas ИЛИ Inscribed Ultimatum (7 комнат, Area Lv 60+) в Trial of Chaos. Бери реликвии на Honour Resistance (кап 75%) и Max Honour.',
      },
      {
        id: 'eg_5link',
        phase: 'T6–T12 Waystones (Lv 75–82)',
        title: '5-link (Greater Jeweller’s Orb) на Snipe → Ice Shot',
        detail: 'Snipe получает максимальный прирост урона по боссам, Ice Shot получает Fork (для карт) / Freeze (для боссов).',
      },
      {
        id: 'eg_trial4',
        phase: 'T10–T15 Waystones (Lv 80–86)',
        title: 'Закрыть 4-й Ascendancy Trial → Mirage Deadeye (7–8 очки Deadeye)',
        detail: 'Djinn Barya (4 этажа, Area Lv 75+, финальный босс Zarokh) ИЛИ 10-комнатный Trial of Chaos + Trialmaster. После получения вставь отдельный Ice Shot в Mirage Deadeye!',
      },
      {
        id: 'eg_6link',
        phase: 'T13–T15+ (Lv 82–90)',
        title: '6-link (Perfect Jeweller’s Orb): Snipe → Ice Shot → Herald of Ice',
        detail: 'Параллельно подними Quality (20%) в порядке: Freezing Mark → Herald of Ice → Snipe → Ice Shot.',
      },
      {
        id: 'eg_hybrid',
        phase: 'Late Endgame (Lv 88–95+)',
        title: 'Переход на Hybrid (Evasion + Energy Shield) единым комплектом',
        detail: 'Порог готовности: Helmet ≥ 300–400+ ES (под Subterfuge Mask), Body Armour ≥ 1500–2000+ Evasion (под Beastial Skin), Boots EV+ES с 30% MS, включён Ghost Dance (Quality 20%), резисты 75% и ≥ 50% Chaos.',
      },
      {
        id: 'eg_crit',
        phase: 'Min-Max (Lv 93+)',
        title: 'Опционально: Crit Transition + Уникальные Jewels / Headhunter',
        detail: 'Переход в Crit оправдан только при луке с базовым +Crit Chance (суффикс) и 2+ источниками Crit Bonus на Quiver/Amulet/Jewels. Проверь Heart of the Well и Against the Darkness.',
      },
    ],
    hybridThresholds: [
      ['Helmet (Energy Shield)', '300–450+ ES', 'Через Subterfuge Mask даёт +1 Evasion за 1 ES на шлеме.'],
      ['Body Armour (Evasion)', '1500–2200+ EV', 'Удваивается через Beastial Skin и питает восстановление ES в Ghost Dance.'],
      ['Boots (EV + ES)', '30% Movement Speed', 'Плюс Life/ES и закрытие оставшихся Resistances.'],
      ['Ghost Dance', '30 Spirit · 20% Quality', 'Восстанавливает ES при получении удара пропорционально твоему Evasion.'],
      ['Elemental / Chaos Res', '75% / 50–75%', 'После -60% штрафа на Maps.'],
    ],
  },

  milestones: {
    5: { title: 'Shortbow (Lv 5)', text: 'Проверь торговцев на базу Shortbow с хорошим Physical/Cold уроном.', target: 'weapon' },
    10: { title: 'Herald of Ice & Flasks (Lv 10)', text: 'Доступен Herald of Ice (нужно 30 Spirit, 13 Dex, 13 Int) и апгрейд Flasks.', target: 'spiritPage' },
    14: { title: 'Переход на Ice Shot! (Lv 14)', text: 'С Uncut Skill Gem Lv 5 и 28 Dex переходим с Lightning Arrow на Ice Shot + Barrage + Snipe.', target: 'skills' },
    16: { title: 'Recurve Bow & Flasks (Lv 16)', text: 'Пора проверять Recurve Bow и обновить Life/Mana Flasks.', target: 'weapon' },
    22: { title: 'Freezing Mark & Composite Bow (Lv 22)', text: 'Открывается Freezing Mark (Gem Lv 7, 24 Dex / 24 Int) и база Composite Bow.', target: 'skills' },
    26: { title: 'Combat Frenzy (Lv 26)', text: 'Доступен Combat Frenzy (Uncut Spirit Gem Lv 8, 60 Spirit суммарно с Herald of Ice).', target: 'spiritPage' },
    28: { title: 'Dualstring Bow (Lv 28)', text: 'Огромный скачок DPS/зачистки — ищи Dualstring Bow (+1 стрела в базе)!', target: 'weapon' },
    31: { title: 'Ice-Tipped Arrows (Lv 31)', text: 'Открывается Ice-Tipped Arrows (Gem Lv 9) — бафф на 4 мощные атаки перед боссом.', target: 'skills' },
    41: { title: 'Tornado Shot (Lv 41)', text: 'Открывается Tornado Shot (Gem Lv 11) — стреляй через торнадо на боссах и плотных паках.', target: 'skills' },
    65: { title: 'Выход на Maps (Lv 65)', text: 'Закрой 75% Elemental Resistances (-60% штраф), возьми +2 PP у Doryani и Sapphire Mana on Kill.', target: 'endgame' },
    78: { title: 'Obliterator / Warmonger Bow (Lv 78)', text: 'Топовые базы луков (163 Dex). Готовь 5/6-link и комплект под Hybrid.', target: 'weapon' },
    90: { title: 'Hybrid EV + ES Ready (Lv 90)', text: 'Проверь пороги готовности для перехода на Energy Shield + Ghost Dance (20% Quality).', target: 'endgame' },
  },

  tattoosList: [
    { id: 'none', label: 'Не выбрано', stats: {} },
    { id: 'fire', label: '+5% Fire Resistance', stats: { fire: 5 } },
    { id: 'cold', label: '+5% Cold Resistance', stats: { cold: 5 } },
    { id: 'light', label: '+5% Lightning Resistance', stats: { light: 5 } },
    { id: 'dex', label: '+5 Dexterity', stats: { dex: 5 } },
    { id: 'int', label: '+5 Intelligence', stats: { int: 5 } },
    { id: 'str', label: '+5 Strength', stats: { str: 5 } },
  ],
};

// Convenience lookup helpers
BUILD.skillById = Object.fromEntries(BUILD.skills.map((s) => [s.id, s]));
BUILD.skillIndexById = Object.fromEntries(BUILD.skills.map((s, i) => [s.id, i]));

window.PoE2.build = BUILD;
