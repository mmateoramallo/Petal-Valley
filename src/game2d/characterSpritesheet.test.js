import { describe, expect, it } from 'vitest';
import { CHAR_ANIMATIONS } from './characterSpritesheet.js';

describe('characterSpritesheet', () => {
  it('defines multi-frame animations for all required character actions', () => {
    const required = ['idle', 'walk', 'equip', 'water', 'harvest', 'hold_bouquet', 'craft'];
    for (const key of required) {
      expect(CHAR_ANIMATIONS[key]).toBeDefined();
      expect(CHAR_ANIMATIONS[key].frames).toBeGreaterThanOrEqual(4);
    }
  });
});
