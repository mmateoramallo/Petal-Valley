export const WORLD_BOUNDS = {
  minX: -5.2,
  maxX: 5.2,
  minZ: -7.2,
  maxZ: 7.2,
  wallHeight: 3.4,
  roofPeakY: 5.6,
};

export const PLAYER_CONFIG = {
  eyeHeight: 1.65,
  radius: 0.38,
  walkSpeed: 3.6,
  sprintSpeed: 5.0,
  spawnPosition: [0, 1.65, 5.6],
  spawnRotationY: 0,
  maxInteractDistance: 3.2,
};

export const GRAPHICS_PROFILES = {
  low: {
    id: 'low',
    label: 'Bajo',
    dpr: [0.75, 1],
    shadows: false,
    shadowMapSize: 512,
    antialias: false,
    maxParticles: 10,
    ambientEffects: false,
    decorativeAnimations: false,
    farClip: 38,
    raycastIntervalMs: 85,
  },
  medium: {
    id: 'medium',
    label: 'Medio',
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 512,
    antialias: true,
    maxParticles: 24,
    ambientEffects: true,
    decorativeAnimations: true,
    farClip: 60,
    raycastIntervalMs: 50,
  },
  high: {
    id: 'high',
    label: 'Alto',
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 1024,
    antialias: true,
    maxParticles: 45,
    ambientEffects: true,
    decorativeAnimations: true,
    farClip: 85,
    raycastIntervalMs: 33,
  },
};

export const GROWTH_STAGES = {
  sprout: { id: 'sprout', label: 'Brote', scale: 0.38, order: 0 },
  growing: { id: 'growing', label: 'Crecimiento', scale: 0.62, order: 1 },
  bud: { id: 'bud', label: 'Capullo', scale: 0.82, order: 2 },
  mature: { id: 'mature', label: 'Flor madura', scale: 1.0, order: 3 },
};

/**
 * Total growth duration in milliseconds after watering (15 seconds).
 * Configurable for testing or pacing adjustments.
 */
export const GROWTH_CYCLE_MS = 15000;

export const FLOWER_COLOR_LABELS = {
  warm: 'Tonos cálidos',
  cool: 'Tonos frescos',
  neutral: 'Tonos claros',
  red: 'Rojo',
  coral: 'Coral',
  pink: 'Rosado',
  pastel: 'Pastel',
  yellow: 'Amarillo',
  gold: 'Dorado',
  white: 'Blanco',
  purple: 'Violeta',
  blue: 'Azul',
};

