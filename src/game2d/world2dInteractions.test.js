import { describe, expect, it } from 'vitest';
import { createInitialPlants } from '../features/gardening/gardeningLogic.js';
import { resolvePlayerMovement } from '../utils/collision.js';
import {
  findNearestInteractable2D,
  findTappedInteractable2D,
  WORLD_INTERACT_POINTS,
} from './world2dInteractions.js';

describe('world2dInteractions (Phase 4.1)', () => {
  it('finds the bouquet workbench when standing in front of it', () => {
    const plants = createInitialPlants();
    const target = findNearestInteractable2D(
      { x: 0, z: -3.6, dir: 'up' },
      plants,
      { wateringCanOwned: false, isWateringCanEquipped: false }
    );
    expect(target?.type).toBe('bouquet');
    expect(target?.prompt).toBe('Preparar ramo');
  });

  it('places the watering station outside shelf colliders and makes it reachable', () => {
    const canStation = WORLD_INTERACT_POINTS.find((p) => p.type === 'watering-can');
    expect(canStation).toBeDefined();
    // Shelf collider minX is 4.65; player radius is 0.38 -> max reachable X near shelf is ~4.27
    const walked = resolvePlayerMovement({ x: 3.5, z: 2.25 }, 0.7, 0);
    expect(walked.x).toBeGreaterThan(4.1);

    const plants = createInitialPlants();
    const target = findNearestInteractable2D(
      { x: walked.x, z: walked.z, dir: 'right' },
      plants,
      { wateringCanOwned: false, isWateringCanEquipped: false }
    );
    expect(target?.type).toBe('watering-can');
    expect(target?.prompt).toBe('Recoger regadera');
  });

  it('makes Red Spider Lily (pl2-f5 & pr2-f5) clearly selectable from the central aisle', () => {
    const plants = createInitialPlants();
    const leftLily = findNearestInteractable2D(
      { x: -1.65, z: 1.18, dir: 'left' },
      plants,
      { wateringCanOwned: true, isWateringCanEquipped: true }
    );
    expect(leftLily?.id).toBe('pl2-f5');
    expect(leftLily?.species).toBe('red_spider_lily');

    const rightLily = findNearestInteractable2D(
      { x: 1.65, z: 1.18, dir: 'right' },
      plants,
      { wateringCanOwned: true, isWateringCanEquipped: true }
    );
    expect(rightLily?.id).toBe('pr2-f5');
    expect(rightLily?.species).toBe('red_spider_lily');
  });

  it('makes chrysanthemum and white_lily reachable from the central aisle', () => {
    const plants = createInitialPlants();
    const chry = findNearestInteractable2D(
      { x: -1.65, z: 4.05, dir: 'left' },
      plants,
      { wateringCanOwned: true, isWateringCanEquipped: true }
    );
    expect(chry?.species).toBe('chrysanthemum');

    const whiteLily = findNearestInteractable2D(
      { x: 1.65, z: 4.08, dir: 'right' },
      plants,
      { wateringCanOwned: true, isWateringCanEquipped: true }
    );
    expect(whiteLily?.species).toBe('white_lily');
  });

  it('supports direct tap/click selection of a specific nearby flower', () => {
    const plants = createInitialPlants();
    // Tap directly on pl2-f5 at (-3.05 + 0.62, 1.2 - 0.02) = (-2.43, 1.18)
    const tapped = findTappedInteractable2D(
      { x: -2.43, z: 1.18 },
      { x: -1.65, z: 1.5 },
      plants,
      { wateringCanOwned: true, isWateringCanEquipped: true }
    );
    expect(tapped?.id).toBe('pl2-f5');
    expect(tapped?.species).toBe('red_spider_lily');
  });

  it('finds and taps the Order Board ("Cartas del valle") at (-2.95, -4.7) without obstruction', () => {
    const plants = createInitialPlants();
    const walked = resolvePlayerMovement({ x: -2.95, z: -3.2 }, 0, -0.7);
    const target = findNearestInteractable2D(
      { x: walked.x, z: walked.z, dir: 'up' },
      plants,
      { wateringCanOwned: false, isWateringCanEquipped: false }
    );
    expect(target?.type).toBe('order-board');
    expect(target?.prompt).toContain('Cartas del valle');

    const tapped = findTappedInteractable2D(
      { x: -2.95, z: -4.7 },
      { x: walked.x, z: walked.z },
      plants,
      {}
    );
    expect(tapped?.type).toBe('order-board');
  });

  it('finds and taps the market directional signpost at (2.95, -4.7) and exit door to garden', () => {
    const plants = createInitialPlants();
    const walked = resolvePlayerMovement({ x: 2.95, z: -3.2 }, 0, -0.7);
    const target = findNearestInteractable2D(
      { x: walked.x, z: walked.z, dir: 'up' },
      plants,
      {}
    );
    expect(target?.type).toBe('market-sign-corner');

    const door = findNearestInteractable2D(
      { x: 0, z: 6.4, dir: 'down' },
      plants,
      {}
    );
    expect(door?.type).toBe('exit-to-garden');
    expect(door?.prompt).toContain('Salir al jardín');
  });

  it('returns null when far from any interactable', () => {
    const plants = createInitialPlants();
    const target = findNearestInteractable2D(
      { x: 0, z: 5.5, dir: 'up' },
      plants,
      { wateringCanOwned: false, isWateringCanEquipped: false }
    );
    expect(target).toBeNull();
  });
});
