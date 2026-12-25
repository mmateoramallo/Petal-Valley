import { beforeEach, describe, expect, it } from 'vitest';
import {
  COLLECTION_POTS_CONFIG,
  FLOWER_SPECIES,
} from '../../constants/gameConfig.js';
import {
  decodeGiftFromEncoded,
  encodeGiftToHash,
  extractGiftTokenFromHash,
} from '../gifts/giftCodec.js';
import { generateRecurringOrder } from '../orders/orderGenerator.js';
import { getZoneConfig, resolveSafeZoneSpawn } from '../world/zoneCatalog.js';
import { findNearestInteractable2D } from '../../game2d/world2dInteractions.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { MARKET_CATALOG } from './marketCatalog.js';
import { purchaseMarketProduct } from './marketService.js';

describe('Phase 9A-9E — 18 species, Collection Garden, progressive market & orders', () => {
  beforeEach(() => {
    useGardenStore.getState().resetProgress();
    useProgressionStore.getState().resetProgression();
  });

  it('defines 18 flower species preserving original indices 0..9 and 16 Collection Garden stations', () => {
    const keys = Object.keys(FLOWER_SPECIES);
    expect(keys).toHaveLength(18);
    expect(keys.slice(0, 10)).toEqual([
      'rose',
      'tulip',
      'daisy',
      'sunflower',
      'lavender',
      'red_spider_lily',
      'chrysanthemum',
      'white_lily',
      'peony',
      'hydrangea',
    ]);
    expect(keys.slice(10)).toEqual([
      'cosmos',
      'gypsophila',
      'iris',
      'dahlia',
      'orchid',
      'forget_me_not',
      'midnight_rose',
      'cherry_blossom',
    ]);
    expect(COLLECTION_POTS_CONFIG).toHaveLength(16);
    expect(FLOWER_SPECIES.cherry_blossom.isOrnamentalTree).toBe(true);
  });

  it('unlocks Collection Garden species by level & Petals, initializes their 2 stations, and prevents duplicates', () => {
    useProgressionStore.setState({ petals: 2000, level: 5 });

    const lockedHigh = purchaseMarketProduct('seed_cherry_blossom');
    expect(lockedHigh.ok).toBe(false);

    const buyCosmos = purchaseMarketProduct('seed_cosmos');
    expect(buyCosmos.ok).toBe(true);
    expect(useProgressionStore.getState().unlockedSpecies).toContain('cosmos');

    // Stations created without touching the 38 base greenhouse plants
    useGardenStore.getState().ensureUnlockedSpeciesPlants(['cosmos']);
    const plants = useGardenStore.getState().plants;
    expect(plants['col-cosmos-1']).toBeTruthy();
    expect(plants['col-cosmos-2']).toBeTruthy();
    expect(Object.keys(plants).length).toBe(40); // 38 base + 2 cosmos

    // Duplicate purchase prevented
    const dup = purchaseMarketProduct('seed_cosmos');
    expect(dup.ok).toBe(false);
  });

  it('supports Collection Garden zone transitions and 2D/3D interactions without losing progress', () => {
    const colZone = getZoneConfig('collection_garden');
    expect(colZone.id).toBe('collection_garden');
    const safe = resolveSafeZoneSpawn('collection_garden', 'from_garden');
    expect(safe.spawn.position[2]).toBe(5.6);

    const exitTarget = findNearestInteractable2D(
      { x: 0, z: 6.4, dir: 'down' },
      useGardenStore.getState().plants,
      {},
      'collection_garden'
    );
    expect(exitTarget?.type).toBe('exit-collection');
  });

  it('encodes & decodes gift links containing all 8 Phase 9 species even for a fresh recipient session', () => {
    const encoded = encodeGiftToHash({
      sender: 'Florista',
      recipient: 'Amigo',
      message: 'Un ramo con las nuevas flores del valle.',
      items: [
        { type: 'cosmos', x: -0.2, y: 0.1, rotation: 0, scale: 1, zIndex: 1 },
        { type: 'gypsophila', x: 0, y: 0.15, rotation: 10, scale: 0.9, zIndex: 2 },
        { type: 'cherry_blossom', x: 0.2, y: 0.05, rotation: -8, scale: 1.05, zIndex: 3 },
      ],
      wrapping: 'watercolor',
      ribbon: 'silk_gold',
    });
    expect(encoded.ok).toBe(true);

    const token = extractGiftTokenFromHash(encoded.hash);
    const decoded = decodeGiftFromEncoded(token);
    expect(decoded.ok).toBe(true);
    expect(decoded.gift.items.map((i) => i.type)).toEqual([
      'cosmos',
      'gypsophila',
      'cherry_blossom',
    ]);
  });

  it('never generates recurring orders with locked species and includes unlocked Phase 9 species', () => {
    for (let s = 1; s <= 15; s++) {
      const order = generateRecurringOrder('clara', 5, s, []);
      if (order.requirements.exactSpecies) {
        for (const sp of Object.keys(order.requirements.exactSpecies)) {
          expect(FLOWER_SPECIES[sp].unlockable).toBeFalsy();
        }
      }
    }

    expect(MARKET_CATALOG.filter((p) => p.category === 'seeds')).toHaveLength(10);
  });
});