export const FLOWER_SPECIES = {
  rose: {
    id: 'rose',
    name: 'Rosa de Terciopelo',
    shortName: 'Rosa',
    color: '#d94b5a',
    accentColor: '#f7a1aa',
    colorTags: ['warm', 'red', 'pink'],
    description: 'Pétalos suaves de rojo cálido, símbolo de cariño y gratitud.',
  },
  tulip: {
    id: 'tulip',
    name: 'Tulipán Dorado',
    shortName: 'Tulipán',
    color: '#f2a638',
    accentColor: '#ffe082',
    colorTags: ['warm', 'yellow', 'gold'],
    description: 'Copas luminosas que se abren con la luz del invernadero.',
  },
  daisy: {
    id: 'daisy',
    name: 'Margarita Silvestre',
    shortName: 'Margarita',
    color: '#fff8ee',
    accentColor: '#f4c542',
    colorTags: ['neutral', 'white', 'yellow'],
    description: 'Sencilla, alegre y fresca como una mañana de primavera.',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Girasol Alegre',
    shortName: 'Girasol',
    color: '#f5b82e',
    accentColor: '#5c3a21',
    colorTags: ['warm', 'yellow', 'gold'],
    description: 'Sigue los rayos del sol que atraviesan el techo de vidrio.',
  },
  lavender: {
    id: 'lavender',
    name: 'Lavanda Aromática',
    shortName: 'Lavanda',
    color: '#9b72cf',
    accentColor: '#c9b1eb',
    colorTags: ['cool', 'purple'],
    description: 'Espigas violetas de aroma relajante y sereno.',
  },
  red_spider_lily: {
    id: 'red_spider_lily',
    name: 'Lirio Araña Rojo',
    shortName: 'Lirio Araña',
    scientificName: 'Lycoris radiata',
    color: '#d62839',
    accentColor: '#ff758f',
    colorTags: ['warm', 'red'],
    description: 'Tallo esbelto coronado por pétalos rojos curvados y largos estambres radiales.',
  },
  chrysanthemum: {
    id: 'chrysanthemum',
    name: 'Crisantemo Coral',
    shortName: 'Crisantemo',
    scientificName: 'Chrysanthemum morifolium',
    color: '#e87a64',
    accentColor: '#ffd0b8',
    colorTags: ['warm', 'coral', 'pink'],
    description: 'Pompón frondoso de pétalos suaves en tonos coral y durazno, símbolo de alegría serena.',
  },
  white_lily: {
    id: 'white_lily',
    name: 'Lirio Blanco',
    shortName: 'Lirio Blanco',
    scientificName: 'Lilium candidum',
    color: '#fdfbf5',
    accentColor: '#f2cf5b',
    colorTags: ['neutral', 'white'],
    description: 'Elegantes pétalos blancos en estrella con corazón dorado y aroma delicado.',
  },
  peony: {
    id: 'peony',
    name: 'Peonía Rosa',
    shortName: 'Peonía',
    scientificName: 'Paeonia lactiflora',
    color: '#f2a4b8',
    accentColor: '#ffd9e4',
    colorTags: ['warm', 'pink', 'pastel'],
    unlockable: true,
    description: 'Pétalos abundantes, superpuestos y aterciopelados en tono rosa pastel.',
  },
  hydrangea: {
    id: 'hydrangea',
    name: 'Hortensia Azul',
    shortName: 'Hortensia',
    scientificName: 'Hydrangea macrophylla',
    color: '#7da8e3',
    accentColor: '#b5a8eb',
    colorTags: ['cool', 'blue', 'purple'],
    unlockable: true,
    description: 'Ramillete redondeado de pequeñas flores en azul sereno con destellos violetas.',
  },
  cosmos: {
    id: 'cosmos',
    name: 'Cosmos Rosado',
    shortName: 'Cosmos',
    scientificName: 'Cosmos bipinnatus',
    color: '#f08ca8',
    accentColor: '#ffe082',
    colorTags: ['warm', 'pink', 'pastel'],
    unlockable: true,
    collectionZone: 'collection_garden',
    description: 'Pétalos ligeros y sedosos que danzan con la brisa, símbolo de armonía y calma.',
  },
  gypsophila: {
    id: 'gypsophila',
    name: 'Gypsophila Blanca',
    shortName: 'Gypsophila',
    scientificName: 'Gypsophila paniculata',
    color: '#fffdf7',
    accentColor: '#dce6d2',
    colorTags: ['neutral', 'white', 'pastel'],
    unlockable: true,
    isFiller: true,
    collectionZone: 'collection_garden',
    description: 'Nube etérea de diminutas flores blancas, ideal para dar aire y ligereza a cualquier ramo.',
  },
  iris: {
    id: 'iris',
    name: 'Iris Violeta',
    shortName: 'Iris',
    scientificName: 'Iris germanica',
    color: '#6f4eb8',
    accentColor: '#f2c64b',
    colorTags: ['cool', 'purple', 'blue'],
    unlockable: true,
    collectionZone: 'collection_garden',
    description: 'Pétalos arqueados en violeta profundo con un toque dorado, emblema de sabiduría y esperanza.',
  },
  dahlia: {
    id: 'dahlia',
    name: 'Dalia Coral',
    shortName: 'Dalia',
    scientificName: 'Dahlia pinnata',
    color: '#eb6c54',
    accentColor: '#f7b29c',
    colorTags: ['warm', 'coral', 'pink'],
    unlockable: true,
    collectionZone: 'collection_garden',
    description: 'Simetría geométrica de pétalos cálidos superpuestos que irradian energía y alegría.',
  },
  orchid: {
    id: 'orchid',
    name: 'Orquídea Violeta',
    shortName: 'Orquídea',
    scientificName: 'Phalaenopsis',
    color: '#b06bd4',
    accentColor: '#f7d4e8',
    colorTags: ['cool', 'purple', 'pink'],
    unlockable: true,
    collectionZone: 'collection_garden',
    description: 'Flor exótica de alas aterciopeladas y labelo delicado, símbolo de admiración serena.',
  },
  forget_me_not: {
    id: 'forget_me_not',
    name: 'Nomeolvides',
    shortName: 'Nomeolvides',
    scientificName: 'Myosotis sylvatica',
    color: '#6ea8e8',
    accentColor: '#ffe27a',
    colorTags: ['cool', 'blue', 'pastel'],
    unlockable: true,
    isFiller: true,
    collectionZone: 'collection_garden',
    description: 'Pequeños racimos azul cielo con centro dorado, perfectos para acompañar recuerdos sinceros.',
  },
  midnight_rose: {
    id: 'midnight_rose',
    name: 'Rosa de Medianoche',
    shortName: 'Rosa Nocturna',
    scientificName: 'Rosa hybrida',
    color: '#4a2348',
    accentColor: '#a63a5b',
    colorTags: ['cool', 'purple', 'red'],
    unlockable: true,
    collectionZone: 'collection_garden',
    description: 'Pétalos oscuros de terciopelo púrpura y carmesí profundo para ramos misteriosos y elegantes.',
  },
  cherry_blossom: {
    id: 'cherry_blossom',
    name: 'Flor de Cerezo',
    shortName: 'Cerezo',
    scientificName: 'Prunus serrulata',
    color: '#f7bfd0',
    accentColor: '#fff0f5',
    colorTags: ['warm', 'pink', 'pastel'],
    unlockable: true,
    isOrnamentalTree: true,
    collectionZone: 'collection_garden',
    description: 'Delicada ramita floral recolectada de un cerezo ornamental, símbolo de renovación y belleza fugaz.',
  },
};

