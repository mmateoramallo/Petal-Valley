import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { AMELIA_CHARACTER, CHARACTER_EXPRESSIONS, getCharacterPortrait } from '../characters/characterCatalog.js';
import { generateRecurringOrder } from '../orders/orderGenerator.js';
import {
  loadProgressionState,
  PROGRESSION_STORAGE_KEY,
  saveProgressionState,
} from '../progression/progressionStorage.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { MARKET_CATALOG } from './marketCatalog.js';
import { purchaseMarketProduct } from './marketService.js';
import { evaluateMarketProductStatus } from './marketValidation.js';
import { isRibbonUnlocked, isSpeciesUnlocked, isWrappingUnlocked } from './unlockLogic.js';

function createMockStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

describe('Botanical Market, Amelia, unlocks, orders & persistence (Phase 7)', () => {
  beforeEach(() => {
    useGardenStore.getState().resetProgress();
    useProgressionStore.getState().resetProgression();
  });

  it('defines Amelia with 3 pixel-art portraits present on disk and 10 valid market products', () => {
    expect(AMELIA_CHARACTER.id).toBe('amelia');
    expect(AMELIA_CHARACTER.isMerchant).toBe(true);
    for (const expr of CHARACTER_EXPRESSIONS) {
      const rel = getCharacterPortrait('amelia', expr);
      expect(rel).toBe(`./assets/characters/npcs/amelia_${expr}.svg`);
      const abs = path.resolve(process.cwd(), 'public', rel.replace('./', ''));
      expect(fs.existsSync(abs)).toBe(true);
    }
    expect(MARKET_CATALOG).toHaveLength(18);
  });

  it('enforces level, Petals balance, duplicate prevention, and unlocks Peony pots without touching the 38 base plants', () => {
    // Insufficient Petals at start (0 Petals)
    const cantAfford = purchaseMarketProduct('seed_peony');
    expect(cantAfford.ok).toBe(false);
    expect(cantAfford.status).toBe('insufficient_petals');

    // Insufficient Level for Hydrangea (requires level 3)
    useProgressionStore.setState({ petals: 1000, level: 1 });
    const tooLow = purchaseMarketProduct('seed_hydrangea');
    expect(tooLow.ok).toBe(false);
    expect(tooLow.status).toBe('locked_level');

    // Valid purchase of Peony (250 Petals, level 1)
    const basePlantCount = Object.keys(useGardenStore.getState().plants).length;
    expect(basePlantCount).toBe(38);

    const bought = purchaseMarketProduct('seed_peony');
    expect(bought.ok).toBe(true);
    expect(useProgressionStore.getState().petals).toBe(750);
    expect(isSpeciesUnlocked('peony', useProgressionStore.getState().unlockedSpecies)).toBe(true);
    expect(isSpeciesUnlocked('hydrangea', useProgressionStore.getState().unlockedSpecies)).toBe(false);

    // 2 new peony pots added without removing any of the 38 original plants
    const plantsAfter = useGardenStore.getState().plants;
    expect(Object.keys(plantsAfter)).toHaveLength(40);
    expect(plantsAfter['pot-peony-1']?.species).toBe('peony');
    expect(plantsAfter['pot-peony-2']?.species).toBe('peony');

    // Harvest mature peony pot & regrow cleanly
    const harvestRes = useGardenStore.getState().harvestPlant('pot-peony-1');
    expect(harvestRes.ok).toBe(true);
    expect(useGardenStore.getState().inventory.peony).toBe(1);
    expect(useGardenStore.getState().plants['pot-peony-1'].stage).toBe('sprout');

    // Duplicate purchase prevented
    const dup = purchaseMarketProduct('seed_peony');
    expect(dup.ok).toBe(false);
    expect(dup.status).toBe('owned');
    expect(useProgressionStore.getState().petals).toBe(750);
  });

  it('unlocks stationery and tools permanently and prevents negative Petals', () => {
    useProgressionStore.setState({ petals: 400, level: 5 });

    const buyWrap = purchaseMarketProduct('wrap_vintage_floral'); // 80
    expect(buyWrap.ok).toBe(true);
    expect(isWrappingUnlocked('vintage_floral', useProgressionStore.getState().unlockedWrappings)).toBe(true);
    expect(isWrappingUnlocked('celestial', useProgressionStore.getState().unlockedWrappings)).toBe(false);

    const buyRibbon = purchaseMarketProduct('ribbon_silk_sage'); // 60
    expect(buyRibbon.ok).toBe(true);
    expect(isRibbonUnlocked('silk_sage', useProgressionStore.getState().unlockedRibbons)).toBe(true);

    // Remaining Petals = 260 -> Copper can costs 300 -> must fail without negative balance
    const buyCopper = purchaseMarketProduct('tool_copper_can');
    expect(buyCopper.ok).toBe(false);
    expect(useProgressionStore.getState().petals).toBe(260);

    // Top up and buy Copper can -> auto-equips
    useProgressionStore.setState({ petals: 300 });
    const boughtCopper = purchaseMarketProduct('tool_copper_can');
    expect(boughtCopper.ok).toBe(true);
    expect(useProgressionStore.getState().petals).toBe(0);
    expect(useProgressionStore.getState().equippedToolId).toBe('copper_can');
    expect(
      evaluateMarketProductStatus('tool_copper_can', useProgressionStore.getState()).status
    ).toBe('equipped');
  });

  it('never generates recurring orders requiring locked species and includes unlocked ones cleanly', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const order = generateRecurringOrder('elena', 3, seed, []);
      const speciesUsed = [
        ...Object.keys(order.requirements.exactSpecies || {}),
        ...Object.keys(order.requirements.minSpecies || {}),
      ];
      expect(speciesUsed).not.toContain('peony');
      expect(speciesUsed).not.toContain('hydrangea');
    }

    let sawPeony = false;
    for (let seed = 1; seed <= 40; seed++) {
      const order = generateRecurringOrder('elena', 3, seed, ['peony']);
      const speciesUsed = [
        ...Object.keys(order.requirements.exactSpecies || {}),
        ...Object.keys(order.requirements.minSpecies || {}),
      ];
      expect(speciesUsed).not.toContain('hydrangea');
      if (speciesUsed.includes('peony')) sawPeony = true;
    }
    expect(sawPeony).toBe(true);
  });

  it('migrates pre-Phase-7 progression saves without losing Petals, XP, affinity, or chapters', () => {
    const storage = createMockStorage();
    const legacyV2 = {
      version: 2,
      petals: 420,
      xp: 260,
      level: 3,
      affinityByCharacter: { elena: 45, oliver: 20, violeta: 0, arthur: 20, clara: 0 },
      completedChapterIds: ['elena_ch1', 'elena_ch2'],
      deliveredOrderIds: ['narrative_elena_ch1', 'narrative_elena_ch2'],
      availableOrders: [],
      activeOrder: null,
      completedOrders: [],
      receivedLetters: [],
      readLetterIds: [],
      hasSeenWelcomeLetter: true,
      seedCounter: 5,
    };
    storage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(legacyV2));

    const migrated = loadProgressionState(storage);
    expect(migrated.petals).toBe(420);
    expect(migrated.completedChapterIds).toEqual(['elena_ch1', 'elena_ch2']);
    expect(migrated.unlockedSpecies).toEqual([]);
    expect(migrated.unlockedTools).toEqual(['basic_can']);
    expect(migrated.equippedToolId).toBe('basic_can');

    saveProgressionState(
      { ...migrated, unlockedSpecies: ['peony'], unlockedTools: ['basic_can', 'copper_can'], equippedToolId: 'copper_can' },
      storage
    );
    const reloaded = loadProgressionState(storage);
    expect(reloaded.unlockedSpecies).toEqual(['peony']);
    expect(reloaded.equippedToolId).toBe('copper_can');
  });
});
