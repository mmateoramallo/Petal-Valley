import { beforeEach, describe, expect, it } from 'vitest';
import { PLAYER_CONFIG } from '../../constants/gameConfig.js';
import { findNearestInteractable2D } from '../../game2d/world2dInteractions.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { resolvePlayerMovement } from '../../utils/collision.js';
import {
  getZoneConfig,
  resolveSafeZoneSpawn,
  ZONE_CATALOG,
  ZONE_IDS,
} from './zoneCatalog.js';

describe('Multi-zone world architecture (Phase 8A & 8B)', () => {
  beforeEach(() => {
    useGardenStore.getState().resetProgress();
    useProgressionStore.getState().resetProgression();
    useGameStore.setState({
      currentZone: 'greenhouse',
      currentSpawnKey: 'default',
      isZoneTransitioning: false,
      reduceAnimations: true,
      gamePhase: 'playing',
      activeModal: 'none',
    });
  });

  it('defines greenhouse, village_garden, botanical_market, and collection_garden with all spawns safely inside bounds and outside colliders', () => {
    expect(ZONE_IDS).toEqual(['greenhouse', 'village_garden', 'botanical_market', 'collection_garden']);

    for (const id of ZONE_IDS) {
      const zone = ZONE_CATALOG[id];
      expect(zone.name.length).toBeGreaterThan(2);

      for (const spawn of Object.values(zone.spawns)) {
        const [sx, , sz] = spawn.position;
        const resolved = resolvePlayerMovement(
          { x: sx, z: sz },
          0,
          0,
          PLAYER_CONFIG.radius,
          zone.colliders,
          zone.bounds
        );
        // Spawn must not be pushed out by any collider or wall boundary
        expect(resolved.x).toBeCloseTo(sx, 3);
        expect(resolved.z).toBeCloseTo(sz, 3);
      }
    }
  });

  it('recovers safely to greenhouse default spawn when saved zone or spawn key is invalid', () => {
    const recovered = resolveSafeZoneSpawn('nonexistent_zone', 'bad_spawn');
    expect(recovered.zoneId).toBe('greenhouse');
    expect(recovered.spawnKey).toBe('default');
  });

  it('transitions greenhouse -> village_garden -> botanical_market -> greenhouse while preserving inventory, plants, Petals, and active order', () => {
    useGardenStore.setState((s) => ({ inventory: { ...s.inventory, rose: 6 } }));
    useProgressionStore.setState({ petals: 320 });
    const firstOrder = useProgressionStore.getState().availableOrders[0];
    useProgressionStore.getState().acceptOrder(firstOrder.id);

    // 1. Exit greenhouse to garden
    useGameStore.getState().transitionToZone('village_garden', 'from_greenhouse');
    expect(useGameStore.getState().currentZone).toBe('village_garden');
    expect(useProgressionStore.getState().currentZone).toBe('village_garden');

    // 2. Enter Botanical Market
    useGameStore.getState().transitionToZone('botanical_market', 'from_garden');
    expect(useGameStore.getState().currentZone).toBe('botanical_market');

    // 3. Return to garden and greenhouse
    useGameStore.getState().transitionToZone('village_garden', 'from_market');
    useGameStore.getState().transitionToZone('greenhouse', 'from_garden');
    expect(useGameStore.getState().currentZone).toBe('greenhouse');

    // All shared state remains 100% intact
    expect(useGardenStore.getState().inventory.rose).toBe(6);
    expect(useProgressionStore.getState().petals).toBe(320);
    expect(useProgressionStore.getState().activeOrder?.id).toBe(firstOrder.id);
  });

  it('resolves 2D interactions in village_garden (doors & signpost) and botanical_market (physical Amelia & exit)', () => {
    const plants = useGardenStore.getState().plants;

    const ghDoor = findNearestInteractable2D(
      { x: -4.4, z: -4.8, dir: 'up' },
      plants,
      {},
      'village_garden'
    );
    expect(ghDoor?.type).toBe('enter-greenhouse');

    const mktDoor = findNearestInteractable2D(
      { x: 4.6, z: -4.7, dir: 'up' },
      plants,
      {},
      'village_garden'
    );
    expect(mktDoor?.type).toBe('enter-market');

    const amelia = findNearestInteractable2D(
      { x: 0, z: -0.9, dir: 'up' },
      plants,
      {},
      'botanical_market'
    );
    expect(amelia?.type).toBe('npc-amelia');
    expect(amelia?.prompt).toContain('Amelia');

    const exitMkt = findNearestInteractable2D(
      { x: 0, z: 3.6, dir: 'down' },
      plants,
      {},
      'botanical_market'
    );
    expect(exitMkt?.type).toBe('exit-to-garden-from-market');

    expect(getZoneConfig('botanical_market').name).toBe('Mercado Botánico');
  });
});