export const BASE_FLOWER_SPECIES_IDS = Object.values(FLOWER_SPECIES)
  .filter((sp) => !sp.unlockable)
  .map((sp) => sp.id);

export const WRAPPING_OPTIONS = [
  { id: 'kraft', label: 'Papel Kraft', color: '#d8b68c', border: '#a37b4f' },
  { id: 'pink', label: 'Rosa Suave', color: '#f2b8c6', border: '#c9798d' },
  { id: 'sage', label: 'Verde Salvia', color: '#a8c69f', border: '#6c9163' },
  { id: 'cream', label: 'Crema Lino', color: '#f5ead4', border: '#bfa982' },
  { id: 'lavender', label: 'Lila Pastel', color: '#d6c2ed', border: '#9577b8' },
  {
    id: 'vintage_floral',
    label: 'Papel Floral Vintage',
    color: '#f7ebd5',
    border: '#b58d5e',
    pattern: 'vintage_floral',
    unlockable: true,
  },
  {
    id: 'celestial',
    label: 'Papel Celestial',
    color: '#2c3d63',
    border: '#1b2640',
    pattern: 'celestial',
    unlockable: true,
  },
  {
    id: 'watercolor',
    label: 'Acuarela Botánica',
    color: '#e8f0e4',
    border: '#7fa183',
    pattern: 'watercolor',
    unlockable: true,
  },
];

