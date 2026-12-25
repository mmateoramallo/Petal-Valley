/**
 * Spritesheet multi-frame original 32x44 para Amelia (comerciante botánica) en Modo 2D.
 * Coherente con las proporciones del jardinero (`characterSpritesheet.js`) y fiel a su retrato:
 * cabello castaño, accesorio floral, gafas redondas, blusa crema y delantal verde salvia.
 */

export const AMELIA_ANIMATIONS = {
  idle: { frames: 4, fps: 3.5 },
  work: { frames: 4, fps: 4.5 },
  greet: { frames: 4, fps: 6.5 },
  talk: { frames: 4, fps: 6.5 },
  celebrate: { frames: 4, fps: 7.5 },
};

const frameCache = new Map();

function drawAmeliaFrame(action, frameIdx) {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 44;
  const ctx = c.getContext('2d');
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  const breathe = frameIdx % 2 === 1 ? 1 : 0;
  // Feet stay strictly planted at y = 39; only upper torso breathes by 1px!
  const y = 3 + (action === 'idle' || action === 'work' ? breathe * 0.5 : 0);

  // Soft ground shadow directly under boots
  px(8, 39, 16, 4, 'rgba(32, 20, 10, 0.28)');

  // Grounded boots & skirt
  px(10, 35, 5, 5, '#5c3b23');
  px(17, 35, 5, 5, '#5c3b23');
  px(9, 29, 14, 7, '#7d644c');
  px(10, 30, 12, 5, '#8f7359');

  // Cream artisan blouse & sage botanical apron
  px(9, y + 17, 14, 10, '#f5ebd8');
  px(11, y + 17, 10, 11, '#668f5c');
  px(12, y + 16, 2, 2, '#557a4c');
  px(18, y + 16, 2, 2, '#557a4c');
  // Apron pocket & seed packet
  px(13, y + 22, 6, 4, '#557a4c');
  px(15, y + 21, 3, 2, '#f5d076');

  // Left arm (subtle conversation motion)
  const leftLift = action === 'talk' && frameIdx % 2 === 0 ? -2 : 0;
  px(6, y + 18 + leftLift, 3, 8, '#f5ebd8');
  px(6, y + 25 + leftLift, 3, 3, '#f6d2b6');

  // Right arm (friendly wave in 'greet'/'celebrate', gesture in 'talk', tending counter in 'work')
  if (action === 'greet' || action === 'celebrate') {
    const waveX = frameIdx % 2 === 0 ? 1 : 2;
    px(23, y + 11, 3, 8, '#f5ebd8');
    px(23 + waveX, y + 8, 3, 4, '#f6d2b6');
    if (action === 'celebrate') {
      px(25, y + 5, 2, 2, '#ffe082');
    }
  } else if (action === 'work') {
    const reach = frameIdx % 2 === 0 ? 0 : 1;
    px(23, y + 18 + reach, 3, 7, '#f5ebd8');
    px(22, y + 24 + reach, 4, 3, '#f6d2b6');
    px(21, y + 23 + reach, 3, 4, '#f5d076'); // holding seed packet!
  } else if (action === 'talk') {
    const talkY = frameIdx % 2 === 1 ? -2 : 0;
    px(23, y + 17 + talkY, 3, 8, '#f5ebd8');
    px(23, y + 24 + talkY, 3, 3, '#f6d2b6');
  } else {
    px(23, y + 18, 3, 8, '#f5ebd8');
    px(23, y + 25, 3, 3, '#f6d2b6');
  }

  // Chestnut hair back volume
  px(8, y + 4, 16, 13, '#5e3c26');

  // Face
  px(10, y + 5, 12, 11, '#f6d2b6');
  px(11, y + 15, 10, 2, '#f6d2b6');

  // Chestnut bangs & crown
  px(9, y + 2, 14, 5, '#6e472d');
  px(11, y + 1, 10, 2, '#825638');
  px(10, y + 6, 4, 2, '#7a5033');

  // Pink floral hairclip + leaf
  px(19, y + 2, 3, 3, '#f2a2b4');
  px(20, y + 3, 1, 1, '#ffe082');
  px(22, y + 3, 2, 2, '#6fa35b');

  // Eyes & small round glasses
  px(11, y + 9, 4, 3, '#9c784c');
  px(12, y + 10, 2, 1, '#3d5238');
  px(17, y + 9, 4, 3, '#9c784c');
  px(18, y + 10, 2, 1, '#3d5238');
  px(15, y + 10, 2, 1, '#9c784c');

  // Rosy cheeks & warm smile
  px(10, y + 12, 2, 1, '#eb9b98');
  px(20, y + 12, 2, 1, '#eb9b98');
  const mouthOpen = action === 'talk' && frameIdx % 2 === 1;
  px(14, y + 13, 4, mouthOpen ? 2 : 1, '#a85347');

  return c;
}

export function getAmeliaFrame2D(action = 'idle', frameIdx = 0) {
  const cfg = AMELIA_ANIMATIONS[action] || AMELIA_ANIMATIONS.idle;
  const safeFrame = Math.abs(Math.floor(frameIdx)) % cfg.frames;
  const key = `${action}:${safeFrame}`;
  if (frameCache.has(key)) return frameCache.get(key);
  const frame = drawAmeliaFrame(action, safeFrame);
  frameCache.set(key, frame);
  return frame;
}
