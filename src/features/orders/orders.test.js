import { describe, expect, it } from 'vitest';
import { getChapterById } from '../narrative/narrativeEngine.js';
import {
  buildOrderFromChapter,
  generateRecurringOrder,
  replenishAvailableOrders,
} from './orderGenerator.js';
import { validateBouquetForOrder } from './orderValidation.js';

describe('orderValidation & orderGenerator', () => {
  it('validates exact species orders and rejects missing, excess, or extra species', () => {
    const order = buildOrderFromChapter(getChapterById('elena_ch1')); // 3 rose, 2 daisy

    const valid = validateBouquetForOrder(order, {
      items: [
        { type: 'rose' },
        { type: 'rose' },
        { type: 'rose' },
        { type: 'daisy' },
        { type: 'daisy' },
      ],
    });
    expect(valid.ok).toBe(true);

    const missing = validateBouquetForOrder(order, {
      items: [{ type: 'rose' }, { type: 'rose' }, { type: 'daisy' }],
    });
    expect(missing.ok).toBe(false);
    expect(missing.missingReasons.length).toBeGreaterThan(0);

    const withExtra = validateBouquetForOrder(order, {
      items: [
        { type: 'rose' },
        { type: 'rose' },
        { type: 'rose' },
        { type: 'daisy' },
        { type: 'daisy' },
        { type: 'tulip' },
      ],
    });
    expect(withExtra.ok).toBe(false);
  });

  it('validates minimum species, total count range, and wrapping requirements (Oliver Ch4)', () => {
    const order = buildOrderFromChapter(getChapterById('oliver_ch4'));
    const validItems = [
      ...Array.from({ length: 4 }, () => ({ type: 'rose' })),
      ...Array.from({ length: 3 }, () => ({ type: 'white_lily' })),
      ...Array.from({ length: 3 }, () => ({ type: 'tulip' })),
      ...Array.from({ length: 2 }, () => ({ type: 'daisy' })),
    ];

    expect(
      validateBouquetForOrder(order, { items: validItems, wrapping: 'cream', ribbon: 'gold' }).ok
    ).toBe(true);

    const wrongWrap = validateBouquetForOrder(order, {
      items: validItems,
      wrapping: 'kraft',
      ribbon: 'gold',
    });
    expect(wrongWrap.ok).toBe(false);
    expect(wrongWrap.missingReasons.some((r) => r.includes('Crema Lino'))).toBe(true);
  });

  it('validates floral variety (Violeta Ch4: all 8 species) and color tags (Clara Ch1)', () => {
    const violetaCh4 = buildOrderFromChapter(getChapterById('violeta_ch4'));
    const allEight = [
      'rose',
      'tulip',
      'daisy',
      'sunflower',
      'lavender',
      'red_spider_lily',
      'chrysanthemum',
      'white_lily',
    ].map((type) => ({ type }));

    expect(validateBouquetForOrder(violetaCh4, { items: allEight }).ok).toBe(true);
    expect(validateBouquetForOrder(violetaCh4, { items: allEight.slice(0, 7) }).ok).toBe(false);

    const claraCh1 = buildOrderFromChapter(getChapterById('clara_ch1'));
    const warmBouquet = [
      { type: 'chrysanthemum' },
      { type: 'chrysanthemum' },
      { type: 'tulip' },
      { type: 'sunflower' },
      { type: 'rose' },
    ];
    expect(validateBouquetForOrder(claraCh1, { items: warmBouquet }).ok).toBe(true);

    const coolBouquet = Array.from({ length: 5 }, () => ({ type: 'lavender' }));
    expect(validateBouquetForOrder(claraCh1, { items: coolBouquet }).ok).toBe(false);
  });

  it('generates recurring orders scaled to level and never lets recurring orders block unlocked narratives', () => {
    const rec = generateRecurringOrder('elena', 2, 7);
    expect(rec.category).toBe('recurring');
    expect(rec.rewards.petals).toBeGreaterThanOrEqual(60);

    // Even if 3 recurring orders existed, newly unlocked narrative chapters replace them
    const threeRecurring = [
      generateRecurringOrder('elena', 1, 1),
      generateRecurringOrder('oliver', 1, 2),
      generateRecurringOrder('arthur', 1, 3),
    ];

    const replenished = replenishAvailableOrders({
      existingOrders: threeRecurring,
      activeOrder: null,
      completedChapterIds: [],
      playerLevel: 1,
      seedCounter: 4,
    });

    expect(replenished.orders).toHaveLength(3);
    expect(replenished.orders.every((o) => o.category === 'narrative')).toBe(true);
  });
});
