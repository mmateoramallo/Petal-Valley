import { describe, expect, it } from 'vitest';
import { PLAYER_CONFIG, WORLD_BOUNDS } from '../constants/gameConfig.js';
import {
  clamp,
  resolveCircleAABB,
  resolvePlayerMovement,
} from './collision.js';

describe('collision utilities', () => {
  it('clamps values within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });

  it('pushes a circle out of an AABB along the shallowest axis', () => {
    const box = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
    const result = resolveCircleAABB(1.2, 0, 0.5, box);
    expect(result.x).toBeCloseTo(1.5, 5);
    expect(result.z).toBeCloseTo(0, 5);
  });

  it('allows free movement along the central greenhouse aisle', () => {
    const start = { x: 0, z: 5.0 };
    const next = resolvePlayerMovement(start, 0, -1.2);
    expect(next.x).toBeCloseTo(0, 5);
    expect(next.z).toBeCloseTo(3.8, 5);
  });

  it('prevents the player from walking through room boundaries', () => {
    const start = { x: WORLD_BOUNDS.maxX - 0.5, z: 0 };
    const next = resolvePlayerMovement(start, 2.0, 0);
    expect(next.x).toBeCloseTo(WORLD_BOUNDS.maxX - PLAYER_CONFIG.radius, 5);
  });

  it('prevents the player from walking through the bouquet workbench', () => {
    const start = { x: 0, z: -3.5 };
    const next = resolvePlayerMovement(start, 0, -1.0);
    // Workbench maxZ is -4.1; with player radius 0.38, player stops at -3.72
    expect(next.z).toBeGreaterThanOrEqual(-4.1 + PLAYER_CONFIG.radius - 0.001);
  });

  it('prevents walking through the Order Board while keeping corridor to workbench open', () => {
    const start = { x: -2.95, z: -3.6 };
    const next = resolvePlayerMovement(start, 0, -0.7);
    // Order board maxZ is -4.35; player stops cleanly at -4.35 + 0.38 = -3.97
    expect(next.z).toBeGreaterThanOrEqual(-4.35 + PLAYER_CONFIG.radius - 0.001);

    // Walkway between Order Board (maxX -2.25) and Workbench (minX -1.35) is clear
    const corridor = resolvePlayerMovement({ x: -1.8, z: -4.0 }, 0, -0.7);
    expect(corridor.z).toBeCloseTo(-4.7, 3);
  });

  it('prevents walking through the Botanical Market while keeping corridor to workbench open', () => {
    const start = { x: 2.95, z: -3.6 };
    const next = resolvePlayerMovement(start, 0, -0.7);
    expect(next.z).toBeGreaterThanOrEqual(-4.35 + PLAYER_CONFIG.radius - 0.001);

    const corridor = resolvePlayerMovement({ x: 1.8, z: -4.0 }, 0, -0.7);
    expect(corridor.z).toBeCloseTo(-4.7, 3);
  });
});
