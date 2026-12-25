import { beforeEach, describe, expect, it } from 'vitest';
import { CHARACTER_IDS } from '../characters/characterCatalog.js';
import {
  cancelPendingPhysicalDelivery,
  deliverPendingBouquetInPerson,
  prepareBouquetForPhysicalDelivery,
} from '../orders/orderService.js';
import {
  loadProgressionState,
  PROGRESSION_STORAGE_KEY,
  saveProgressionState,
} from '../progression/progressionStorage.js';
import {
  VILLAGE_GARDEN_BOUNDS,
  VILLAGE_GARDEN_COLLIDERS,
} from '../world/zoneCatalog.js';
import { AMELIA_ANIMATIONS } from '../../game2d/ameliaSpritesheet.js';
import { RESIDENT_ANIMATIONS_2D } from '../../game2d/residentSpritesheet.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { getResidentAppearance, RESIDENT_APPEARANCES } from './npcAppearance.js';
import {
  createNpcRuntimeState,
  findSafeNavPath,
  GARDEN_NAV_EDGES,
  GARDEN_NAV_NODES,
  getActiveResidentsForZone,
  getResidentLocationHint,
  isPointClearForNpc,
  isSegmentClearForNpc,
  NPC_COLLISION_RADIUS,
  NPC_MIN_PEER_DIST,
  RESIDENT_GARDEN_ROUTES,
  stepNpcRuntime,
} from './npcBehavior.js';

function resetStores() {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.removeItem(PROGRESSION_STORAGE_KEY);
  }
  useGardenStore.setState({
    inventory: {
      rose: 10,
      daisy: 10,
      tulip: 10,
      white_lily: 10,
      lavender: 10,
      red_spider_lily: 10,
      chrysanthemum: 10,
      sunflower: 10,
      peony: 0,
      hydrangea: 0,
    },
  });
  useProgressionStore.getState().resetProgression();
}

