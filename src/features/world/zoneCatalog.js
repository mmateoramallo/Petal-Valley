import { WORLD_BOUNDS, WORLD_COLLIDERS } from '../../constants/gameConfig.js';

export const ZONE_IDS = ['greenhouse', 'village_garden', 'botanical_market', 'collection_garden'];

/**
 * Greenhouse colliders updated for Phase 8:
 * The old empty market stall at (+2.95, -4.70) is replaced by a smaller decorative
 * potted signpost corner so circulation around the workbench is even cleaner.
 */
export const GREENHOUSE_ZONE_COLLIDERS = WORLD_COLLIDERS.map((col) =>
  col.id === 'botanical-market'
    ? { id: 'market-sign-corner', minX: 2.55, maxX: 3.35, minZ: -4.95, maxZ: -4.45 }
    : col
);

export const VILLAGE_GARDEN_BOUNDS = {
  minX: -11.5,
  maxX: 11.5,
  minZ: -10.0,
  maxZ: 10.0,
};

export const VILLAGE_GARDEN_COLLIDERS = [
  // North-West: Exterior Greenhouse building footprint (door centered at X=-4.4, Z=-6.3)
  { id: 'ext-greenhouse', minX: -8.3, maxX: -0.5, minZ: -10.4, maxZ: -6.3 },
  // North-East: Exterior Botanical Market building footprint (door centered at X=+4.6, Z=-6.1)
  { id: 'ext-market', minX: 1.4, maxX: 7.8, minZ: -10.4, maxZ: -6.1 },
  // Central stone fountain basin (center X=0, Z=-0.2)
  { id: 'plaza-fountain', minX: -1.45, maxX: 1.45, minZ: -1.65, maxZ: 1.25 },
  // West & East artisanal garden benches
  { id: 'bench-west', minX: -5.2, maxX: -3.2, minZ: 0.15, maxZ: 1.05 },
  { id: 'bench-east', minX: 3.2, maxX: 5.2, minZ: 0.15, maxZ: 1.05 },
  // Directional wooden signpost north of the fountain
  { id: 'garden-signpost', minX: -0.55, maxX: 0.15, minZ: -3.7, maxZ: -3.1 },
  // Perimeter corner tree trunks inside fence line
  { id: 'garden-tree-sw', minX: -10.2, maxX: -9.0, minZ: 6.2, maxZ: 7.4 },
  { id: 'garden-tree-se', minX: 9.0, maxX: 10.2, minZ: 6.2, maxZ: 7.4 },
  { id: 'garden-tree-w', minX: -10.4, maxX: -9.2, minZ: -1.6, maxZ: -0.4 },
  { id: 'garden-tree-e', minX: 9.2, maxX: 10.4, minZ: -1.6, maxZ: -0.4 },
];

export const BOTANICAL_MARKET_BOUNDS = {
  minX: -4.4,
  maxX: 4.4,
  minZ: -4.8,
  maxZ: 4.8,
};

export const BOTANICAL_MARKET_COLLIDERS = [
  // Central artisanal display counter (Amelia stands behind at Z=-2.85)
  { id: 'market-counter', minX: -2.0, maxX: 2.0, minZ: -2.35, maxZ: -1.35 },
  // Left seed & pot shelving wall
  { id: 'market-shelf-left', minX: -4.5, maxX: -3.55, minZ: -2.4, maxZ: 2.2 },
  // Right paper rolls, ribbons & watering cans shelving wall
  { id: 'market-shelf-right', minX: 3.55, maxX: 4.5, minZ: -2.4, maxZ: 2.2 },
  // Back decorative wall & botanical worktable behind Amelia
  { id: 'market-back-wall', minX: -3.6, maxX: 3.6, minZ: -4.9, maxZ: -3.85 },
];

export const COLLECTION_GARDEN_BOUNDS = {
  minX: -7.2,
  maxX: 7.2,
  minZ: -7.2,
  maxZ: 7.2,
};

export const COLLECTION_GARDEN_COLLIDERS = [
  // West raised beds (Cosmos, Gypsophila, Iris, Dahlia)
  { id: 'col-bed-nw', minX: -5.2, maxX: -2.7, minZ: -3.9, maxZ: -0.9 },
  { id: 'col-bed-sw', minX: -5.2, maxX: -2.7, minZ: 0.7, maxZ: 3.7 },
  // East raised beds (Orchid, Forget-me-not, Midnight Rose)
  { id: 'col-bed-ne', minX: 2.7, maxX: 5.2, minZ: -3.9, maxZ: -0.9 },
  { id: 'col-bed-se', minX: 2.7, maxX: 5.2, minZ: 0.7, maxZ: 2.1 },
  // North ornamental Cherry Blossom tree planters & bench
  { id: 'col-cherry-w', minX: -2.9, maxX: -1.5, minZ: -6.0, maxZ: -4.6 },
  { id: 'col-cherry-e', minX: 1.5, maxX: 2.9, minZ: -6.0, maxZ: -4.6 },
  { id: 'col-bench-n', minX: -1.0, maxX: 1.0, minZ: -6.2, maxZ: -5.3 },
];

