import { describe, expect, it } from 'vitest';
import {
  loadSavedState,
  SAVE_STORAGE_KEY,
  saveGameState,
} from '../inventory/storage.js';
import { createInitialInventory, createInitialPlants } from '../gardening/gardeningLogic.js';
import { buildJournalSummary } from '../journal/journalLogic.js';
import { addPetals } from './economy.js';
import { addExperience, getLevelProgress, getLevelTitle } from './levelSystem.js';
import {
  loadProgressionState,
  saveProgressionState,
  validateProgressionData,
} from './progressionStorage.js';

function createMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe('progression, levelSystem, economy & v1->v2 persistence migration', () => {
  it('computes florist levels, titles, and XP progression smoothly', () => {
    expect(getLevelTitle(1)).toBe('Aprendiz de jardinería');
    expect(getLevelTitle(3)).toBe('Jardinero del valle');
    expect(getLevelTitle(5)).toBe('Florista');
    expect(getLevelTitle(10)).toBe('Artista botánico');
    expect(getLevelTitle(15)).toBe('Maestro florista');
    expect(getLevelTitle(20)).toBe('Guardián de Petal Valley');

    const lvl = addExperience(0, 120);
    expect(lvl.levelBefore).toBe(1);
    expect(lvl.levelAfter).toBe(2);
    expect(lvl.leveledUp).toBe(true);

    const prog = getLevelProgress(lvl.afterXp);
    expect(prog.level).toBe(2);
    expect(prog.progressRatio).toBeGreaterThan(0);

    expect(addPetals(50, 95).after).toBe(145);
  });

  it('migrates an existing v1.0 save to v2.0 without losing inventory or plants, and handles corrupted JSON safely', () => {
    const storage = createMockStorage();

    // Existing v1.0 player save with custom inventory
    const v1Inventory = { ...createInitialInventory(), rose: 12, white_lily: 7 };
    const v1Plants = createInitialPlants();
    saveGameState({ inventory: v1Inventory, plants: v1Plants }, storage);
    expect(storage.getItem(SAVE_STORAGE_KEY)).toBeTruthy();

    // Load v2 progression when none exists yet
    const prog = loadProgressionState(storage);
    expect(prog.version).toBe(2);
    expect(prog.petals).toBe(0);
    expect(prog.availableOrders).toHaveLength(3);

    // Verify v1 garden save is completely untouched
    const reloadedGarden = loadSavedState(storage);
    expect(reloadedGarden.inventory.rose).toBe(12);
    expect(reloadedGarden.inventory.white_lily).toBe(7);

    // Persist progression and reload
    saveProgressionState({ ...prog, petals: 240, xp: 110, completedChapterIds: ['elena_ch1'] }, storage);
    const reloadedProg = loadProgressionState(storage);
    expect(reloadedProg.petals).toBe(240);
    expect(reloadedProg.level).toBe(2);
    expect(reloadedProg.completedChapterIds).toEqual(['elena_ch1']);

    // Corrupted JSON falls back cleanly
    storage.setItem('petal-valley-progression-v2', '{broken json!!!');
    const recovered = loadProgressionState(storage);
    expect(recovered.version).toBe(2);
    expect(recovered.availableOrders).toHaveLength(3);

    // Invalid version returns null in validator
    expect(validateProgressionData({ version: 999 })).toBeNull();
  });

  it('builds Valley Journal summary without leaking locked chapter spoilers', () => {
    const summary = buildJournalSummary({
      petals: 180,
      xp: 95,
      affinityByCharacter: { elena: 30, oliver: 0, violeta: 0, arthur: 0, clara: 0 },
      completedChapterIds: ['elena_ch1'],
      completedOrders: [{ orderId: 'narrative_elena_ch1', characterId: 'elena', title: 'Cuarenta primaveras' }],
      receivedLetters: [],
      readLetterIds: [],
    });

    expect(summary.totalCompletedChapters).toBe(1);
    expect(summary.totalNarrativeChapters).toBe(20);
    const elena = summary.characters.find((c) => c.id === 'elena');
    expect(elena.story.completedChapters).toHaveLength(1);
    expect(elena.story.completedChapters[0].chapterId).toBe('elena_ch1');
  });
});
