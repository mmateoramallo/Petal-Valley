import { beforeEach, describe, expect, it } from 'vitest';
import { useGardenStore } from '../stores/useGardenStore.js';

describe('useGardenStore', () => {
  beforeEach(() => {
    useGardenStore.getState().resetProgress();
  });

  it('increments inventory on mature harvest and prevents over-consumption in bouquets', () => {
    const store = useGardenStore.getState();
    // pl1-f1 starts mature (rose)
    const res = store.harvestPlant('pl1-f1');
    expect(res.ok).toBe(true);
    expect(useGardenStore.getState().inventory.rose).toBe(1);

    // Trying to consume 2 roses when only 1 is in stock fails
    const failConsume = useGardenStore
      .getState()
      .consumeFlowersForBouquet([{ type: 'rose', quantity: 2 }]);
    expect(failConsume.ok).toBe(false);
    expect(useGardenStore.getState().inventory.rose).toBe(1);

    // Consuming 1 rose succeeds
    const okConsume = useGardenStore
      .getState()
      .consumeFlowersForBouquet([{ type: 'rose', quantity: 1 }]);
    expect(okConsume.ok).toBe(true);
    expect(useGardenStore.getState().inventory.rose).toBe(0);
  });
});
