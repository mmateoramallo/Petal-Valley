import {
  COLLECTION_POTS_CONFIG,
  FLOWER_SPECIES,
  GROWTH_STAGES,
  PLANTER_BEDS_CONFIG,
  UNLOCKABLE_POTS_CONFIG,
} from '../constants/gameConfig.js';

/**
 * Accessible 2D interaction stations.
 * Note: watering-can sits on its dedicated tool pedestal at x=4.18 (outside the x>=4.65 shelf collider)
 * so the player can walk right up to it without collision blockage.
 */
export const WORLD_INTERACT_POINTS = [
  { id: 'watering-can', x: 4.18, z: 2.25, radius: 1.65, type: 'watering-can' },
  { id: 'bouquet-workbench', x: 0, z: -4.7, radius: 1.9, type: 'bouquet' },
  { id: 'order-board', x: -2.95, z: -4.7, radius: 1.85, type: 'order-board' },
  { id: 'market-sign-corner', x: 2.95, z: -4.7, radius: 1.75, type: 'market-sign-corner' },
  { id: 'entrance-door', x: 0, z: 7.1, radius: 1.45, type: 'exit-to-garden' },
];

export const VILLAGE_GARDEN_INTERACT_POINTS = [
  {
    id: 'enter-greenhouse',
    x: -4.4,
    z: -6.1,
    radius: 2.1,
    type: 'enter-greenhouse',
    prompt: 'Entrar al Invernadero',
    subtitle: 'Tu florería y jardín interior',
  },
  {
    id: 'enter-market',
    x: 4.6,
    z: -5.9,
    radius: 2.1,
    type: 'enter-market',
    prompt: 'Entrar al Mercado Botánico',
    subtitle: 'Tienda artesanal de Amelia',
  },
  {
    id: 'garden-signpost',
    x: -0.2,
    z: -3.4,
    radius: 1.65,
    type: 'garden-signpost',
    prompt: 'Leer cartel del jardín',
    subtitle: 'Invernadero ↖ · Mercado Botánico ↗',
  },
  {
    id: 'enter-collection',
    x: 0,
    z: 9.2,
    radius: 2.0,
    type: 'enter-collection',
    prompt: 'Entrar al Jardín de Colección',
    subtitle: 'Cultivos especiales y cerezos ornamentales',
  },
];

export const COLLECTION_GARDEN_INTERACT_POINTS = [
  {
    id: 'exit-collection',
    x: 0,
    z: 6.9,
    radius: 2.0,
    type: 'exit-collection',
    prompt: 'Volver al Jardín del Valle',
    subtitle: 'Regresar a la plaza central',
  },
];

export const BOTANICAL_MARKET_INTERACT_POINTS = [
  {
    id: 'npc-amelia',
    x: 0,
    z: -1.85,
    radius: 2.15,
    type: 'npc-amelia',
    prompt: 'Hablar con Amelia',
    subtitle: 'Comerciante botánica',
  },
  {
    id: 'market-shelf-catalog',
    x: -3.5,
    z: -0.1,
    radius: 1.7,
    type: 'open-market',
    prompt: 'Ver catálogo del mercado',
    subtitle: 'Semillas, herramientas y papelería',
  },
  {
    id: 'exit-market',
    x: 0,
    z: 4.5,
    radius: 1.7,
    type: 'exit-to-garden-from-market',
    prompt: 'Salir al jardín del valle',
    subtitle: 'Regresar a la plaza exterior',
  },
];

function buildPlantPrompt(plant, species, stateFlags) {
  const info = FLOWER_SPECIES[species] || FLOWER_SPECIES.rose;
  const stageMeta = GROWTH_STAGES[plant?.stage || 'sprout'];

  let prompt = `${info.shortName} (${stageMeta.label})`;
  if (plant?.stage === 'mature') {
    prompt = `Recolectar ${info.shortName}`;
  } else if (plant?.isWatered) {
    prompt = `${info.shortName} (Regada)`;
  } else if (stateFlags.isWateringCanEquipped) {
    prompt = `Regar ${info.shortName}`;
  }
  return { prompt, subtitle: stageMeta.label };
}

function getFacingVector(dir) {
  if (dir === 'left') return { fx: -1, fz: 0 };
  if (dir === 'right') return { fx: 1, fz: 0 };
  if (dir === 'up') return { fx: 0, fz: -1 };
  return { fx: 0, fz: 1 };
}

/**
 * Finds the nearest interactive entity around the player's (x, z) world position,
 * giving a gentle alignment bonus to objects in the direction the player is facing.
 */