export const ZONE_CATALOG = {
  greenhouse: {
    id: 'greenhouse',
    name: 'Invernadero',
    subtitle: 'Tu florería artesanal en Petal Valley',
    bounds: WORLD_BOUNDS,
    colliders: GREENHOUSE_ZONE_COLLIDERS,
    cameraClamp: { x: 4.6, z: 6.4 },
    spawns: {
      default: { position: [0, 1.65, 5.6], rotationY: 0, dir2d: 'up' },
      from_garden: { position: [0, 1.65, 6.1], rotationY: 0, dir2d: 'up' },
    },
    exits: [
      {
        id: 'entrance-door',
        targetZone: 'village_garden',
        targetSpawn: 'from_greenhouse',
        prompt: 'Salir al jardín del valle',
      },
    ],
  },
  village_garden: {
    id: 'village_garden',
    name: 'Jardín del Valle',
    subtitle: 'Plaza soleada y caminos de piedra',
    bounds: VILLAGE_GARDEN_BOUNDS,
    colliders: VILLAGE_GARDEN_COLLIDERS,
    cameraClamp: { x: 8.8, z: 7.4 },
    spawns: {
      default: { position: [-4.4, 1.65, -4.8], rotationY: Math.PI, dir2d: 'down' },
      from_greenhouse: { position: [-4.4, 1.65, -4.8], rotationY: Math.PI, dir2d: 'down' },
      from_market: { position: [4.6, 1.65, -4.7], rotationY: Math.PI, dir2d: 'down' },
      from_collection: { position: [0, 1.65, 7.6], rotationY: 0, dir2d: 'up' },
    },
    exits: [
      {
        id: 'enter-greenhouse',
        targetZone: 'greenhouse',
        targetSpawn: 'from_garden',
        prompt: 'Entrar al Invernadero',
      },
      {
        id: 'enter-market',
        targetZone: 'botanical_market',
        targetSpawn: 'from_garden',
        prompt: 'Entrar al Mercado Botánico',
      },
      {
        id: 'enter-collection',
        targetZone: 'collection_garden',
        targetSpawn: 'from_garden',
        prompt: 'Entrar al Jardín de Colección',
      },
    ],
  },
  botanical_market: {
    id: 'botanical_market',
    name: 'Mercado Botánico',
    subtitle: 'Tienda artesanal de Amelia',
    bounds: BOTANICAL_MARKET_BOUNDS,
    colliders: BOTANICAL_MARKET_COLLIDERS,
    cameraClamp: { x: 2.2, z: 2.8 },
    spawns: {
      default: { position: [0, 1.65, 3.4], rotationY: 0, dir2d: 'up' },
      from_garden: { position: [0, 1.65, 3.4], rotationY: 0, dir2d: 'up' },
    },
    exits: [
      {
        id: 'exit-market',
        targetZone: 'village_garden',
        targetSpawn: 'from_market',
        prompt: 'Salir al jardín del valle',
      },
    ],
  },
  collection_garden: {
    id: 'collection_garden',
    name: 'Jardín de Colección',
    subtitle: 'Canteros botánicos y cerezos ornamentales',
    bounds: COLLECTION_GARDEN_BOUNDS,
    colliders: COLLECTION_GARDEN_COLLIDERS,
    cameraClamp: { x: 4.5, z: 4.8 },
    spawns: {
      default: { position: [0, 1.65, 5.6], rotationY: 0, dir2d: 'up' },
      from_garden: { position: [0, 1.65, 5.6], rotationY: 0, dir2d: 'up' },
    },
    exits: [
      {
        id: 'exit-collection',
        targetZone: 'village_garden',
        targetSpawn: 'from_collection',
        prompt: 'Volver al Jardín del Valle',
      },
    ],
  },
};

export function getZoneConfig(zoneId = 'greenhouse') {
  return ZONE_CATALOG[zoneId] || ZONE_CATALOG.greenhouse;
}

/**
 * Resolves a guaranteed safe zone + spawn point, falling back to the greenhouse
 * if a saved zone or spawn key is missing or invalid.
 */
export function resolveSafeZoneSpawn(zoneId, spawnKey = 'default') {
  const zone = ZONE_CATALOG[zoneId] || ZONE_CATALOG.greenhouse;
  const resolvedSpawnKey = zone.spawns[spawnKey] ? spawnKey : 'default';
  const spawn = zone.spawns[resolvedSpawnKey] || zone.spawns.default;
  return {
    zoneId: zone.id,
    zone,
    spawnKey: resolvedSpawnKey,
    spawn,
  };
}
