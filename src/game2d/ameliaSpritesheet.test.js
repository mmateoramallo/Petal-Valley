import { describe, expect, it } from 'vitest';
import { AMELIA_3D_PALETTE } from '../game/objects/AmeliaNPC3D.jsx';
import { AMELIA_ANIMATIONS } from './ameliaSpritesheet.js';

describe('Amelia 2D & 3D character configuration (Phase 8.1A)', () => {
  it('defines all 5 distinct 2D animation states (idle, work, greet, talk, celebrate) and consistent 3D palette', () => {
    expect(Object.keys(AMELIA_ANIMATIONS)).toEqual(['idle', 'work', 'greet', 'talk', 'celebrate']);
    for (const cfg of Object.values(AMELIA_ANIMATIONS)) {
      expect(cfg.frames).toBeGreaterThanOrEqual(4);
      expect(cfg.fps).toBeGreaterThan(0);
    }

    expect(AMELIA_3D_PALETTE.apron).toBe('#668f5c');
    expect(AMELIA_3D_PALETTE.hair).toBe('#6e472d');
    expect(AMELIA_3D_PALETTE.shoes).toBe('#5c3b23');
  });
});
