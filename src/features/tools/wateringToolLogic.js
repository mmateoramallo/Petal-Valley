import {
  COLLECTION_POTS_CONFIG,
  PLANTER_BEDS_CONFIG,
  UNLOCKABLE_POTS_CONFIG,
} from '../../constants/gameConfig.js';
import { canWaterPlant } from '../gardening/gardeningLogic.js';
import { getWateringTool } from './toolCatalog.js';

/**
 * Construye el mapa de posiciones mundiales (x, z, groupId) de todas las plantas
 * (38 originales en los 6 canteros + 4 macetas desbloqueables).
 */
export function buildPlantPositionsMap() {
  const map = {};
  for (const bed of PLANTER_BEDS_CONFIG) {
    for (const f of bed.flowers) {
      map[f.id] = {
        id: f.id,
        x: bed.position[0] + f.x,
        z: bed.position[2] + f.z,
        bedId: bed.id,
      };
    }
  }
  for (const pot of UNLOCKABLE_POTS_CONFIG) {
    map[pot.id] = {
      id: pot.id,
      x: pot.position[0],
      z: pot.position[2],
      bedId: `pots-${pot.species}`,
    };
  }
  for (const pot of COLLECTION_POTS_CONFIG) {
    map[pot.id] = {
      id: pot.id,
      x: pot.position[0],
      z: pot.position[2],
      bedId: `collection-${pot.species}`,
    };
  }
  return map;
}

const PLANT_POSITIONS = buildPlantPositionsMap();

export function getPlantWorldPosition(plantId) {
  return PLANT_POSITIONS[plantId] || null;
}

/**
 * Selecciona qué plantas deben regarse en una sola acción según la regadera equipada.
 * Reglas compartidas 100% entre 2D y 3D:
 * - Riega primero la planta principal seleccionada.
 * - Solo incluye plantas elegibles (no maduras, aún sin regar) dentro del radio de la herramienta.
 * - No salta obstáculos entre lados opuestos del pasillo central (mismo grupo/cantero o macetas vecinas).
 * - Nunca recolecta flores automáticamente.
 */
export function selectPlantsForWatering(
  primaryPlantId,
  plants = {},
  toolId = 'basic_can',
  isWateringCanEquipped = true
) {
  const primaryPlant = plants[primaryPlantId];
  const check = canWaterPlant(primaryPlant, isWateringCanEquipped);
  if (!check.ok) {
    return { ok: false, reason: check.reason, targetIds: [] };
  }

  const tool = getWateringTool(toolId);
  if (tool.maxTargets <= 1 || tool.radius <= 0) {
    return { ok: true, targetIds: [primaryPlantId], tool };
  }

  const origin = PLANT_POSITIONS[primaryPlantId];
  if (!origin) {
    return { ok: true, targetIds: [primaryPlantId], tool };
  }

  const candidates = [];
  for (const [id, plant] of Object.entries(plants)) {
    if (id === primaryPlantId) continue;
    if (!canWaterPlant(plant, true).ok) continue;

    const pos = PLANT_POSITIONS[id];
    if (!pos) continue;

    // Prevent watering across the central aisle or through walls/obstacles:
    // keep multi-watering on the same side of the greenhouse (same X sign).
    if (Math.sign(pos.x) !== Math.sign(origin.x)) continue;

    const dist = Math.hypot(pos.x - origin.x, pos.z - origin.z);
    if (dist <= tool.radius) {
      candidates.push({ id, dist });
    }
  }

  candidates.sort((a, b) => a.dist - b.dist);
  const extraIds = candidates.slice(0, tool.maxTargets - 1).map((c) => c.id);

  return {
    ok: true,
    targetIds: [primaryPlantId, ...extraIds],
    tool,
  };
}
