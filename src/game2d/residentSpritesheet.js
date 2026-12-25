import { getResidentAppearance } from '../features/npcs/npcAppearance.js';

/**
 * Spritesheets multi-frame originales 32x44 para los 5 habitantes físicos en Modo 2D:
 * Elena, Oliver, Violeta, Arthur y Clara.
 * Pies anclados sobre la sombra en y = 39, coherentes con el jugador y Amelia.
 */
export const RESIDENT_ANIMATIONS_2D = {
  idle: { frames: 4, fps: 3.5 },
  walk: { frames: 4, fps: 6.5 },
  activity: { frames: 4, fps: 4.0 },
  greet: { frames: 4, fps: 6.0 },
  talk: { frames: 4, fps: 6.0 },
  receive: { frames: 4, fps: 5.0 },
};

const residentFrameCache = new Map();

function drawResidentFrame(characterId, dir, action, frameIdx) {
  const app = getResidentAppearance(characterId);
  const pal = app?.palette || {
    skin: '#f5d2b8',
    hair: '#6b452d',
    hairDark: '#543420',
    eyes: '#3b2414',
    shirt: '#8a6b78',
    skirt: '#5c4a52',
    legs: '#5c4a52',
    shoes: '#4a3121',
  };
  const acc = app?.accessories || {};

  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 44;
  const ctx = c.getContext('2d');
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  const stride =
    action === 'walk'
      ? frameIdx % 4 === 1
        ? -2.5
        : frameIdx % 4 === 3
        ? 2.5
        : 0
      : 0;
  const walkBob = action === 'walk' && frameIdx % 2 === 1 ? -1 : 0;
  const breathe = frameIdx % 2 === 1 && action !== 'walk' ? 0.5 : 0;
  const y = 3 + breathe + walkBob;

  // Ground shadow directly under feet
  px(8, 39, 16, 4, 'rgba(32, 20, 10, 0.26)');

  // Shoes & legs with clear alternating walking stride
  const leftFootY = 35 + (stride < 0 ? -2 : stride > 0 ? 0 : 0);
  const rightFootY = 35 + (stride > 0 ? -2 : stride < 0 ? 0 : 0);
  const footSpread = dir === 'left' || dir === 'right' ? Math.round(stride * 0.8) : 0;
  px(10 + footSpread, leftFootY, 5, 5, pal.shoes);
  px(17 - footSpread, rightFootY, 5, 5, pal.shoes);
  px(9, 29 + walkBob, 14, 7, pal.skirt);

  // Torso / Coat / Cardigan
  px(9, y + 17, 14, 10, pal.shirt);
  if (pal.apron) {
    px(11, y + 17, 10, 11, pal.apron);
  }
  if (acc.tie) {
    px(13, y + 17, 6, 7, '#f6efe2');
    px(15, y + 18, 2, 7, '#c46b50');
  }
  if (acc.cravat) {
    px(13, y + 17, 6, 7, '#f7f1e6');
    px(15, y + 19, 2, 2, '#a382bd');
  }
  if (acc.paintApron) {
    px(12, y + 22, 2, 1, '#5d9ec4');
    px(18, y + 23, 2, 1, '#d95b6b');
  }

  // Arms
  const leftSwing = action === 'walk' ? -stride : 0;
  const rightSwing = action === 'walk' ? stride : 0;
  px(6, y + 18 + leftSwing, 3, 8, pal.shirt);
  px(6, y + 25 + leftSwing, 3, 3, pal.skin);

  if (action === 'greet') {
    px(23, y + 11, 3, 8, pal.shirt);
    px(24, y + 8, 3, 4, pal.skin);
  } else {
    px(23, y + 18 + rightSwing, 3, 8, pal.shirt);
    px(23, y + 25 + rightSwing, 3, 3, pal.skin);
  }

  // Head & hair
  px(8, y + 4, 16, 13, pal.hairDark);
  if (dir !== 'up') {
    px(10, y + 5, 12, 11, pal.skin);
    px(11, y + 15, 10, 2, pal.skin);
  }
  px(9, y + 2, 14, 5, pal.hair);

  // Distinct character headgear & hair accessories
  if (acc.bun) {
    px(12, y - 1, 8, 4, pal.hair);
    px(18, y + 1, 2, 2, '#c96f7b');
  }
  if (acc.sunhat) {
    px(5, y + 3, 22, 2, '#d9b56c');
    px(9, y - 1, 14, 4, '#edd08e');
    px(9, y + 2, 14, 1, '#587d47');
  }
  if (acc.beret) {
    px(8, y, 14, 4, '#c75c3e');
    px(10, y - 1, 10, 2, '#db7253');
  }
  if (acc.leafClip) {
    px(19, y + 3, 3, 2, '#c8d6c2');
  }

  if (dir !== 'up') {
    const eyeShift = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    if (acc.glasses) {
      px(11 + eyeShift, y + 9, 4, 3, '#8c7258');
      px(17 + eyeShift, y + 9, 4, 3, '#8c7258');
    }
    px(12 + eyeShift, y + 10, 2, 2, pal.eyes);
    px(18 + eyeShift, y + 10, 2, 2, pal.eyes);
    if (acc.beard) {
      px(10, y + 13, 12, 5, '#e6e3dc');
    } else {
      px(14 + eyeShift, y + 14, 4, 1, '#a86258');
    }
  }

  // Held bouquet in 'receive' state or activity props
  if (action === 'receive') {
    px(12, y + 20, 8, 7, '#f2b8c6');
    px(13, y + 17, 6, 4, '#e85d6b');
    px(15, y + 16, 3, 3, '#ffe082');
  } else if (action === 'activity') {
    if (characterId === 'elena') {
      px(11, y + 21, 7, 5, '#fbf2dc');
    } else if (characterId === 'oliver' || characterId === 'violeta' || characterId === 'clara') {
      px(11, y + 21, 7, 6, characterId === 'violeta' ? '#4c6b44' : characterId === 'clara' ? '#f5ebd8' : '#7d5233');
    } else if (characterId === 'arthur') {
      px(21, y + 22, 5, 5, '#c97b49');
    }
  }

  return c;
}

export function getResidentFrame2D(characterId, dir = 'down', action = 'idle', frameIdx = 0) {
  const cfg = RESIDENT_ANIMATIONS_2D[action] || RESIDENT_ANIMATIONS_2D.idle;
  const safeFrame = Math.abs(Math.floor(frameIdx)) % cfg.frames;
  const key = `${characterId}:${dir}:${action}:${safeFrame}`;
  if (residentFrameCache.has(key)) return residentFrameCache.get(key);
  const frame = drawResidentFrame(characterId, dir, action, safeFrame);
  residentFrameCache.set(key, frame);
  return frame;
}