export const RIBBON_OPTIONS = [
  { id: 'white', label: 'Blanco Marfil', color: '#fff9ed' },
  { id: 'coral', label: 'Terracota', color: '#d96b4e' },
  { id: 'gold', label: 'Dorado', color: '#e5b14c' },
  { id: 'sage', label: 'Verde Bosque', color: '#567d4d' },
  { id: 'berry', label: 'Frambuesa', color: '#b83b5e' },
  {
    id: 'silk_sage',
    label: 'Seda Verde Salvia',
    color: '#8ab082',
    sheen: '#c4dec0',
    unlockable: true,
  },
  {
    id: 'silk_lavender',
    label: 'Seda Lavanda',
    color: '#a88bd1',
    sheen: '#ddd0f5',
    unlockable: true,
  },
  {
    id: 'silk_gold',
    label: 'Seda Dorada',
    color: '#e8b948',
    sheen: '#fff0b3',
    unlockable: true,
  },
];

export const GIFT_LIMITS = {
  version: 1,
  maxSenderLength: 40,
  maxRecipientLength: 40,
  maxMessageLength: 240,
  maxFlowersPerSpecies: 20,
  maxTotalFlowers: 30,
  maxUrlEncodedLength: 2000,
};

export const PLANTER_BEDS_CONFIG = [
  {
    id: 'planter-left-1',
    position: [-3.05, 0, 4.1],
    flowers: [
      { id: 'pl1-f1', species: 'rose', x: -0.58, z: -0.5, scale: 1.04 },
      { id: 'pl1-f2', species: 'rose', x: 0.05, z: -0.52, scale: 0.96 },
      { id: 'pl1-f3', species: 'daisy', x: -0.52, z: 0.48, scale: 0.92 },
      { id: 'pl1-f4', species: 'rose', x: 0.58, z: 0.48, scale: 1.0 },
      { id: 'pl1-f5', species: 'chrysanthemum', x: 0.62, z: -0.05, scale: 1.04 },
      { id: 'pl1-f6', species: 'chrysanthemum', x: -0.02, z: 0.12, scale: 0.98 },
    ],
  },
  {
    id: 'planter-left-2',
    position: [-3.05, 0, 1.2],
    flowers: [
      { id: 'pl2-f1', species: 'lavender', x: -0.58, z: -0.5, scale: 1.08 },
      { id: 'pl2-f2', species: 'lavender', x: 0.08, z: -0.52, scale: 1.0 },
      { id: 'pl2-f3', species: 'tulip', x: -0.55, z: 0.46, scale: 0.96 },
      { id: 'pl2-f4', species: 'lavender', x: 0.05, z: 0.5, scale: 1.04 },
      { id: 'pl2-f5', species: 'red_spider_lily', x: 0.62, z: -0.02, scale: 1.14 },
      { id: 'pl2-f6', species: 'white_lily', x: 0.58, z: 0.52, scale: 1.06 },
      { id: 'pl2-f7', species: 'white_lily', x: -0.56, z: -0.02, scale: 1.02 },
    ],
  },
  {
    id: 'planter-left-3',
    position: [-3.05, 0, -1.7],
    flowers: [
      { id: 'pl3-f1', species: 'sunflower', x: -0.58, z: -0.48, scale: 1.16 },
      { id: 'pl3-f2', species: 'sunflower', x: 0.1, z: -0.5, scale: 1.12 },
      { id: 'pl3-f3', species: 'daisy', x: -0.52, z: 0.48, scale: 0.92 },
      { id: 'pl3-f4', species: 'tulip', x: 0.58, z: 0.46, scale: 0.98 },
      { id: 'pl3-f5', species: 'chrysanthemum', x: 0.62, z: -0.04, scale: 1.04 },
      { id: 'pl3-f6', species: 'chrysanthemum', x: 0.02, z: 0.16, scale: 0.98 },
    ],
  },
  {
    id: 'planter-right-1',
    position: [3.05, 0, 4.1],
    flowers: [
      { id: 'pr1-f1', species: 'tulip', x: -0.55, z: -0.5, scale: 1.02 },
      { id: 'pr1-f2', species: 'tulip', x: 0.1, z: -0.52, scale: 0.96 },
      { id: 'pr1-f3', species: 'daisy', x: -0.55, z: 0.48, scale: 0.95 },
      { id: 'pr1-f4', species: 'tulip', x: 0.56, z: 0.46, scale: 1.04 },
      { id: 'pr1-f5', species: 'white_lily', x: -0.62, z: -0.02, scale: 1.06 },
      { id: 'pr1-f6', species: 'white_lily', x: 0.58, z: -0.06, scale: 1.02 },
    ],
  },
  {
    id: 'planter-right-2',
    position: [3.05, 0, 1.2],
    flowers: [
      { id: 'pr2-f1', species: 'daisy', x: -0.06, z: -0.5, scale: 0.95 },
      { id: 'pr2-f2', species: 'rose', x: 0.55, z: -0.5, scale: 1.04 },
      { id: 'pr2-f3', species: 'daisy', x: -0.08, z: 0.5, scale: 0.92 },
      { id: 'pr2-f4', species: 'rose', x: 0.56, z: 0.46, scale: 1.0 },
      { id: 'pr2-f5', species: 'red_spider_lily', x: -0.62, z: -0.02, scale: 1.15 },
      { id: 'pr2-f6', species: 'chrysanthemum', x: -0.58, z: 0.52, scale: 1.02 },
      { id: 'pr2-f7', species: 'chrysanthemum', x: 0.58, z: -0.02, scale: 1.0 },
    ],
  },
  {
    id: 'planter-right-3',
    position: [3.05, 0, -1.7],
    flowers: [
      { id: 'pr3-f1', species: 'lavender', x: -0.55, z: -0.48, scale: 1.08 },
      { id: 'pr3-f2', species: 'sunflower', x: 0.52, z: -0.48, scale: 1.14 },
      { id: 'pr3-f3', species: 'lavender', x: -0.54, z: 0.48, scale: 1.02 },
      { id: 'pr3-f4', species: 'daisy', x: 0.56, z: 0.46, scale: 0.92 },
      { id: 'pr3-f5', species: 'white_lily', x: -0.62, z: 0.0, scale: 1.06 },
      { id: 'pr3-f6', species: 'white_lily', x: 0.04, z: 0.08, scale: 1.02 },
    ],
  },
];

