import { FLOWER_SPECIES, GROWTH_STAGES, PLANTER_BEDS_CONFIG } from '../constants/gameConfig.js';

/**
 * Accessible 2D interaction stations.
 * Note: watering-can sits on its dedicated tool pedestal at x=4.18 (outside the x>=4.65 shelf collider)
 * so the player can walk right up to it without collision blockage.
 */
export const WORLD_INTERACT_POINTS = [
  { id: 'watering-can', x: 4.18, z: 2.25, radius: 1.65, type: 'watering-can' },
  { id: 'bouquet-workbench', x: 0, z: -4.7, radius: 1.9, type: 'bouquet' },
  { id: 'order-board', x: -2.95, z: -4.7, radius: 1.85, type: 'order-board' },
  { id: 'entrance-door', x: 0, z: 7.1, radius: 1.45, type: 'door' },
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
export function findNearestInteractable2D(playerPos, plants, stateFlags = {}) {
  let best = null;
  let bestScore = Infinity;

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
      } else {
        best = {
          ...pt,
          prompt: 'Observar puerta',
          subtitle: 'Salida hacia Petal Valley',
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
export function findTappedInteractable2D(tapWorldPos, playerPos, plants, stateFlags = {}) {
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
      return {
        ...pt,
        prompt: 'Observar puerta',
        subtitle: 'Salida hacia Petal Valley',
      };
    }
  }

  return tapped;
}
