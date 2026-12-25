import { FLOWER_SPECIES } from '../constants/gameConfig.js';
import { getLoadedAsset2D } from './assetLoader2D.js';

const spriteCache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { c, ctx };
}

/**
 * Calm, smooth wood floor tile (used instantly before external wood_floor.svg finishes loading).
 */
export function getWoodFloorTile2D() {
  const ext = getLoadedAsset2D('woodFloor');
  if (ext) return ext;
  if (spriteCache.has('tile:woodFloor')) return spriteCache.get('tile:woodFloor');

  const { c, ctx } = makeCanvas(32, 32);
  const plankColors = ['#ba8759', '#b38053', '#be8b5d', '#b68355'];
  for (let p = 0; p < 4; p++) {
    const y = p * 8;
    ctx.fillStyle = plankColors[p];
    ctx.fillRect(0, y, 32, 7);
    ctx.fillStyle = '#cc9a6b';
    ctx.fillRect(0, y, 32, 1);
    ctx.fillStyle = '#7d522d';
    ctx.fillRect(0, y + 7, 32, 1);
    const jointX = (p * 11 + 7) % 30;
    ctx.fillStyle = '#875a33';
    ctx.fillRect(jointX, y, 1, 8);
  }
  spriteCache.set('tile:woodFloor', c);
  return c;
}

/**
 * Calm botanical garden lawn tile without noisy random dots.
 */
export function getGrassTile2D() {
  const ext = getLoadedAsset2D('meadowGrass');
  if (ext) return ext;
  if (spriteCache.has('tile:grass')) return spriteCache.get('tile:grass');

  const { c, ctx } = makeCanvas(48, 48);
  ctx.fillStyle = '#6c9e50';
  ctx.fillRect(0, 0, 48, 48);
  ctx.fillStyle = '#74a857';
  ctx.fillRect(4, 6, 12, 6);
  ctx.fillRect(28, 26, 12, 6);
  ctx.fillStyle = '#58873f';
  ctx.fillRect(10, 14, 1, 3);
  ctx.fillRect(36, 12, 1, 3);
  ctx.fillStyle = '#fff8e8';
  ctx.fillRect(38, 38, 3, 1);
  ctx.fillRect(39, 37, 1, 3);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(39, 38, 1, 1);

  spriteCache.set('tile:grass', c);
  return c;
}

/**
 * Detailed 28x36 pixel-art flower sprite for all 6 species and 4 growth stages.
 * Anchor point: bottom-center (14, 34).
 */