export function findNearestInteractable2D(
  playerPos,
  plants,
  stateFlags = {},
  zoneId = 'greenhouse',
  dynamicInteractables = []
) {
  let best = null;
  let bestScore = Infinity;

  if (zoneId === 'village_garden' || zoneId === 'botanical_market') {
    const pts =
      zoneId === 'village_garden'
        ? [...VILLAGE_GARDEN_INTERACT_POINTS, ...dynamicInteractables]
        : [...BOTANICAL_MARKET_INTERACT_POINTS, ...dynamicInteractables];
    for (const pt of pts) {
      const dist = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
      if (dist <= pt.radius && dist < bestScore) {
        bestScore = dist;
        best = { ...pt };
      }
    }
    return best;
  }

  if (zoneId === 'collection_garden') {
    for (const pt of COLLECTION_GARDEN_INTERACT_POINTS) {
      const dist = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
      if (dist <= pt.radius && dist < bestScore) {
        bestScore = dist;
        best = { ...pt };
      }
    }
    for (const pot of COLLECTION_POTS_CONFIG) {
      const wx = pot.position[0];
      const wz = pot.position[2];
      const dist = Math.hypot(playerPos.x - wx, playerPos.z - wz);
      if (dist <= 1.85 && dist < bestScore) {
        bestScore = dist;
        const plant = plants[pot.id];
        if (plant) {
          const { prompt, subtitle } = buildPlantPrompt(plant, pot.species, stateFlags);
          best = { id: pot.id, species: pot.species, type: 'plant', x: wx, z: wz, prompt, subtitle };
        } else {
          const info = FLOWER_SPECIES[pot.species];
          best = {
            id: `locked-${pot.id}`,
            species: pot.species,
            type: 'locked-collection-pot',
            x: wx,
            z: wz,
            prompt: `Espacio reservado (${info?.shortName || pot.species})`,
            subtitle: 'Disponible en el Mercado Botánico de Amelia',
          };
        }
      }
    }
    return best;
  }

  const { fx, fz } = getFacingVector(playerPos.dir || 'down');

  for (const bed of PLANTER_BEDS_CONFIG) {
    for (const f of bed.flowers) {
      const wx = bed.position[0] + f.x;
      const wz = bed.position[2] + f.z;
      const dx = wx - playerPos.x;
      const dz = wz - playerPos.z;
      const dist = Math.hypot(dx, dz);

      if (dist <= 1.78) {
        const norm = dist > 0.001 ? 1 / dist : 0;
        const dot = (dx * fx + dz * fz) * norm; // -1..+1
        // Prefer targets the character is facing (up to 0.28m effective bonus)
        const score = dist - Math.max(0, dot) * 0.28;

        if (score < bestScore) {
          bestScore = score;
          const plant = plants[f.id];
          const { prompt, subtitle } = buildPlantPrompt(plant, f.species, stateFlags);
          best = {
            id: f.id,
            species: f.species,
            type: 'plant',
            x: wx,
            z: wz,
            prompt,
            subtitle,
          };
        }
      }
    }
  }

  // Check unlocked ceramic flower pots (Peony / Hydrangea)
  for (const pot of UNLOCKABLE_POTS_CONFIG) {
    const plant = plants[pot.id];
    if (!plant) continue;
    const wx = pot.position[0];
    const wz = pot.position[2];
    const dx = wx - playerPos.x;
    const dz = wz - playerPos.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= 1.78) {
      const norm = dist > 0.001 ? 1 / dist : 0;
      const dot = (dx * fx + dz * fz) * norm;
      const score = dist - Math.max(0, dot) * 0.28;
      if (score < bestScore) {
        bestScore = score;
        const { prompt, subtitle } = buildPlantPrompt(plant, pot.species, stateFlags);
        best = {
          id: pot.id,
          species: pot.species,
          type: 'plant',
          x: wx,
          z: wz,
          prompt,
          subtitle,
        };
      }
    }
  }

  for (const pt of WORLD_INTERACT_POINTS) {
    const dist = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
    if (dist <= pt.radius && dist - 0.1 < bestScore) {
      bestScore = dist - 0.1;
      if (pt.type === 'watering-can') {
        best = {
          ...pt,
          prompt: stateFlags.wateringCanOwned ? 'Dejar regadera' : 'Recoger regadera',
          subtitle: 'Estación de riego',
        };
      } else if (pt.type === 'bouquet') {
        best = {
          ...pt,
          prompt: 'Preparar ramo',
          subtitle: 'Taller de creación de ramos',
        };
      } else if (pt.type === 'order-board') {
        best = {
          ...pt,
          prompt: 'Leer Cartas del valle',
          subtitle: 'Tablón de encargos florales',
        };
      } else if (pt.type === 'market-sign-corner') {
        best = {
          ...pt,
          prompt: 'Leer cartel del mercado',
          subtitle: 'Dirección al Mercado Botánico de Amelia',
        };
      } else {
        best = {
          ...pt,
          prompt: 'Salir al jardín del valle',
          subtitle: 'Jardín exterior y Mercado Botánico',
        };
      }
    }
  }

  return best;
}

/**
 * Direct tap/click hit-test in 2D world coordinates so tapping a specific
 * nearby flower or station selects that exact target.
 */
