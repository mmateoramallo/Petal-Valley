import {
  FLOWER_SPECIES,
  GROWTH_STAGES,
  UNLOCKABLE_POTS_CONFIG,
} from '../../constants/gameConfig.js';
import {
  createInitialInventory,
  createInitialPlants,
  createUnlockedPotPlants,
} from '../gardening/gardeningLogic.js';

export const SAVE_STORAGE_KEY = 'petal-valley-save-v1';
export const SAVE_VERSION = 1;

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

/**
 * Validates and sanitizes parsed save data, falling back safely if corrupted.
 */
export function validateSaveData(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== SAVE_VERSION) {
    return null;
  }

  const baseInventory = createInitialInventory();
  if (raw.inventory && typeof raw.inventory === 'object') {
    for (const species of Object.keys(FLOWER_SPECIES)) {
      const val = raw.inventory[species];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        baseInventory[species] = Math.min(999, Math.floor(val));
      }
    }
  }

  const basePlants = createInitialPlants();
  const allPotDefaults = createUnlockedPotPlants(
    UNLOCKABLE_POTS_CONFIG.map((p) => p.species)
  );

  if (raw.plants && typeof raw.plants === 'object') {
    for (const [id, defaultPlant] of Object.entries(basePlants)) {
      const saved = raw.plants[id];
      if (!saved || typeof saved !== 'object') continue;

      const validStage = GROWTH_STAGES[saved.stage] ? saved.stage : defaultPlant.stage;
      const isWatered = Boolean(saved.isWatered);
      const wateredAt =
        typeof saved.wateredAt === 'number' && Number.isFinite(saved.wateredAt)
          ? saved.wateredAt
          : null;

      basePlants[id] = {
        ...defaultPlant,
        stage: validStage,
        isWatered,
        wateredAt,
        moisture:
          typeof saved.moisture === 'number' && Number.isFinite(saved.moisture)
            ? Math.max(0, Math.min(100, saved.moisture))
            : defaultPlant.moisture,
        isHarvestable: validStage === 'mature',
      };
    }

    // Preserve any unlocked pot plants stored in the save file
    for (const [potId, defaultPot] of Object.entries(allPotDefaults)) {
      const saved = raw.plants[potId];
      if (!saved || typeof saved !== 'object') continue;
      const validStage = GROWTH_STAGES[saved.stage] ? saved.stage : defaultPot.stage;
      const isWatered = Boolean(saved.isWatered);
      const wateredAt =
        typeof saved.wateredAt === 'number' && Number.isFinite(saved.wateredAt)
          ? saved.wateredAt
          : null;
      basePlants[potId] = {
        ...defaultPot,
        stage: validStage,
        isWatered,
        wateredAt,
        moisture:
          typeof saved.moisture === 'number' && Number.isFinite(saved.moisture)
            ? Math.max(0, Math.min(100, saved.moisture))
            : defaultPot.moisture,
        isHarvestable: validStage === 'mature',
      };
    }
  }

  return {
    version: SAVE_VERSION,
    inventory: baseInventory,
    plants: basePlants,
  };
}

export function loadSavedState(customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) return null;

  try {
    const rawText = storage.getItem(SAVE_STORAGE_KEY);
    if (!rawText) return null;
    const parsed = JSON.parse(rawText);
    return validateSaveData(parsed);
  } catch {
    return null;
  }
}

export function saveGameState(data, customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) return false;

  try {
    const payload = {
      version: SAVE_VERSION,
      inventory: data.inventory,
      plants: data.plants,
    };
    storage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedState(customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) return false;

  try {
    storage.removeItem(SAVE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
