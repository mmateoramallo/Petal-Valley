import { describe, expect, it } from 'vitest';
import {
  clearSavedState,
  loadSavedState,
  SAVE_STORAGE_KEY,
  saveGameState,
  validateSaveData,
} from './storage.js';
import { createInitialInventory, createInitialPlants } from '../gardening/gardeningLogic.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe('inventory storage persistence', () => {
  it('saves and restores valid inventory and plant state', () => {
    const storage = createMemoryStorage();
    const inventory = { ...createInitialInventory(), rose: 4, tulip: 2 };
    const plants = createInitialPlants();

    expect(saveGameState({ inventory, plants }, storage)).toBe(true);
    const loaded = loadSavedState(storage);
    expect(loaded).not.toBeNull();
    expect(loaded.inventory.rose).toBe(4);
    expect(loaded.inventory.tulip).toBe(2);
  });

  it('recovers safely from corrupted JSON or incompatible version', () => {
    const storage = createMemoryStorage();
    storage.setItem(SAVE_STORAGE_KEY, '{broken-json');
    expect(loadSavedState(storage)).toBeNull();

    expect(validateSaveData({ version: 999, inventory: {} })).toBeNull();
  });

  it('clears saved state', () => {
    const storage = createMemoryStorage();
    saveGameState({ inventory: createInitialInventory(), plants: createInitialPlants() }, storage);
    clearSavedState(storage);
    expect(loadSavedState(storage)).toBeNull();
  });

  it('migrates legacy save data preserving existing flowers and adding red_spider_lily safely', () => {
    const legacy = {
      version: 1,
      inventory: { rose: 7, tulip: 3, daisy: 2, sunflower: 1, lavender: 4 },
      plants: {
        'pl1-f1': { stage: 'sprout', isWatered: false, wateredAt: null, moisture: 15 },
      },
    };
    const migrated = validateSaveData(legacy);
    expect(migrated).not.toBeNull();
    expect(migrated.inventory.rose).toBe(7);
    expect(migrated.inventory.red_spider_lily).toBe(0);
    expect(migrated.inventory.chrysanthemum).toBe(0);
    expect(migrated.inventory.white_lily).toBe(0);
    expect(migrated.plants['pl2-f5'].species).toBe('red_spider_lily');
    expect(migrated.plants['pl1-f5'].species).toBe('chrysanthemum');
    expect(migrated.plants['pr1-f5'].species).toBe('white_lily');
  });
});