export function getFlowerSprite2D(species, stage) {
  const key = `flower28:${species}:${stage}`;
  if (spriteCache.has(key)) return spriteCache.get(key);

  const { c, ctx } = makeCanvas(28, 36);
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };

  // Soft stem base shadow on soil
  px(10, 32, 8, 2, 'rgba(30, 18, 10, 0.32)');

  if (stage === 'sprout') {
    px(13, 25, 2, 8, '#3d7030');
    px(9, 24, 4, 2, '#63a646');
    px(8, 23, 3, 2, '#82c75e');
    px(15, 23, 4, 2, '#63a646');
    px(17, 22, 3, 2, '#82c75e');
    spriteCache.set(key, c);
    return c;
  }

  // Taller shaded stem & sculpted leaves
  const isTall = species === 'red_spider_lily' || species === 'sunflower' || species === 'lavender';
  const stemTop = isTall ? 13 : 16;
  px(13, stemTop, 2, 33 - stemTop, '#356629');
  px(13, stemTop, 1, 33 - stemTop, '#528f3d');

  // Left & right botanical leaves (Note: Lycoris radiata blooms on a slender naked scape or subtle basal blades)
  if (species === 'red_spider_lily') {
    px(10, 29, 3, 3, '#3d7330');
    px(15, 28, 3, 4, '#4e8a3e');
  } else {
    px(7, 24, 6, 3, '#3d7330');
    px(8, 23, 4, 2, '#68ab4b');
    px(15, 21, 6, 3, '#3d7330');
    px(16, 20, 4, 2, '#78bd59');
  }

  if (stage === 'growing') {
    px(10, stemTop - 2, 8, 4, '#528f3d');
    px(11, stemTop - 4, 6, 3, '#78bd59');
    px(12, stemTop - 5, 4, 2, '#96d973');
    spriteCache.set(key, c);
    return c;
  }

  const sp = FLOWER_SPECIES[species] || FLOWER_SPECIES.rose;

  if (stage === 'bud') {
    px(10, stemTop - 3, 8, 3, '#3d7330');
    px(10, stemTop - 8, 8, 6, sp.color);
    px(11, stemTop - 10, 6, 4, sp.accentColor);
    if (species === 'red_spider_lily') {
      // Distinct crimson pointed umbel buds
      px(8, stemTop - 7, 3, 4, '#b81d2c');
      px(17, stemTop - 7, 3, 4, '#d62839');
    }
    spriteCache.set(key, c);
    return c;
  }

  // MATURE BLOOMS (richly shaded & distinct per species)
  if (species === 'rose') {
    px(10, 16, 8, 2, '#356629');
    px(7, 7, 14, 10, '#8f1d2c');
    px(8, 5, 12, 11, '#c93446');
    px(9, 6, 10, 8, '#e34f60');
    px(10, 7, 7, 5, '#f58290');
    px(12, 8, 4, 3, '#ffb8c1');
    px(11, 10, 3, 2, '#a82334');
  } else if (species === 'tulip') {
    px(8, 7, 12, 10, '#cc6f18');
    px(8, 5, 3, 5, '#eb8f28');
    px(17, 5, 3, 5, '#eb8f28');
    px(12, 4, 4, 6, '#ffa938');
    px(9, 7, 10, 9, '#f59e2d');
    px(11, 7, 6, 7, '#ffc95c');
    px(12, 8, 3, 4, '#ffe89e');
  } else if (species === 'daisy') {
    // Crisp white petal ring with warm cream shading
    px(10, 3, 8, 4, '#fffdf7');
    px(10, 15, 8, 4, '#efe4ce');
    px(4, 8, 5, 6, '#fffdf7');
    px(19, 8, 5, 6, '#efe4ce');
    px(6, 5, 5, 4, '#fff9eb');
    px(17, 5, 5, 4, '#fff9eb');
    px(6, 13, 5, 4, '#efe4ce');
    px(17, 13, 5, 4, '#efe4ce');
    // Golden pollen disk
    px(10, 8, 8, 6, '#d9961a');
    px(11, 8, 6, 5, '#f7c538');
    px(12, 9, 3, 2, '#ffe985');
  } else if (species === 'sunflower') {
    // Large radiant golden crown
    px(5, 3, 18, 13, '#d68513');
    px(8, 1, 12, 17, '#f0a822');
    px(3, 6, 22, 7, '#f7be36');
    px(6, 3, 16, 13, '#ffd24c');
    // Dark textured seed center
    px(9, 5, 10, 9, '#3d2310');
    px(10, 6, 8, 7, '#593419');
    px(11, 7, 3, 2, '#7d4d29');
    px(15, 10, 2, 2, '#7d4d29');
  } else if (species === 'lavender') {
    // Aromatic tiered violet flower spikes
    px(13, 4, 2, 14, '#467a36');
    const tiers = [
      [12, 2, 4, 3, '#d8c2f7'],
      [9, 5, 4, 3, '#b48ee8'],
      [15, 6, 4, 3, '#9c71d6'],
      [9, 9, 4, 3, '#885bc4'],
      [15, 10, 4, 3, '#b48ee8'],
      [10, 13, 4, 3, '#6e44a8'],
      [14, 14, 4, 3, '#885bc4'],
    ];
    tiers.forEach(([x, y, w, h, col]) => px(x, y, w, h, col));
  } else if (species === 'red_spider_lily') {
    // Lycoris radiata: unmistakable radial umbel of recurved crimson petals + sweeping stamens
    // Long sweeping delicate stamens (back halo)
    px(2, 3, 3, 1, '#ff758f');
    px(4, 4, 4, 1, '#ff5c77');
    px(23, 3, 3, 1, '#ff758f');
    px(20, 4, 4, 1, '#ff5c77');
    px(6, 1, 2, 4, '#ff758f');
    px(11, 0, 1, 6, '#ff8fa3');
    px(16, 0, 1, 6, '#ff8fa3');
    px(20, 1, 2, 4, '#ff758f');
    // Golden anther tips on stamens
    px(2, 2, 1, 1, '#ffe066');
    px(6, 0, 1, 1, '#ffe066');
    px(11, 0, 1, 1, '#ffe066');
    px(16, 0, 1, 1, '#ffe066');
    px(21, 0, 1, 1, '#ffe066');
    px(25, 2, 1, 1, '#ffe066');
    // Recurved ruffled crimson spider petals
    px(7, 8, 14, 4, '#9e1122');
    px(8, 6, 12, 5, '#d62235');
    px(4, 10, 5, 2, '#e63547');
    px(3, 12, 3, 2, '#b81829');
    px(19, 10, 5, 2, '#e63547');
    px(22, 12, 3, 2, '#b81829');
    px(10, 5, 8, 3, '#f24b5c');
    px(6, 7, 4, 2, '#ff6b7b');
    px(18, 7, 4, 2, '#ff6b7b');
    // Bright core crown
    px(12, 7, 4, 3, '#ffccd5');
    px(13, 8, 2, 2, '#ffe066');
  } else if (species === 'chrysanthemum') {
    // Lush layered coral-peach pompon chrysanthemum
    px(10, 16, 8, 2, '#356629');
    px(6, 6, 16, 11, '#bf4c39');
    px(4, 8, 20, 7, '#db6550');
    px(7, 4, 14, 12, '#eb806a');
    px(8, 6, 12, 8, '#f7a58f');
    px(10, 7, 8, 5, '#ffd0b8');
    px(12, 8, 4, 3, '#ffe799');
  } else if (species === 'white_lily') {
    // Elegant star-shaped snowy-white lily with golden stamens
    px(11, 2, 6, 14, '#ede6d8');
    px(4, 7, 20, 5, '#ede6d8');
    px(6, 5, 16, 9, '#ffffff');
    px(4, 6, 5, 3, '#fffdf7');
    px(19, 6, 5, 3, '#fffdf7');
    px(12, 1, 4, 4, '#fffdf7');
    px(10, 14, 8, 3, '#dce6c8');
    // Pale green throat & golden stamens
    px(12, 8, 4, 4, '#d9e6b3');
    px(13, 6, 2, 2, '#f2c14e');
    px(10, 8, 2, 2, '#f2c14e');
    px(16, 8, 2, 2, '#f2c14e');
  } else if (species === 'peony') {
    // Lush layered pastel-pink peony
    px(9, 16, 10, 2, '#3c6e2f');
    px(5, 6, 18, 11, '#c96883');
    px(4, 8, 20, 7, '#e3849e');
    px(6, 4, 16, 12, '#f2a4b8');
    px(8, 6, 12, 8, '#fabfce');
    px(9, 7, 10, 5, '#ffdbe6');
    px(12, 8, 4, 3, '#fff0c2');
  } else if (species === 'hydrangea') {
    // Rounded cluster of blue & periwinkle hydrangea florets
    px(6, 16, 16, 3, '#417332');
    px(5, 5, 18, 12, '#5a82c2');
    px(4, 7, 20, 8, '#749cd6');
    px(7, 3, 14, 13, '#89b3eb');
    px(6, 6, 4, 4, '#aad0fa');
    px(12, 4, 4, 4, '#b5a8eb');
    px(17, 7, 4, 4, '#aad0fa');
    px(9, 10, 4, 4, '#c7bbf5');
    px(14, 11, 4, 4, '#99c2f5');
    px(12, 8, 3, 3, '#ebf3ff');
  } else if (species === 'cosmos') {
    px(10, 2, 8, 5, '#f08ca8');
    px(10, 14, 8, 5, '#f08ca8');
    px(4, 7, 6, 6, '#f5a6bc');
    px(18, 7, 6, 6, '#f5a6bc');
    px(6, 4, 5, 4, '#e37494');
    px(17, 4, 5, 4, '#e37494');
    px(6, 12, 5, 4, '#e37494');
    px(17, 12, 5, 4, '#e37494');
    px(11, 8, 6, 5, '#ffe066');
  } else if (species === 'gypsophila') {
    px(12, 5, 2, 13, '#4f853c');
    px(7, 9, 5, 2, '#5c9447');
    px(14, 8, 5, 2, '#5c9447');
    [[6, 6], [11, 2], [16, 4], [20, 7], [8, 12], [13, 8], [18, 11], [11, 13]].forEach(([x, y]) => {
      px(x, y, 3, 3, '#ffffff');
      px(x + 1, y + 1, 1, 1, '#e8e0c8');
    });
  } else if (species === 'iris') {
    px(10, 2, 8, 8, '#7d5ac7');
    px(11, 3, 6, 6, '#9d7ce3');
    px(5, 9, 8, 7, '#5c3ba3');
    px(15, 9, 8, 7, '#5c3ba3');
    px(7, 10, 4, 3, '#f2c64b');
    px(17, 10, 4, 3, '#f2c64b');
  } else if (species === 'dahlia') {
    px(5, 5, 18, 11, '#c74832');
    px(6, 3, 16, 14, '#eb6c54');
    px(8, 5, 12, 10, '#f5927d');
    px(10, 7, 8, 6, '#ffbfa8');
    px(12, 9, 4, 3, '#ffe49e');
  } else if (species === 'orchid') {
    px(5, 5, 18, 7, '#b06bd4');
    px(10, 2, 8, 6, '#c98be8');
    px(9, 10, 10, 7, '#8d4ab3');
    px(11, 9, 6, 5, '#f7d4e8');
    px(13, 10, 2, 2, '#ffe082');
  } else if (species === 'forget_me_not') {
    [[6, 5], [15, 4], [10, 10], [18, 10], [7, 13]].forEach(([x, y]) => {
      px(x, y, 5, 5, '#6ea8e8');
      px(x + 1, y + 1, 3, 3, '#ffe27a');
    });
  } else if (species === 'midnight_rose') {
    px(7, 5, 14, 11, '#2b132b');
    px(8, 3, 12, 11, '#4a2348');
    px(10, 5, 8, 7, '#6e2b52');
    px(11, 6, 5, 4, '#a63a5b');
    px(12, 8, 3, 2, '#2b132b');
  } else if (species === 'cherry_blossom') {
    // Ornamental mini cherry tree / blossom branch
    px(12, 12, 4, 10, '#6b442b');
    px(6, 9, 7, 3, '#6b442b');
    px(15, 8, 7, 3, '#6b442b');
    px(3, 4, 10, 7, '#f7bfd0');
    px(15, 3, 10, 7, '#f7bfd0');
    px(9, 6, 10, 7, '#ffd9e6');
    px(6, 6, 3, 2, '#fff5f8');
    px(18, 5, 3, 2, '#fff5f8');
  }

  spriteCache.set(key, c);
  return c;
}