export const ORDER_BOARD_POSITION = [-2.95, 0, -4.7];
export const BOTANICAL_MARKET_POSITION = [2.95, 0, -4.7];

/**
 * 4 accessible ceramic flower pots near the sunny entrance terrace (2 per unlockable species).
 * Appear automatically once the player unlocks Peony or Hydrangea in the Botanical Market.
 * Never move or replace any of the 38 original planter flowers.
 */
export const UNLOCKABLE_POTS_CONFIG = [
  { id: 'pot-peony-1', species: 'peony', position: [-3.65, 0, 6.05], scale: 1.06 },
  { id: 'pot-peony-2', species: 'peony', position: [-2.35, 0, 6.05], scale: 1.0 },
  { id: 'pot-hydrangea-1', species: 'hydrangea', position: [2.35, 0, 6.05], scale: 1.06 },
  { id: 'pot-hydrangea-2', species: 'hydrangea', position: [3.65, 0, 6.05], scale: 1.02 },
];

/**
 * 16 estaciones de cultivo en el Jardín de Colección (`collection_garden`),
 * 2 por cada especie desbloqueable de Fase 9 (incluyendo 2 pequeños cerezos ornamentales).
 */
export const COLLECTION_POTS_CONFIG = [
  // West raised bed (Cosmos & Gypsophila)
  { id: 'col-cosmos-1', species: 'cosmos', position: [-4.6, 0, -3.2], scale: 1.04 },
  { id: 'col-cosmos-2', species: 'cosmos', position: [-3.3, 0, -3.2], scale: 1.0 },
  { id: 'col-gypsophila-1', species: 'gypsophila', position: [-4.6, 0, -1.6], scale: 1.02 },
  { id: 'col-gypsophila-2', species: 'gypsophila', position: [-3.3, 0, -1.6], scale: 0.98 },
  // West-south bed (Iris & Dahlia)
  { id: 'col-iris-1', species: 'iris', position: [-4.6, 0, 1.4], scale: 1.05 },
  { id: 'col-iris-2', species: 'iris', position: [-3.3, 0, 1.4], scale: 1.0 },
  { id: 'col-dahlia-1', species: 'dahlia', position: [-4.6, 0, 3.0], scale: 1.05 },
  { id: 'col-dahlia-2', species: 'dahlia', position: [-3.3, 0, 3.0], scale: 1.0 },
  // East raised bed (Orchid & Forget-me-not)
  { id: 'col-orchid-1', species: 'orchid', position: [3.3, 0, -3.2], scale: 1.05 },
  { id: 'col-orchid-2', species: 'orchid', position: [4.6, 0, -3.2], scale: 1.0 },
  { id: 'col-forget_me_not-1', species: 'forget_me_not', position: [3.3, 0, -1.6], scale: 1.0 },
  { id: 'col-forget_me_not-2', species: 'forget_me_not', position: [4.6, 0, -1.6], scale: 0.98 },
  // East-south bed (Midnight Rose) & North Ornamental Cherry Trees
  { id: 'col-midnight_rose-1', species: 'midnight_rose', position: [3.3, 0, 1.4], scale: 1.05 },
  { id: 'col-midnight_rose-2', species: 'midnight_rose', position: [4.6, 0, 1.4], scale: 1.0 },
  { id: 'col-cherry_blossom-1', species: 'cherry_blossom', position: [-2.2, 0, -5.3], scale: 1.15 },
  { id: 'col-cherry_blossom-2', species: 'cherry_blossom', position: [2.2, 0, -5.3], scale: 1.15 },
];