export function findTappedInteractable2D(
  tapWorldPos,
  playerPos,
  plants,
  stateFlags = {},
  zoneId = 'greenhouse',
  dynamicInteractables = []
) {
  if (zoneId === 'village_garden' || zoneId === 'botanical_market') {
    const pts =
      zoneId === 'village_garden'
        ? [...VILLAGE_GARDEN_INTERACT_POINTS, ...dynamicInteractables]
        : [...BOTANICAL_MARKET_INTERACT_POINTS, ...dynamicInteractables];
    for (const pt of pts) {
      const tapDist = Math.hypot(tapWorldPos.x - pt.x, tapWorldPos.z - pt.z);
      const playerDist = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
      if (tapDist < 1.35 && playerDist <= pt.radius + 0.75) {
        return { ...pt };
      }
    }
    return null;
  }

  if (zoneId === 'collection_garden') {
    for (const pt of COLLECTION_GARDEN_INTERACT_POINTS) {
      const tapDist = Math.hypot(tapWorldPos.x - pt.x, tapWorldPos.z - pt.z);
      const playerDist = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
      if (tapDist < 1.35 && playerDist <= pt.radius + 0.75) {
        return { ...pt };
      }
    }
    for (const pot of COLLECTION_POTS_CONFIG) {
      const wx = pot.position[0];
      const wz = pot.position[2];
      const tapDist = Math.hypot(tapWorldPos.x - wx, tapWorldPos.z - wz);
      const playerDist = Math.hypot(playerPos.x - wx, playerPos.z - wz);
      if (tapDist < 0.75 && playerDist <= 2.2) {
        const plant = plants[pot.id];
        if (plant) {
          const { prompt, subtitle } = buildPlantPrompt(plant, pot.species, stateFlags);
          return { id: pot.id, species: pot.species, type: 'plant', x: wx, z: wz, prompt, subtitle };
        }
        const info = FLOWER_SPECIES[pot.species];
        return {
          id: `locked-${pot.id}`,
          species: pot.species,
          type: 'locked-collection-pot',
          x: wx,
          z: wz,
          prompt: `Espacio reservado (${info?.shortName || pot.species})`,
          subtitle: 'Disponible en el Mercado Botánico de Amelia',
        };
      }
    }
    return null;
  }

  let tapped = null;
  let bestTapDist = 0.65; // Max tap tolerance around object center

  for (const bed of PLANTER_BEDS_CONFIG) {
    for (const f of bed.flowers) {
      const wx = bed.position[0] + f.x;
      const wz = bed.position[2] + f.z;
      const tapDist = Math.hypot(tapWorldPos.x - wx, tapWorldPos.z - wz);
      const playerDist = Math.hypot(playerPos.x - wx, playerPos.z - wz);

      if (tapDist < bestTapDist && playerDist <= 2.2) {
        bestTapDist = tapDist;
        const plant = plants[f.id];
        const { prompt, subtitle } = buildPlantPrompt(plant, f.species, stateFlags);
        tapped = {
          id: f.id,
          species: f.species,
          type: 'plant',
          x: wx,
          z: wz,
          prompt,
          subtitle,
        };
      }
    }
  }

  for (const pot of UNLOCKABLE_POTS_CONFIG) {
    const plant = plants[pot.id];
    if (!plant) continue;
    const wx = pot.position[0];
    const wz = pot.position[2];
    const tapDist = Math.hypot(tapWorldPos.x - wx, tapWorldPos.z - wz);
    const playerDist = Math.hypot(playerPos.x - wx, playerPos.z - wz);
    if (tapDist < bestTapDist && playerDist <= 2.2) {
      bestTapDist = tapDist;
      const { prompt, subtitle } = buildPlantPrompt(plant, pot.species, stateFlags);
      tapped = {
        id: pot.id,
        species: pot.species,
        type: 'plant',
        x: wx,
        z: wz,
        prompt,
        subtitle,
      };
    }
  }

  for (const pt of WORLD_INTERACT_POINTS) {
    const tapDist = Math.hypot(tapWorldPos.x - pt.x, tapWorldPos.z - pt.z);
    const playerDist = Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z);
    if (tapDist < 0.95 && playerDist <= pt.radius + 0.5) {
      if (pt.type === 'watering-can') {
        return {
          ...pt,
          prompt: stateFlags.wateringCanOwned ? 'Dejar regadera' : 'Recoger regadera',
          subtitle: 'Estación de riego',
        };
      }
      if (pt.type === 'bouquet') {
        return {
          ...pt,
          prompt: 'Preparar ramo',
          subtitle: 'Taller de creación de ramos',
        };
      }
      if (pt.type === 'order-board') {
        return {
          ...pt,
          prompt: 'Leer Cartas del valle',
          subtitle: 'Tablón de encargos florales',
        };
      }
      if (pt.type === 'market-sign-corner') {
        return {
          ...pt,
          prompt: 'Leer cartel del mercado',
          subtitle: 'Dirección al Mercado Botánico de Amelia',
        };
      }
      return {
        ...pt,
        prompt: 'Salir al jardín del valle',
        subtitle: 'Jardín exterior y Mercado Botánico',
      };
    }
  }

  return tapped;
}