export function getWateringCanSprite2D(toolId = 'basic_can') {
  if (toolId === 'basic_can') {
    const ext = getLoadedAsset2D('wateringCan');
    if (ext) return ext;
  }
  const cacheKey = `obj:watering-can:${toolId}`;
  if (spriteCache.has(cacheKey)) return spriteCache.get(cacheKey);

  const { c, ctx } = makeCanvas(24, 24);
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  const palettes = {
    basic_can: { handle: '#496e4d', body: '#5e8c63', hi: '#77a87c', trim: '#d18252', rose: '#e39b6b' },
    copper_can: { handle: '#8c4c24', body: '#c97b49', hi: '#e39b6b', trim: '#e8b44c', rose: '#f7d87c' },
    botanical_can: { handle: '#264f3b', body: '#3f7a5c', hi: '#5ea17e', trim: '#e5b84b', rose: '#fff0b3' },
  };
  const pal = palettes[toolId] || palettes.basic_can;

  px(3, 10, 3, 8, pal.handle);
  px(6, 9, 10, 11, pal.body);
  px(7, 9, 3, 11, pal.hi);
  px(6, 8, 10, 2, pal.trim);
  px(16, 12, 4, 3, pal.body);
  px(19, 9, 3, 4, pal.rose);
  if (toolId === 'botanical_can') {
    px(10, 13, 2, 2, '#f2a4b8');
    px(12, 12, 2, 2, '#ffe082');
  }
  spriteCache.set(cacheKey, c);
  return c;
}

export function getTreeSprite2D() {
  const ext = getLoadedAsset2D('treeCanopy');
  if (ext) return ext;
  if (spriteCache.has('obj:tree')) return spriteCache.get('obj:tree');

  const { c, ctx } = makeCanvas(40, 48);
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  px(10, 42, 20, 4, 'rgba(30, 45, 20, 0.3)');
  px(17, 29, 6, 14, '#6b4429');
  px(6, 12, 28, 17, '#37632c');
  px(9, 7, 22, 20, '#4b7f3b');
  px(13, 4, 14, 14, '#6fa856');
  spriteCache.set('obj:tree', c);
  return c;
}
