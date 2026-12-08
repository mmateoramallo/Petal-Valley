import { describe, expect, it } from 'vitest';
import { ASSET_MANIFEST_2D } from './assetLoader2D.js';

describe('ASSET_MANIFEST_2D', () => {
  it('defines external asset paths, dimensions, and anchors for all 2D sprites & tiles', () => {
    const keys = Object.keys(ASSET_MANIFEST_2D);
    expect(keys.length).toBeGreaterThanOrEqual(8);

    for (const meta of Object.values(ASSET_MANIFEST_2D)) {
      expect(meta.url).toMatch(/^\.\/assets\/.+\.svg$/);
      expect(meta.width).toBeGreaterThan(0);
      expect(meta.height).toBeGreaterThan(0);
      expect(meta.anchor).toHaveLength(2);
    }
  });
});