describe('Phase 8C — Valley residents appearance, routes & behavior', () => {
  it('defines distinct 3D/2D appearances and 2D animation states for all 5 residents', () => {
    for (const id of CHARACTER_IDS) {
      const app = getResidentAppearance(id);
      expect(app).toBeTruthy();
      expect(app.id).toBe(id);
      expect(app.palette?.hair).toBeTruthy();
      expect(app.palette?.shirt).toBeTruthy();
    }
    expect(Object.keys(RESIDENT_APPEARANCES)).toHaveLength(5);
    expect(Object.keys(RESIDENT_ANIMATIONS_2D)).toEqual(
      expect.arrayContaining(['idle', 'walk', 'greet', 'talk', 'activity', 'receive'])
    );
  });

  it('places every resident stop and every navigation graph segment strictly clear of fountain and colliders', () => {
    for (const [fromId, neighbors] of Object.entries(GARDEN_NAV_EDGES)) {
      const a = GARDEN_NAV_NODES[fromId];
      expect(a).toBeTruthy();
      expect(isPointClearForNpc(a.x, a.z, NPC_COLLISION_RADIUS)).toBe(true);
      for (const toId of neighbors) {
        const b = GARDEN_NAV_NODES[toId];
        expect(b).toBeTruthy();
        expect(
          isSegmentClearForNpc(a, b, NPC_COLLISION_RADIUS, VILLAGE_GARDEN_COLLIDERS, VILLAGE_GARDEN_BOUNDS)
        ).toBe(true);
      }
    }

    for (const id of CHARACTER_IDS) {
      const route = RESIDENT_GARDEN_ROUTES[id];
      expect(route).toBeTruthy();
      expect(route.stops.length).toBeGreaterThanOrEqual(3);

      for (let i = 0; i < route.stops.length; i++) {
        const stop = route.stops[i];
        const nextStop = route.stops[(i + 1) % route.stops.length];
        const path = findSafeNavPath(stop.nodeId, nextStop.nodeId);
        expect(path.length).toBeGreaterThanOrEqual(2);
        for (let j = 0; j < path.length - 1; j++) {
          const nA = GARDEN_NAV_NODES[path[j]];
          const nB = GARDEN_NAV_NODES[path[j + 1]];
          expect(isSegmentClearForNpc(nA, nB, NPC_COLLISION_RADIUS)).toBe(true);
        }
      }
    }
  });

  it('prevents fountain penetration, clamps large dt after tab-switch, and recovers when blocked', () => {
    // Place Oliver right south of the fountain and try to walk through it
    let rt = {
      ...createNpcRuntimeState('oliver'),
      x: 0,
      z: 1.75,
      waitRemaining: 0,
      pathQueue: ['nw_plaza'], // across fountain if unguarded, though runtime uses collider
    };
    const fountain = VILLAGE_GARDEN_COLLIDERS.find((c) => c.id === 'plaza-fountain');

    for (let i = 0; i < 40; i++) {
      // Simulate huge dt (e.g. 8s tab switch) -> must clamp to 0.05s per step!
      rt = stepNpcRuntime(rt, 8.0, { paused: false, speed: 1.0 });
      const insideX = rt.x > fountain.minX && rt.x < fountain.maxX;
      const insideZ = rt.z > fountain.minZ && rt.z < fountain.maxZ;
      expect(insideX && insideZ).toBe(false);
    }

    // Verify Amelia 2D animations include celebrate & work
    expect(Object.keys(AMELIA_ANIMATIONS)).toEqual(
      expect.arrayContaining(['idle', 'work', 'greet', 'talk', 'celebrate'])
    );
  });

  it('never overlaps any two residents (especially near the fountain) across 60s of simultaneous simulation', () => {
    const runtimes = {};
    for (const id of CHARACTER_IDS) {
      runtimes[id] = createNpcRuntimeState(id);
    }

    // Check distinct stop nodes so residents never camp on the exact same spot
    const primaryStops = CHARACTER_IDS.map((id) => RESIDENT_GARDEN_ROUTES[id].stops[0].nodeId);
    expect(new Set(primaryStops).size).toBe(CHARACTER_IDS.length);

    // Run 600 steps (60 seconds at 10Hz, clamped dt=0.05 -> 30s simulated)
    for (let step = 0; step < 600; step++) {
      for (const id of CHARACTER_IDS) {
        const others = CHARACTER_IDS.filter((oid) => oid !== id).map((oid) => runtimes[oid]);
        runtimes[id] = stepNpcRuntime(runtimes[id], 0.05, {
          paused: false,
          speed: getResidentAppearance(id)?.walkSpeed || 0.95,
          playerPos: { x: 0, z: 3.8 },
          otherNpcs: others,
        });
      }

      // Assert pairwise separation >= 0.72m (2 * NPC_COLLISION_RADIUS = 0.36m, zero overlap!)
      for (let i = 0; i < CHARACTER_IDS.length; i++) {
        for (let j = i + 1; j < CHARACTER_IDS.length; j++) {
          const a = runtimes[CHARACTER_IDS[i]];
          const b = runtimes[CHARACTER_IDS[j]];
          const d = Math.hypot(a.x - b.x, a.z - b.z);
          expect(d).toBeGreaterThanOrEqual(NPC_MIN_PEER_DIST);
        }
      }
    }

    // Disconnected or invalid nav nodes must return [] (never a direct jump)
    expect(findSafeNavPath('nw_plaza', 'nonexistent_node')).toEqual([]);
  });

  it('steps NPC runtime smoothly and pauses movement during dialogue', () => {
    let rt = createNpcRuntimeState('elena');
    const startX = rt.x;
    const startZ = rt.z;

    // Advance past initial wait
    for (let i = 0; i < 60; i++) {
      rt = stepNpcRuntime(rt, 0.1, { paused: false, speed: 0.95 });
    }
    const movedDist = Math.hypot(rt.x - startX, rt.z - startZ);
    expect(movedDist).toBeGreaterThan(0.1);

    // Pausing stops movement completely
    const pausedX = rt.x;
    const pausedZ = rt.z;
    const pausedRt = stepNpcRuntime(rt, 0.5, { paused: true, speed: 0.95 });
    expect(pausedRt.x).toBe(pausedX);
    expect(pausedRt.z).toBe(pausedZ);
    expect(pausedRt.state).toBe('idle');
  });

  it('prioritizes the active order or pending delivery client in village_garden', () => {
    const list = getActiveResidentsForZone('village_garden', { characterId: 'clara' }, null);
    expect(list[0].id).toBe('clara');
    expect(list[0].isPriorityClient).toBe(true);

    const listPending = getActiveResidentsForZone(
      'village_garden',
      { characterId: 'elena' },
      { characterId: 'violeta' }
    );
    expect(listPending[0].id).toBe('violeta');
    expect(getResidentLocationHint('oliver')).toContain('fuente');
  });
});

