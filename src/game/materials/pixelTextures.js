import * as THREE from 'three';

const textureCache = new Map();

function createPixelCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return { canvas, ctx };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, transparent = false } = {}) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.colorSpace = THREE.SRGBColorSpace;

  if (repeatX !== 1 || repeatY !== 1) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
  } else {
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
  }

  texture.needsUpdate = true;
  texture.userData = { transparent };
  return texture;
}

/**
 * Deterministic pseudo-random helper for consistent pixel art noise.
 */
function seededNoise(x, y, seed = 1) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

function drawWoodPlanks(width, height, baseColors, seamColor, seed = 1) {
  const { canvas, ctx } = createPixelCanvas(width, height);
  const plankHeight = 8;

  for (let y = 0; y < height; y++) {
    const plankIndex = Math.floor(y / plankHeight);
    const isSeamY = y % plankHeight === 0;
    const xOffset = (plankIndex % 2) * (width / 2);

    for (let x = 0; x < width; x++) {
      const isSeamX = (x + xOffset) % (width / 2) === 0;
      if (isSeamY || isSeamX) {
        ctx.fillStyle = seamColor;
      } else {
        const n = seededNoise(x, y, seed + plankIndex * 3);
        const grain = seededNoise(Math.floor(x / 3), y, seed + 11);
        const idx = Math.min(
          baseColors.length - 1,
          Math.floor((n * 0.5 + grain * 0.5) * baseColors.length)
        );
        ctx.fillStyle = baseColors[idx];
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas;
}

function drawSoilTexture() {
  const { canvas, ctx } = createPixelCanvas(16, 16);
  const tones = ['#4a3222', '#563a28', '#3e291b', '#63442f', '#352216'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = seededNoise(x, y, 42);
      ctx.fillStyle = tones[Math.floor(n * tones.length)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Tiny compost / mineral specks
  ctx.fillStyle = '#785a40';
  ctx.fillRect(3, 5, 1, 1);
  ctx.fillRect(11, 12, 1, 1);
  ctx.fillRect(7, 2, 1, 1);
  return canvas;
}

function drawTerracottaTexture() {
  const { canvas, ctx } = createPixelCanvas(16, 16);
  const tones = ['#b85d3b', '#c76944', '#a85132', '#cf734e'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = seededNoise(x, y, 19);
      ctx.fillStyle = tones[Math.floor(n * tones.length)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Subtle rim highlight at top
  ctx.fillStyle = '#d9845f';
  ctx.fillRect(0, 0, 16, 2);
  ctx.fillStyle = '#914226';
  ctx.fillRect(0, 2, 16, 1);
  return canvas;
}

function drawWovenRugTexture() {
  const { canvas, ctx } = createPixelCanvas(32, 32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const border = x < 2 || x >= 30 || y < 2 || y >= 30;
      const innerBorder = x === 4 || x === 27 || y === 4 || y === 27;
      const weave = (x + y) % 2 === 0;

      if (border) {
        ctx.fillStyle = weave ? '#b85d43' : '#a34e36';
      } else if (innerBorder) {
        ctx.fillStyle = '#6c8c58';
      } else {
        ctx.fillStyle = weave ? '#efe1c6' : '#e4d3b3';
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Center botanical diamond motif
  const cx = 15;
  const cy = 15;
  ctx.fillStyle = '#6c8c58';
  for (let d = -4; d <= 4; d++) {
    ctx.fillRect(cx + d, cy - (4 - Math.abs(d)), 1, 1);
    ctx.fillRect(cx + d, cy + (4 - Math.abs(d)), 1, 1);
  }
  ctx.fillStyle = '#d97559';
  ctx.fillRect(cx - 1, cy - 1, 3, 3);
  return canvas;
}

function drawGrassTexture() {
  const { canvas, ctx } = createPixelCanvas(16, 16);
  const greens = ['#5e8f44', '#699c4c', '#53823c', '#74a854'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const n = seededNoise(x, y, 88);
      ctx.fillStyle = greens[Math.floor(n * greens.length)];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  // Tiny meadow wildflowers
  ctx.fillStyle = '#f6e383';
  ctx.fillRect(4, 3, 1, 1);
  ctx.fillRect(12, 11, 1, 1);
  ctx.fillStyle = '#fff5e4';
  ctx.fillRect(9, 6, 1, 1);
  return canvas;
}

function drawLeafClusterTexture() {
  const { canvas, ctx } = createPixelCanvas(16, 16);
  ctx.clearRect(0, 0, 16, 16);
  const greens = ['#3f6e32', '#4f853e', '#659e4c', '#7ab55c'];

  for (let y = 1; y < 15; y++) {
    for (let x = 1; x < 15; x++) {
      const dx = x - 7.5;
      const dy = y - 7.5;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const n = seededNoise(x, y, 31);
      if (dist < 5.5 + n * 1.8) {
        const shade = Math.min(
          greens.length - 1,
          Math.floor(((1 - y / 16) * 0.6 + n * 0.4) * greens.length)
        );
        ctx.fillStyle = greens[shade];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  return canvas;
}

function drawGlassTexture() {
  const { canvas, ctx } = createPixelCanvas(16, 16);
  ctx.fillStyle = 'rgba(210, 238, 248, 0.22)';
  ctx.fillRect(0, 0, 16, 16);
  // Subtle pixel window reflection streaks
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillRect(2, 2, 1, 3);
  ctx.fillRect(3, 2, 2, 1);
  ctx.fillRect(12, 11, 1, 2);
  // Thin border
  ctx.fillStyle = 'rgba(180, 215, 228, 0.4)';
  ctx.fillRect(0, 0, 16, 1);
  ctx.fillRect(0, 15, 16, 1);
  ctx.fillRect(0, 0, 1, 16);
  ctx.fillRect(15, 0, 1, 16);
  return canvas;
}

/**
 * Draws a 24x32 transparent pixel-art flower sprite for crossed-plane rendering.
 */
function drawFlowerSprite(species) {
  const { canvas, ctx } = createPixelCanvas(24, 32);
  ctx.clearRect(0, 0, 24, 32);

  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  // Shared stem & leaves
  const stemDark = '#3a6b2c';
  const stemLight = '#579642';
  const leafHighlight = '#75b557';

  // Stem base
  px(11, 14, 2, 18, stemDark);
  px(11, 14, 1, 18, stemLight);

  // Left & right leaves
  px(6, 22, 5, 2, stemDark);
  px(7, 21, 3, 2, stemLight);
  px(8, 21, 2, 1, leafHighlight);

  px(13, 19, 5, 2, stemDark);
  px(14, 18, 3, 2, stemLight);
  px(14, 18, 2, 1, leafHighlight);

  if (species === 'rose') {
    // Rich layered rose bloom
    px(7, 5, 10, 9, '#9e2835');
    px(8, 4, 8, 9, '#cf3c4c');
    px(9, 5, 6, 6, '#e85d6b');
    px(10, 6, 4, 3, '#f79ca5');
    px(11, 7, 2, 2, '#9e2835');
    // Sepals
    px(9, 13, 6, 2, stemDark);
  } else if (species === 'tulip') {
    // Cup-shaped golden-orange tulip
    px(7, 5, 10, 9, '#d67e22');
    px(8, 6, 8, 8, '#f2a638');
    px(7, 4, 3, 4, '#f2a638');
    px(14, 4, 3, 4, '#f2a638');
    px(10, 5, 4, 6, '#ffd269');
    px(11, 6, 2, 3, '#ffeaa1');
  } else if (species === 'daisy') {
    // White petals with sunny center
    px(9, 3, 6, 3, '#fff9ed');
    px(9, 12, 6, 3, '#fff9ed');
    px(6, 6, 3, 6, '#fff9ed');
    px(15, 6, 3, 6, '#fff9ed');
    px(7, 4, 3, 3, '#efe5d1');
    px(14, 4, 3, 3, '#efe5d1');
    px(7, 11, 3, 3, '#efe5d1');
    px(14, 11, 3, 3, '#efe5d1');
    // Yellow center
    px(9, 6, 6, 6, '#e6a825');
    px(10, 7, 4, 4, '#ffd24c');
  } else if (species === 'sunflower') {
    // Taller stem + big bright sunflower head
    px(11, 11, 2, 21, stemDark);
    px(11, 11, 1, 21, stemLight);
    // Outer petals
    px(5, 3, 14, 10, '#e3961b');
    px(7, 1, 10, 14, '#f5b82e');
    px(4, 5, 16, 6, '#ffd454');
    // Dark seed disk
    px(8, 4, 8, 8, '#4a2c16');
    px(9, 5, 6, 6, '#613b20');
    px(10, 6, 2, 2, '#7d4e2c');
  } else if (species === 'lavender') {
    // Tall purple spikes
    px(11, 10, 2, 22, stemLight);
    const purples = ['#6f48a3', '#8c62c4', '#b490e6', '#d1b8f5'];
    for (let row = 2; row <= 13; row += 2) {
      px(9, row, 2, 2, purples[row % 2 === 0 ? 1 : 0]);
      px(13, row + 1, 2, 2, purples[row % 2 === 0 ? 2 : 1]);
      px(11, row - 1, 2, 2, purples[2]);
    }
    px(11, 1, 2, 2, purples[3]);
  } else if (species === 'red_spider_lily') {
    // Long slender green stem
    px(11, 12, 2, 20, stemDark);
    px(11, 12, 1, 20, stemLight);
    // Curved radial crimson petals
    px(5, 7, 14, 3, '#b81d2c');
    px(7, 5, 10, 5, '#d62839');
    px(4, 9, 4, 2, '#f04a5a');
    px(16, 9, 4, 2, '#f04a5a');
    // Long delicate radial stamens
    px(3, 3, 2, 2, '#ff758f');
    px(8, 1, 1, 4, '#ff758f');
    px(12, 1, 1, 4, '#ff758f');
    px(15, 1, 1, 4, '#ff758f');
    px(19, 3, 2, 2, '#ff758f');
    px(11, 6, 2, 2, '#ffe066');
  } else if (species === 'chrysanthemum') {
    // Lush layered coral-peach pompon chrysanthemum
    px(6, 4, 12, 10, '#c7523e');
    px(5, 6, 14, 6, '#e06c55');
    px(7, 3, 10, 11, '#eb826c');
    px(8, 5, 8, 7, '#f7a58f');
    px(9, 6, 6, 4, '#ffd0b8');
    px(11, 7, 2, 2, '#ffe89e');
  } else if (species === 'white_lily') {
    // Graceful star-shaped white lily with golden stamens
    px(10, 2, 4, 12, '#f5efe2');
    px(5, 6, 14, 4, '#f5efe2');
    px(7, 4, 10, 8, '#ffffff');
    px(4, 5, 3, 3, '#fffdf8');
    px(17, 5, 3, 3, '#fffdf8');
    px(9, 13, 6, 2, '#d9e3c5');
    // Soft sage throat & golden anthers
    px(10, 7, 4, 3, '#dce8b5');
    px(11, 5, 2, 2, '#f2c14e');
    px(9, 7, 1, 1, '#f2c14e');
    px(14, 7, 1, 1, '#f2c14e');
  } else if (species === 'peony') {
    // Lush layered pastel-pink peony with rounded ruffled petals
    px(5, 5, 14, 10, '#cf6f8a');
    px(6, 3, 12, 11, '#e88ba5');
    px(4, 7, 16, 6, '#f2a4b8');
    px(7, 4, 10, 8, '#f7bccb');
    px(8, 6, 8, 5, '#ffd9e4');
    px(10, 7, 4, 3, '#fff0c4');
  } else if (species === 'hydrangea') {
    // Broad leaves & dense rounded cluster of soft-blue & violet florets
    px(6, 17, 5, 3, '#4c803b');
    px(13, 17, 5, 3, '#4c803b');
    px(5, 4, 14, 11, '#5d84c4');
    px(4, 6, 16, 7, '#759ed9');
    px(7, 3, 10, 11, '#8ab4eb');
    // Individual floret highlights in sky blue & soft violet
    px(6, 6, 3, 3, '#a9cdf7');
    px(11, 4, 3, 3, '#b5a8eb');
    px(15, 7, 3, 3, '#a9cdf7');
    px(9, 9, 3, 3, '#c6baf2');
    px(13, 10, 3, 3, '#97bef2');
    px(7, 11, 2, 2, '#d9e8ff');
    px(12, 7, 2, 2, '#eef5ff');
  } else if (species === 'cosmos') {
    // 8-petal airy pink cosmos with golden button center
    px(9, 2, 6, 4, '#f08ca8');
    px(9, 12, 6, 4, '#f08ca8');
    px(5, 6, 4, 6, '#f5a6bc');
    px(15, 6, 4, 6, '#f5a6bc');
    px(6, 4, 4, 4, '#e37494');
    px(14, 4, 4, 4, '#e37494');
    px(6, 10, 4, 4, '#e37494');
    px(14, 10, 4, 4, '#e37494');
    px(10, 7, 4, 4, '#ffe066');
  } else if (species === 'gypsophila') {
    // Airy branching spray of tiny white filler florets
    px(8, 12, 8, 2, stemLight);
    px(6, 7, 2, 6, stemLight);
    px(16, 8, 2, 5, stemLight);
    const specks = [
      [5, 5], [9, 3], [13, 4], [17, 6], [7, 9], [11, 7], [15, 10], [10, 11], [14, 2],
    ];
    specks.forEach(([sx, sy]) => {
      px(sx, sy, 2, 2, '#ffffff');
      px(sx, sy, 1, 1, '#f2ecd8');
    });
  } else if (species === 'iris') {
    // Tall architectural violet iris with golden beard
    px(9, 2, 6, 7, '#7d5ac7');
    px(10, 3, 4, 5, '#9d7ce3');
    px(5, 8, 6, 6, '#5c3ba3');
    px(13, 8, 6, 6, '#5c3ba3');
    px(7, 9, 3, 3, '#f2c64b');
    px(14, 9, 3, 3, '#f2c64b');
  } else if (species === 'dahlia') {
    // Geometric layered coral-peach dahlia bloom
    px(5, 4, 14, 10, '#c74832');
    px(6, 3, 12, 12, '#eb6c54');
    px(7, 5, 10, 8, '#f5927d');
    px(9, 6, 6, 6, '#ffbfa8');
    px(11, 8, 2, 2, '#ffe49e');
  } else if (species === 'orchid') {
    // Graceful orchid wings & spotted lip
    px(5, 5, 14, 6, '#b06bd4');
    px(9, 2, 6, 5, '#c98be8');
    px(8, 9, 8, 6, '#8d4ab3');
    px(10, 8, 4, 4, '#f7d4e8');
    px(11, 9, 2, 2, '#ffe082');
  } else if (species === 'forget_me_not') {
    // Cluster of tiny sky-blue blossoms with golden eyes
    const clusters = [[6, 5], [13, 4], [9, 9], [15, 9], [7, 11]];
    clusters.forEach(([fx, fy]) => {
      px(fx, fy, 4, 4, '#6ea8e8');
      px(fx + 1, fy + 1, 2, 2, '#ffe27a');
    });
  } else if (species === 'midnight_rose') {
    // Deep velvety plum-crimson rose
    px(7, 5, 10, 9, '#2b132b');
    px(8, 4, 8, 9, '#4a2348');
    px(9, 5, 6, 6, '#6e2b52');
    px(10, 6, 4, 3, '#a63a5b');
    px(11, 7, 2, 2, '#2b132b');
  } else if (species === 'cherry_blossom') {
    // Woody branch twig with soft pink sakura clusters
    px(11, 10, 2, 22, '#6b442b');
    px(7, 8, 5, 2, '#6b442b');
    px(12, 6, 5, 2, '#6b442b');
    px(4, 4, 6, 5, '#f7bfd0');
    px(13, 3, 6, 5, '#f7bfd0');
    px(9, 7, 6, 5, '#ffd9e6');
    px(6, 5, 2, 2, '#fff5f8');
    px(15, 4, 2, 2, '#fff5f8');
  }

  return canvas;
}

/**
 * Retrieves a cached Three.js CanvasTexture with NearestFilter pixel-art styling.
 *
 * @param {string} key
 * @param {object} [options]
 * @returns {THREE.CanvasTexture}
 */
export function getPixelTexture(key, options = {}) {
  const repeatX = options.repeatX ?? 1;
  const repeatY = options.repeatY ?? 1;
  const cacheKey = `${key}:${repeatX}x${repeatY}`;

  if (textureCache.has(cacheKey)) {
    return textureCache.get(cacheKey);
  }

  let canvas;
  let transparent = false;

  switch (key) {
    case 'woodFloor':
      canvas = drawWoodPlanks(
        32,
        32,
        ['#b07d4f', '#a17044', '#bd8958', '#96663d'],
        '#6e4726',
        1
      );
      break;
    case 'woodBeam':
      canvas = drawWoodPlanks(
        16,
        16,
        ['#694429', '#5c3b23', '#754d30', '#52341e'],
        '#3d2514',
        5
      );
      break;
    case 'woodLight':
      canvas = drawWoodPlanks(
        16,
        16,
        ['#cfa06b', '#c2935e', '#d9ad79', '#b88853'],
        '#8c6137',
        9
      );
      break;
    case 'soil':
      canvas = drawSoilTexture();
      break;
    case 'terracotta':
      canvas = drawTerracottaTexture();
      break;
    case 'rug':
      canvas = drawWovenRugTexture();
      break;
    case 'grass':
      canvas = drawGrassTexture();
      break;
    case 'leaf':
      canvas = drawLeafClusterTexture();
      transparent = true;
      break;
    case 'glass':
      canvas = drawGlassTexture();
      transparent = true;
      break;
    case 'flower_rose':
      canvas = drawFlowerSprite('rose');
      transparent = true;
      break;
    case 'flower_tulip':
      canvas = drawFlowerSprite('tulip');
      transparent = true;
      break;
    case 'flower_daisy':
      canvas = drawFlowerSprite('daisy');
      transparent = true;
      break;
    case 'flower_sunflower':
      canvas = drawFlowerSprite('sunflower');
      transparent = true;
      break;
    case 'flower_lavender':
      canvas = drawFlowerSprite('lavender');
      transparent = true;
      break;
    case 'flower_red_spider_lily':
      canvas = drawFlowerSprite('red_spider_lily');
      transparent = true;
      break;
    case 'flower_chrysanthemum':
      canvas = drawFlowerSprite('chrysanthemum');
      transparent = true;
      break;
    case 'flower_white_lily':
      canvas = drawFlowerSprite('white_lily');
      transparent = true;
      break;
    case 'flower_peony':
      canvas = drawFlowerSprite('peony');
      transparent = true;
      break;
    case 'flower_hydrangea':
      canvas = drawFlowerSprite('hydrangea');
      transparent = true;
      break;
    default:
      canvas = drawWoodPlanks(
        16,
        16,
        ['#cfa06b', '#c2935e'],
        '#8c6137',
        1
      );
      break;
  }

  const texture = finalizeTexture(canvas, { repeatX, repeatY, transparent });
  textureCache.set(cacheKey, texture);
  return texture;
}
