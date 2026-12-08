import { describe, expect, it } from 'vitest';
import {
  addFlowerToComposition,
  buildDefaultCompositionFromSummary,
  moveFlowerDepth,
  removeFlowerFromComposition,
  summarizeFlowerCounts,
  updateFlowerInComposition,
} from './bouquetEditorLogic.js';

describe('bouquetEditorLogic', () => {
  it('adds flowers up to available inventory and summarizes counts', () => {
    const inventory = { rose: 2, red_spider_lily: 1 };
    let items = [];

    const r1 = addFlowerToComposition(items, 'rose', inventory);
    expect(r1.ok).toBe(true);
    items = r1.items;

    const r2 = addFlowerToComposition(items, 'red_spider_lily', inventory);
    expect(r2.ok).toBe(true);
    items = r2.items;

    const r3 = addFlowerToComposition(items, 'red_spider_lily', inventory);
    expect(r3.ok).toBe(false);

    expect(summarizeFlowerCounts(items)).toEqual([
      { type: 'rose', quantity: 1 },
      { type: 'red_spider_lily', quantity: 1 },
    ]);
  });

  it('clamps position, rotation, and scale, and swaps depth order', () => {
    const inventory = { tulip: 2 };
    let items = addFlowerToComposition([], 'tulip', inventory).items;
    items = addFlowerToComposition(items, 'tulip', inventory).items;

    const firstUid = items[0].uid;
    const secondUid = items[1].uid;

    items = updateFlowerInComposition(items, firstUid, {
      x: 5.0,
      y: -5.0,
      rotation: 90,
      scale: 3.0,
    });

    const updated = items.find((i) => i.uid === firstUid);
    expect(updated.x).toBe(0.85);
    expect(updated.y).toBe(-0.85);
    expect(updated.rotation).toBe(45);
    expect(updated.scale).toBe(1.4);

    const moved = moveFlowerDepth(items, firstUid, 'up');
    const firstAfter = moved.find((i) => i.uid === firstUid);
    const secondAfter = moved.find((i) => i.uid === secondUid);
    expect(firstAfter.zIndex).toBeGreaterThan(secondAfter.zIndex);

    const afterRemove = removeFlowerFromComposition(moved, firstUid);
    expect(afterRemove).toHaveLength(1);
  });

  it('builds balanced composition from legacy flower summary', () => {
    const comp = buildDefaultCompositionFromSummary([
      { type: 'rose', quantity: 2 },
      { type: 'red_spider_lily', quantity: 1 },
    ]);
    expect(comp).toHaveLength(3);
    expect(comp[2].type).toBe('red_spider_lily');
  });
});