export const WORLD_COLLIDERS = [
  { id: 'planter-left-1', minX: -4.1, maxX: -2.0, minZ: 3.1, maxZ: 5.1 },
  { id: 'planter-left-2', minX: -4.1, maxX: -2.0, minZ: 0.2, maxZ: 2.2 },
  { id: 'planter-left-3', minX: -4.1, maxX: -2.0, minZ: -2.7, maxZ: -0.7 },

  { id: 'planter-right-1', minX: 2.0, maxX: 4.1, minZ: 3.1, maxZ: 5.1 },
  { id: 'planter-right-2', minX: 2.0, maxX: 4.1, minZ: 0.2, maxZ: 2.2 },
  { id: 'planter-right-3', minX: 2.0, maxX: 4.1, minZ: -2.7, maxZ: -0.7 },

  { id: 'shelf-left-1', minX: -5.4, maxX: -4.65, minZ: 1.5, maxZ: 4.5 },
  { id: 'shelf-left-2', minX: -5.4, maxX: -4.65, minZ: -3.5, maxZ: -0.5 },

  { id: 'shelf-right-1', minX: 4.65, maxX: 5.4, minZ: 1.5, maxZ: 4.5 },
  { id: 'shelf-right-2', minX: 4.65, maxX: 5.4, minZ: -3.5, maxZ: -0.5 },

  { id: 'bouquet-table', minX: -1.35, maxX: 1.35, minZ: -5.3, maxZ: -4.1 },
  { id: 'order-board', minX: -3.65, maxX: -2.25, minZ: -5.05, maxZ: -4.35 },
  { id: 'botanical-market', minX: 2.25, maxX: 3.65, minZ: -5.05, maxZ: -4.35 },

  { id: 'back-shelf-left', minX: -4.8, maxX: -2.5, minZ: -7.4, maxZ: -6.5 },
  { id: 'back-shelf-right', minX: 2.5, maxX: 4.8, minZ: -7.4, maxZ: -6.5 },
];
