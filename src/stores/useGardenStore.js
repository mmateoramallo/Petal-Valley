import { create } from 'zustand';
import {
  canHarvestPlant,
  canWaterPlant,
  computePlantStage,
  createInitialInventory,
  createInitialPlants,
  resetPlantAfterHarvest,
  waterPlantState,
} from '../features/gardening/gardeningLogic.js';
import {
  clearSavedState,
  loadSavedState,
  saveGameState,
} from '../features/inventory/storage.js';

function loadInitialGarden() {
  const saved = loadSavedState();
  if (saved) {
    return {
      plants: saved.plants,
      inventory: saved.inventory,
    };
  }
  return {
    plants: createInitialPlants(),
    inventory: createInitialInventory(),
  };
}

const initial = loadInitialGarden();

export const useGardenStore = create((set, get) => ({
  plants: initial.plants,
  inventory: initial.inventory,

  waterPlant: (plantId, isWateringCanEquipped, nowMs = Date.now()) => {
    const { plants, inventory } = get();
    const plant = plants[plantId];
    const check = canWaterPlant(plant, isWateringCanEquipped);
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }

    const updatedPlant = waterPlantState(plant, nowMs);
    const nextPlants = { ...plants, [plantId]: updatedPlant };
    set({ plants: nextPlants });
    saveGameState({ plants: nextPlants, inventory });
    return { ok: true, plant: updatedPlant };
  },

  harvestPlant: (plantId) => {
    const { plants, inventory } = get();
    const plant = plants[plantId];
    const check = canHarvestPlant(plant);
    if (!check.ok) {
      return { ok: false, reason: check.reason };
    }

    const species = plant.species;
    const nextInventory = {
      ...inventory,
      [species]: (inventory[species] || 0) + 1,
    };
    const nextPlants = {
      ...plants,
      [plantId]: resetPlantAfterHarvest(plant),
    };

    set({ plants: nextPlants, inventory: nextInventory });
    saveGameState({ plants: nextPlants, inventory: nextInventory });
    return { ok: true, species, newCount: nextInventory[species] };
  },

  tickGrowth: (nowMs = Date.now()) => {
    const { plants, inventory } = get();
    let changed = false;
    const nextPlants = { ...plants };

    for (const [id, plant] of Object.entries(plants)) {
      if (!plant.isWatered || plant.stage === 'mature') continue;
      const computed = computePlantStage(plant, nowMs);
      if (computed !== plant.stage) {
        changed = true;
        nextPlants[id] = {
          ...plant,
          stage: computed,
          isHarvestable: computed === 'mature',
        };
      }
    }

    if (changed) {
      set({ plants: nextPlants });
      // Persist only when a plant reaches maturity so we don't spam storage
      const anyNewlyMature = Object.values(nextPlants).some(
        (p, idx) => p.stage === 'mature' && Object.values(plants)[idx]?.stage !== 'mature'
      );
      if (anyNewlyMature) {
        saveGameState({ plants: nextPlants, inventory });
      }
    }
  },

  consumeFlowersForBouquet: (flowersList) => {
    const { inventory, plants } = get();
    // Validate stock first
    for (const item of flowersList) {
      if (!item || item.quantity <= 0) continue;
      if ((inventory[item.type] || 0) < item.quantity) {
        return { ok: false, reason: 'No hay suficientes flores en el inventario.' };
      }
    }

    const nextInventory = { ...inventory };
    for (const item of flowersList) {
      if (!item || item.quantity <= 0) continue;
      nextInventory[item.type] = Math.max(0, (nextInventory[item.type] || 0) - item.quantity);
    }

    set({ inventory: nextInventory });
    saveGameState({ plants, inventory: nextInventory });
    return { ok: true, inventory: nextInventory };
  },

  resetProgress: () => {
    clearSavedState();
    const freshPlants = createInitialPlants();
    const freshInventory = createInitialInventory();
    set({ plants: freshPlants, inventory: freshInventory });
  },
}));