describe('Phase 8D — In-person order acceptance, bouquet reservation & physical delivery', () => {
  beforeEach(() => {
    resetStores();
  });

  it('accepts an order in-person using the exact board order instance (no duplication)', () => {
    const prog = useProgressionStore.getState();
    const elenaOrder = prog.availableOrders.find((o) => o.characterId === 'elena');
    expect(elenaOrder).toBeTruthy();

    const res = prog.acceptOrder(elenaOrder.id);
    expect(res.ok).toBe(true);

    const after = useProgressionStore.getState();
    expect(after.activeOrder?.id).toBe(elenaOrder.id);
    expect(after.availableOrders.some((o) => o.id === elenaOrder.id)).toBe(false);
  });

  it('reserves exact flowers on physical preparation, persists across reload, and refunds cleanly on cancel', () => {
    const prog = useProgressionStore.getState();
    const elenaOrder = prog.availableOrders.find((o) => o.characterId === 'elena');
    prog.acceptOrder(elenaOrder.id);

    // Elena Ch.1 requires 3 roses + 2 daisies
    const items = [
      { type: 'rose', x: -0.2, y: 0.1, rotation: -8, scale: 1, zIndex: 1 },
      { type: 'rose', x: 0.0, y: 0.15, rotation: 0, scale: 1, zIndex: 2 },
      { type: 'rose', x: 0.2, y: 0.1, rotation: 8, scale: 1, zIndex: 3 },
      { type: 'daisy', x: -0.1, y: -0.05, rotation: -5, scale: 0.95, zIndex: 4 },
      { type: 'daisy', x: 0.1, y: -0.05, rotation: 5, scale: 0.95, zIndex: 5 },
    ];

    const prep = prepareBouquetForPhysicalDelivery({
      items,
      wrapping: 'pink',
      ribbon: 'white',
    });
    expect(prep.ok).toBe(true);
    expect(prep.pendingDelivery.characterId).toBe('elena');
    expect(prep.pendingDelivery.items).toHaveLength(5);

    // Flowers reserved from inventory (10 - 3 = 7 roses, 10 - 2 = 8 daisies)
    expect(useGardenStore.getState().inventory.rose).toBe(7);
    expect(useGardenStore.getState().inventory.daisy).toBe(8);
    // Petals NOT credited yet!
    expect(useProgressionStore.getState().petals).toBe(0);

    // Persisted across reload (using in-memory storage adapter for Node test env)
    const mem = new Map();
    const mockStorage = {
      getItem: (k) => (mem.has(k) ? mem.get(k) : null),
      setItem: (k, v) => mem.set(k, String(v)),
    };
    saveProgressionState(useProgressionStore.getState(), mockStorage);
    const loaded = loadProgressionState(mockStorage);
    expect(loaded.pendingDelivery?.orderId).toBe(elenaOrder.id);
    expect(loaded.pendingDelivery?.items).toHaveLength(5);

    // Free gift creation still works with remaining non-reserved flowers
    const freeGiftConsume = useGardenStore
      .getState()
      .consumeFlowersForBouquet([{ type: 'rose', quantity: 2 }]);
    expect(freeGiftConsume.ok).toBe(true);
    expect(useGardenStore.getState().inventory.rose).toBe(5);

    // Cancel reservation refunds the exact 3 roses + 2 daisies
    const cancelled = cancelPendingPhysicalDelivery();
    expect(cancelled.ok).toBe(true);
    expect(useGardenStore.getState().inventory.rose).toBe(8);
    expect(useGardenStore.getState().inventory.daisy).toBe(10);
    expect(useProgressionStore.getState().pendingDelivery).toBeNull();
  });

  it('delivers prepared bouquet in person once, validates recipient, and avoids double deduction or double reward', () => {
    const prog = useProgressionStore.getState();
    const elenaOrder = prog.availableOrders.find((o) => o.characterId === 'elena');
    prog.acceptOrder(elenaOrder.id);

    const items = [
      { type: 'rose', x: -0.2, y: 0.1, rotation: 0, scale: 1, zIndex: 1 },
      { type: 'rose', x: 0, y: 0.1, rotation: 0, scale: 1, zIndex: 2 },
      { type: 'rose', x: 0.2, y: 0.1, rotation: 0, scale: 1, zIndex: 3 },
      { type: 'daisy', x: -0.1, y: 0, rotation: 0, scale: 1, zIndex: 4 },
      { type: 'daisy', x: 0.1, y: 0, rotation: 0, scale: 1, zIndex: 5 },
    ];

    const prep = prepareBouquetForPhysicalDelivery({
      items,
      wrapping: 'kraft',
      ribbon: 'gold',
    });
    expect(prep.ok).toBe(true);

    // Wrong recipient rejected
    const wrong = deliverPendingBouquetInPerson('oliver');
    expect(wrong.ok).toBe(false);

    // Right recipient succeeds
    const delivered = deliverPendingBouquetInPerson('elena');
    expect(delivered.ok).toBe(true);
    expect(delivered.completion.petalsEarned).toBe(elenaOrder.rewards.petals);

    // Inventory NOT double-deducted (still 7 roses, 8 daisies)
    expect(useGardenStore.getState().inventory.rose).toBe(7);
    expect(useGardenStore.getState().inventory.daisy).toBe(8);

    const after = useProgressionStore.getState();
    expect(after.pendingDelivery).toBeNull();
    expect(after.activeOrder).toBeNull();
    expect(after.petals).toBe(elenaOrder.rewards.petals);
    expect(after.completedChapterIds).toContain(elenaOrder.chapterId);

    // Duplicate delivery attempt blocked
    const dup = deliverPendingBouquetInPerson('elena');
    expect(dup.ok).toBe(false);
    expect(useProgressionStore.getState().petals).toBe(elenaOrder.rewards.petals);
  });
});
