import { beforeEach, describe, expect, it } from 'vitest';
import { encodeGiftToHash } from '../gifts/giftCodec.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { deliverActiveOrder } from './orderService.js';

describe('orderService — atomic delivery, duplicate prevention & free gift coexistence', () => {
  beforeEach(() => {
    useGardenStore.getState().resetProgress();
    useProgressionStore.getState().resetProgression();
    // Seed ample flower stock for delivery tests
    useGardenStore.setState((state) => ({
      inventory: {
        ...state.inventory,
        rose: 10,
        daisy: 10,
        tulip: 10,
        sunflower: 10,
        lavender: 10,
        red_spider_lily: 10,
        chrysanthemum: 10,
        white_lily: 10,
      },
    }));
  });

  it('accepts and abandons an order without consuming any flowers', () => {
    const beforeRose = useGardenStore.getState().inventory.rose;
    const firstOrder = useProgressionStore.getState().availableOrders[0];

    const accepted = useProgressionStore.getState().acceptOrder(firstOrder.id);
    expect(accepted.ok).toBe(true);
    expect(useProgressionStore.getState().activeOrder?.id).toBe(firstOrder.id);

    const abandoned = useProgressionStore.getState().abandonActiveOrder();
    expect(abandoned.ok).toBe(true);
    expect(useProgressionStore.getState().activeOrder).toBeNull();
    expect(useGardenStore.getState().inventory.rose).toBe(beforeRose);
  });

  it('delivers Elena Ch1 atomically, consumes exact flowers, awards Petals/XP/Affinity once, and unlocks follow-up letter', () => {
    const elenaOrder = useProgressionStore
      .getState()
      .availableOrders.find((o) => o.chapterId === 'elena_ch1');
    expect(elenaOrder).toBeTruthy();

    useProgressionStore.getState().acceptOrder(elenaOrder.id);

    const bouquet = {
      items: [
        { type: 'rose' },
        { type: 'rose' },
        { type: 'rose' },
        { type: 'daisy' },
        { type: 'daisy' },
      ],
      wrapping: 'pink',
      ribbon: 'white',
    };

    const res = deliverActiveOrder(bouquet);
    expect(res.ok).toBe(true);
    expect(res.completion.petalsEarned).toBe(90);
    expect(res.completion.xpEarned).toBe(45);
    expect(res.completion.affinityEarned).toBe(20);
    expect(res.completion.hasFollowUpLetter).toBe(true);

    // Exact inventory deduction
    expect(useGardenStore.getState().inventory.rose).toBe(7);
    expect(useGardenStore.getState().inventory.daisy).toBe(8);

    // Progression updated & chapter marked complete
    const prog = useProgressionStore.getState();
    expect(prog.petals).toBe(90);
    expect(prog.xp).toBe(45);
    expect(prog.affinityByCharacter.elena).toBe(20);
    expect(prog.completedChapterIds).toContain('elena_ch1');
    expect(prog.receivedLetters.some((l) => l.id === 'letter_elena_ch1')).toBe(true);
    expect(prog.activeOrder).toBeNull();

    // Prevent duplicate delivery or double reward
    const dup = deliverActiveOrder(bouquet);
    expect(dup.ok).toBe(false);
    expect(useProgressionStore.getState().petals).toBe(90);
  });

  it('allows creating a personal gift while an order is active without abandoning or altering the active order', () => {
    const firstOrder = useProgressionStore.getState().availableOrders[0];
    useProgressionStore.getState().acceptOrder(firstOrder.id);

    // Craft personal gift independently
    const gift = encodeGiftToHash({
      sender: 'Mateo',
      recipient: 'Sofía',
      message: 'Regalo libre con encargo activo',
      items: [
        { type: 'tulip', x: 0, y: 0, rotation: 0, scale: 1, zIndex: 1 },
        { type: 'white_lily', x: 0.2, y: 0.1, rotation: 10, scale: 1, zIndex: 2 },
      ],
      wrapping: 'sage',
      ribbon: 'gold',
    });
    expect(gift.ok).toBe(true);

    const consumed = useGardenStore.getState().consumeFlowersForBouquet([
      { type: 'tulip', quantity: 1 },
      { type: 'white_lily', quantity: 1 },
    ]);
    expect(consumed.ok).toBe(true);

    // Active order remains completely intact
    expect(useProgressionStore.getState().activeOrder?.id).toBe(firstOrder.id);
    expect(useGardenStore.getState().inventory.tulip).toBe(9);
  });
});
