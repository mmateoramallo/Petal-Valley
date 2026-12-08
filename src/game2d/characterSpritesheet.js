import { getFlowerSprite2D } from './pixelSprites2D.js';

const charCache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

export const CHAR_ANIMATIONS = {
  idle: { frames: 4, fps: 4 },
  walk: { frames: 4, fps: 8 },
  equip: { frames: 4, fps: 9 },
  water: { frames: 6, fps: 9 },
  harvest: { frames: 6, fps: 7 },
  hold_bouquet: { frames: 4, fps: 5 },
  craft: { frames: 4, fps: 7 },
};

/**
 * Generates detailed 32x44 cozy pixel-art gardener character frames with genuine
 * limb articulation, tool carrying, watering tilt, and species-accurate harvest showcase.
 *
 * @param {'down'|'up'|'left'|'right'} dir
 * @param {'idle'|'walk'|'equip'|'water'|'harvest'|'hold_bouquet'|'craft'} action
 * @param {number} frameIndex
 * @param {boolean} hasCanEquipped
 * @param {string | null} [showcaseSpecies]
 */
export function getCharacterFrame(
  dir = 'down',
  action = 'idle',
  frameIndex = 0,
  hasCanEquipped = false,
  showcaseSpecies = null
) {
  const safeAction = CHAR_ANIMATIONS[action] ? action : 'idle';
  const total = CHAR_ANIMATIONS[safeAction].frames;
  const frame = ((frameIndex % total) + total) % total;
  const spKey = safeAction === 'harvest' && showcaseSpecies ? showcaseSpecies : 'none';
  const key = `c32:${dir}:${safeAction}:${frame}:${hasCanEquipped ? 1 : 0}:${spKey}`;

  if (charCache.has(key)) return charCache.get(key);

  const { c, ctx } = makeCanvas(32, 44);
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // Elliptical ground shadow
  px(8, 39, 16, 3, 'rgba(38, 22, 12, 0.32)');
  px(10, 38, 12, 5, 'rgba(38, 22, 12, 0.2)');

  const breathY = safeAction === 'idle' && (frame === 1 || frame === 2) ? 1 : 0;
  const stride =
    safeAction === 'walk' ? (frame === 1 ? -2 : frame === 3 ? 2 : 0) : 0;
  const walkBob =
    safeAction === 'walk' && (frame === 1 || frame === 3) ? -1 : 0;
  const crouchY =
    (safeAction === 'harvest' && frame <= 1) ||
    (safeAction === 'equip' && frame <= 1) ||
    (safeAction === 'water' && frame >= 1 && frame <= 4)
      ? 1
      : 0;

  const by = breathY + walkBob + crouchY;

  // 1. Boots & Legs with true walking articulation
  if (dir === 'left' || dir === 'right') {
    px(13 + stride, 33, 4, 5, '#593720');
    px(12 + stride, 37, 6, 3, '#3d2413');
    px(15 - stride, 33, 4, 5, '#472b18');
    px(14 - stride, 37, 6, 3, '#2e1a0d');
  } else {
    const lY = 33 + (stride < 0 ? -2 : stride > 0 ? 1 : 0);
    const rY = 33 + (stride > 0 ? -2 : stride < 0 ? 1 : 0);
    px(10, lY, 4, 6, '#593720');
    px(9, lY + 4, 5, 3, '#3d2413');
    px(18, rY, 4, 6, '#593720');
    px(18, rY + 4, 5, 3, '#3d2413');
  }

  // 2. Cozy Linen Shirt + Botanical Sage Overalls / Apron
  px(9, 22 + by, 14, 12, '#5a8750');
  px(10, 22 + by, 12, 3, '#fbf2df'); // Linen collar
  px(11, 25 + by, 10, 8, '#6c9c60'); // Front apron bib
  px(12, 28 + by, 8, 4, '#4e7844'); // Apron pocket
  px(11, 24 + by, 2, 2, '#e8b44c'); // Brass buttons
  px(19, 24 + by, 2, 2, '#e8b44c');

  // 3. Arms & Action Postures
  if (safeAction === 'harvest') {
    if (frame <= 1) {
      // Reaching down to gather stem
      px(6, 25 + by, 3, 6, '#fbf2df');
      px(6, 29 + by, 3, 3, '#f2c29b');
      px(23, 25 + by, 3, 6, '#fbf2df');
      px(23, 29 + by, 3, 3, '#f2c29b');
    } else {
      // Frames 2..5: Holding the harvested flower proudly overhead!
      px(6, 15 + by, 3, 8, '#fbf2df');
      px(6, 13 + by, 3, 3, '#f2c29b');
      px(23, 15 + by, 3, 8, '#fbf2df');
      px(23, 13 + by, 3, 3, '#f2c29b');
    }
  } else if (safeAction === 'water') {
    const tilt = frame >= 2 && frame <= 4 ? 1 : 0;
    px(6, 23 + by, 3, 6, '#fbf2df');
    px(22, 22 + by - tilt, 4, 4, '#fbf2df');
    px(24, 23 + by, 3, 3, '#f2c29b');
    // Tilted watering can & water stream
    px(23, 24 + by + tilt, 6, 6, '#5e8c63');
    px(23, 23 + by + tilt, 6, 2, '#d18252');
    px(28, 26 + by + tilt, 3, 3, '#e39b6b');
    if (tilt) {
      px(30, 29 + by, 2, 5, '#76c7f0');
      px(28, 33 + by, 2, 4, '#b5e6ff');
    }
  } else if (safeAction === 'equip') {
    const lift = Math.min(4, frame * 1.5);
    px(6, 23 + by, 3, 7, '#fbf2df');
    px(23, 25 + by - lift, 3, 6, '#fbf2df');
    px(23, 28 + by - lift, 6, 5, '#5e8c63');
    px(23, 27 + by - lift, 6, 1, '#d18252');
  } else if (safeAction === 'hold_bouquet') {
    px(7, 23 + by, 4, 6, '#fbf2df');
    px(21, 23 + by, 4, 6, '#fbf2df');
    // Wrapped pastel bouquet held in arms
    px(12, 24 + by, 8, 7, '#f2b8c6');
    px(13, 27 + by, 6, 2, '#fff9ed');
    px(10, 20 + by, 4, 4, '#d94b5a');
    px(14, 19 + by, 4, 4, '#f5b82e');
    px(18, 20 + by, 4, 4, '#9b72cf');
  } else {
    // Idle or Walk arm swing + carried watering can
    const swing = Math.round(stride * 0.8);
    px(6, 23 + by + swing, 3, 6, '#fbf2df');
    px(6, 28 + by + swing, 3, 3, '#f2c29b');
    px(23, 23 + by - swing, 3, 6, '#fbf2df');
    px(23, 28 + by - swing, 3, 3, '#f2c29b');

    if (hasCanEquipped) {
      const canX = dir === 'left' ? 1 : 23;
      const canY = 27 + by - swing;
      px(canX, canY, 6, 6, '#5e8c63');
      px(canX, canY - 1, 6, 2, '#d18252');
      px(canX + (dir === 'left' ? -2 : 6), canY + 1, 2, 3, '#e39b6b');
    }
  }

  // 4. Head, Wavy Hair & Expressive Face
  px(9, 11 + by, 14, 11, '#f6caa6');
  // Hair framing
  if (dir === 'up') {
    px(8, 11 + by, 16, 11, '#6e4528');
    px(10, 13 + by, 12, 8, '#825332');
  } else if (dir === 'left') {
    px(16, 11 + by, 8, 10, '#6e4528');
    px(11, 16 + by, 2, 3, '#3b2313');
    px(10, 19 + by, 2, 1, '#eba191');
  } else if (dir === 'right') {
    px(8, 11 + by, 8, 10, '#6e4528');
    px(19, 16 + by, 2, 3, '#3b2313');
    px(20, 19 + by, 2, 1, '#eba191');
  } else {
    // Front hair locks, blinking eyes & rosy cheeks
    px(8, 11 + by, 3, 8, '#6e4528');
    px(21, 11 + by, 3, 8, '#6e4528');
    const blink = safeAction === 'idle' && frame === 3;
    if (blink) {
      px(12, 17 + by, 2, 1, '#3b2313');
      px(18, 17 + by, 2, 1, '#3b2313');
    } else {
      px(12, 16 + by, 2, 3, '#3b2313');
      px(18, 16 + by, 2, 3, '#3b2313');
      px(12, 16 + by, 1, 1, '#ffffff');
      px(18, 16 + by, 1, 1, '#ffffff');
    }
    px(10, 19 + by, 2, 1, '#eba191');
    px(20, 19 + by, 2, 1, '#eba191');
    px(15, 19 + by, 2, 1, '#c97c68');
  }

  // 5. Woven Straw Sunhat with Terracotta Ribbon & Tiny Flower
  const hatY = safeAction === 'harvest' && frame >= 2 ? 9 + by : 8 + by;
  px(5, hatY + 3, 22, 3, '#e8bf6f');
  px(7, hatY + 4, 18, 1, '#d1a24b');
  px(8, hatY, 16, 4, '#deb25d');
  px(9, hatY, 14, 2, '#f0cc82');
  px(8, hatY + 3, 16, 1, '#c86446');
  px(21, hatY + 1, 3, 2, '#fff8e8');

  // 6. Species-accurate flower held aloft during harvest showcase (frames 2..5)
  if (safeAction === 'harvest' && frame >= 2) {
    const flSprite = getFlowerSprite2D(showcaseSpecies || 'rose', 'mature');
    ctx.drawImage(flSprite, 6, -4 + by, 20, 24);
    // Twinkling golden sparkles around the showcased flower
    if (frame % 2 === 0) {
      px(3, 3, 2, 2, '#fff3a1');
      px(26, 2, 2, 2, '#ffd454');
    } else {
      px(5, 1, 2, 2, '#ffd454');
      px(24, 5, 2, 2, '#fff3a1');
    }
  }

  charCache.set(key, c);
  return c;
}
