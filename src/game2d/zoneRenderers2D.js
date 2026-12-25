import { COLLECTION_POTS_CONFIG } from '../constants/gameConfig.js';
import { getAmeliaFrame2D, AMELIA_ANIMATIONS } from './ameliaSpritesheet.js';
import { getLoadedAsset2D } from './assetLoader2D.js';
import { getFlowerSprite2D, getTreeSprite2D } from './pixelSprites2D.js';

/**
 * Renderiza el escenario 2D completo del Jardín del Valle (`village_garden`),
 * devolviendo los `drawables` ordenados por profundidad para mezclar con el jugador.
 */
export function renderVillageGarden2D({
  ctx,
  w,
  h,
  PPM,
  tSec,
  toScreenX,
  toScreenY,
  grassPattern,
  reduceAnimations,
}) {
  // 1. Sunlit Meadow Lawn
  ctx.save();
  ctx.translate(toScreenX(0), toScreenY(0));
  ctx.fillStyle = grassPattern || '#6c9e50';
  ctx.fillRect(-w * 2, -h * 2, w * 4, h * 4);
  ctx.restore();

  // 2. Central Circular Stone Plaza (X=0, Z=-0.2)
  const cx = toScreenX(0);
  const cy = toScreenY(-0.2);
  const plazaR = Math.round(3.3 * PPM);
  ctx.fillStyle = '#b9ae9a';
  ctx.beginPath();
  ctx.ellipse(cx, cy, plazaR + 5, Math.round((plazaR + 5) * 0.88), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#dcd4c6';
  ctx.beginPath();
  ctx.ellipse(cx, cy, plazaR, Math.round(plazaR * 0.88), 0, 0, Math.PI * 2);
  ctx.fill();

  // Subtle cobbled tile pattern lines inside plaza
  ctx.strokeStyle = 'rgba(130, 118, 98, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.round(plazaR * 0.68), Math.round(plazaR * 0.6), 0, 0, Math.PI * 2);
  ctx.stroke();

  // 3. Curved Stepping Stone Paths connecting Greenhouse, Fountain, Market & South vista
  const stones = [
    [-4.4, -5.6, 68, 28],
    [-4.1, -4.6, 62, 24],
    [-3.3, -3.7, 58, 24],
    [-2.4, -2.8, 56, 24],
    [4.6, -5.4, 68, 28],
    [4.2, -4.4, 62, 24],
    [3.3, -3.5, 58, 24],
    [2.4, -2.6, 56, 24],
    [-2.7, 0.5, 54, 24],
    [2.7, 0.5, 54, 24],
    [0, 2.3, 66, 26],
    [-0.15, 3.3, 60, 24],
    [0.14, 4.3, 62, 24],
    [0, 5.3, 58, 24],
    [0, 6.4, 60, 24],
    [0, 7.5, 56, 22],
  ];
  stones.forEach(([sx, sz, sw, sh], i) => {
    const px = toScreenX(sx) - sw / 2;
    const py = toScreenY(sz) - sh / 2;
    ctx.fillStyle = '#537e3c';
    ctx.fillRect(px - 2, py + 3, sw + 4, sh + 2);
    ctx.fillStyle = i % 2 === 0 ? '#dbd3c5' : '#d2c9b9';
    ctx.fillRect(px, py, sw, sh);
    ctx.fillStyle = '#ede6d8';
    ctx.fillRect(px + 4, py + 3, sw - 12, 5);
  });

  // 4. Perimeter Rustic Split-Rail Wooden Fences
  const leftFenceX = toScreenX(-11.6);
  const rightFenceX = toScreenX(11.6);
  const topFenceY = toScreenY(-10.2);
  const botFenceY = toScreenY(10.2);
  ctx.fillStyle = '#6b4428';
  ctx.fillRect(leftFenceX - 5, topFenceY, 10, botFenceY - topFenceY);
  ctx.fillRect(rightFenceX - 5, topFenceY, 10, botFenceY - topFenceY);
  ctx.fillRect(leftFenceX, botFenceY - 6, toScreenX(-1.4) - leftFenceX, 10);
  ctx.fillRect(toScreenX(1.4), botFenceY - 6, rightFenceX - toScreenX(1.4), 10);

  // 5. Depth-sorted Entities
  const drawables = [];
  const ghExtImg = getLoadedAsset2D('greenhouseExterior');
  const mktExtImg = getLoadedAsset2D('marketExterior');
  const fountainImg = getLoadedAsset2D('plazaFountain');
  const treeSprite = getTreeSprite2D();

  // Building 1: Exterior of Greenhouse (NW, X=-4.4, Z=-6.4) with "Petal Valley" sign
  drawables.push({
    sortZ: -6.35,
    draw: () => {
      const bx = toScreenX(-4.4);
      const by = toScreenY(-6.3);
      const bw = Math.round(7.6 * PPM);
      const bh = Math.round(4.9 * PPM);
      if (ghExtImg) {
        ctx.drawImage(ghExtImg, Math.round(bx - bw / 2), Math.round(by - bh + 18), bw, bh);
      } else {
        ctx.fillStyle = '#bfe6f5';
        ctx.fillRect(Math.round(bx - bw / 2), Math.round(by - bh + 18), bw, bh);
      }
      // Crisp legible "Petal Valley" wooden sign
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(bx - 52, by - bh + 92, 104, 22);
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(bx - 49, by - bh + 95, 98, 16);
      ctx.fillStyle = '#3b2414';
      ctx.font = '700 11px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Petal Valley', bx, by - bh + 104);
    },
  });

  // Building 2: Exterior of Botanical Market (NE, X=+4.6, Z=-6.1) with "Mercado Botánico" sign
  drawables.push({
    sortZ: -6.15,
    draw: () => {
      const bx = toScreenX(4.6);
      const by = toScreenY(-6.1);
      const bw = Math.round(6.6 * PPM);
      const bh = Math.round(4.7 * PPM);
      if (mktExtImg) {
        ctx.drawImage(mktExtImg, Math.round(bx - bw / 2), Math.round(by - bh + 18), bw, bh);
      } else {
        ctx.fillStyle = '#c99663';
        ctx.fillRect(Math.round(bx - bw / 2), Math.round(by - bh + 18), bw, bh);
      }
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(bx - 64, by - bh + 72, 128, 22);
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(bx - 61, by - bh + 75, 122, 16);
      ctx.fillStyle = '#3b2414';
      ctx.font = '700 11px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Mercado Botánico', bx, by - bh + 84);
    },
  });

  // Directional Wooden Signpost (-0.2, -3.4) with real legible planks
  drawables.push({
    sortZ: -3.25,
    draw: () => {
      const sx = toScreenX(-0.2);
      const sy = toScreenY(-3.4);
      ctx.fillStyle = 'rgba(32, 20, 10, 0.24)';
      ctx.fillRect(sx - 12, sy + 2, 24, 6);
      ctx.fillStyle = '#6b4428';
      ctx.fillRect(sx - 4, sy - 50, 8, 54);
      // Left plank: ← Invernadero
      ctx.fillStyle = '#e8cfa6';
      ctx.fillRect(sx - 86, sy - 50, 86, 17);
      ctx.strokeStyle = '#5c3a21';
      ctx.lineWidth = 2;
      ctx.strokeRect(sx - 86, sy - 50, 86, 17);
      ctx.fillStyle = '#3b2414';
      ctx.font = '700 10px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('← Invernadero', sx - 43, sy - 41);
      // Right plank: Mercado Botánico →
      ctx.fillStyle = '#edd7b2';
      ctx.fillRect(sx, sy - 31, 102, 17);
      ctx.strokeRect(sx, sy - 31, 102, 17);
      ctx.fillStyle = '#3b2414';
      ctx.fillText('Mercado Botánico →', sx + 51, sy - 22);
    },
  });

  // Central Stone Fountain (0, -0.2) with animated shimmering ripples
  drawables.push({
    sortZ: 0.35,
    draw: () => {
      const fx = toScreenX(0);
      const fy = toScreenY(-0.2);
      const fw = 128;
      const fh = 116;
      if (fountainImg) {
        ctx.drawImage(fountainImg, Math.round(fx - fw / 2), Math.round(fy - fh * 0.62), fw, fh);
      } else {
        ctx.fillStyle = '#6ec6df';
        ctx.beginPath();
        ctx.arc(fx, fy, 42, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduceAnimations) {
        const ripple = (tSec * 1.3) % 1;
        ctx.strokeStyle = `rgba(225, 250, 255, ${(1 - ripple) * 0.7})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(fx, fy - 4, 14 + ripple * 24, 7 + ripple * 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
  });

  // West & East Artisanal Benches
  [
    { x: -4.2, z: 0.6 },
    { x: 4.2, z: 0.6 },
  ].forEach((b) => {
    drawables.push({
      sortZ: b.z + 0.35,
      draw: () => {
        const bx = toScreenX(b.x);
        const by = toScreenY(b.z);
        ctx.fillStyle = 'rgba(28, 38, 18, 0.26)';
        ctx.fillRect(bx - 42, by + 6, 84, 12);
        ctx.fillStyle = '#6b4428';
        ctx.fillRect(bx - 38, by - 22, 76, 14);
        ctx.fillStyle = '#c99663';
        ctx.fillRect(bx - 40, by - 10, 80, 16);
        ctx.fillStyle = '#5c3a21';
        ctx.fillRect(bx - 36, by + 6, 8, 10);
        ctx.fillRect(bx + 28, by + 6, 8, 10);
      },
    });
  });

  // Decorative Bushes & Wildflowers
  [
    [-7.5, -5.0, 'rose'],
    [-1.1, -5.6, 'daisy'],
    [1.1, -5.6, 'tulip'],
    [8.2, -5.0, 'peony'],
    [-6.2, 4.2, 'lavender'],
    [6.2, 4.2, 'hydrangea'],
    [-3.2, 7.0, 'sunflower'],
    [3.2, 7.0, 'chrysanthemum'],
  ].forEach(([fx, fz, sp], idx) => {
    drawables.push({
      sortZ: fz + 0.35,
      draw: () => {
        const sx = toScreenX(fx);
        const sy = toScreenY(fz);
        ctx.fillStyle = '#477838';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 20, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#639e4e';
        ctx.beginPath();
        ctx.ellipse(sx - 3, sy - 4, 15, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        const fl = getFlowerSprite2D(sp, 'mature');
        const sway = reduceAnimations ? 0 : Math.sin(tSec * 1.8 + idx) * 1.3;
        ctx.drawImage(fl, Math.round(sx - 8 + sway), Math.round(sy - 36), 36, 44);
      },
    });
  });

  // Perimeter Meadow Trees (3 lush variants: lush, garden, blossom)
  [
    [-9.6, 6.8, 'lush'],
    [9.6, 6.8, 'blossom'],
    [-9.8, -1.0, 'lush'],
    [9.8, -1.0, 'garden'],
    [-10.6, -7.2, 'blossom'],
    [10.4, -7.0, 'lush'],
  ].forEach(([tx, tz, variant]) => {
    drawables.push({
      sortZ: tz + 0.55,
      draw: () => {
        const sx = toScreenX(tx);
        const sy = toScreenY(tz);
        const w = variant === 'garden' ? 80 : 96;
        const h = variant === 'garden' ? 92 : 110;
        ctx.drawImage(treeSprite, Math.round(sx - w / 2), Math.round(sy - h * 0.82), w, h);
        if (variant === 'blossom') {
          ctx.fillStyle = '#f7c1d0';
          ctx.fillRect(sx - 22, sy - 64, 10, 8);
          ctx.fillRect(sx + 10, sy - 70, 10, 8);
          ctx.fillStyle = '#fff2e6';
          ctx.fillRect(sx - 4, sy - 78, 9, 7);
          ctx.fillRect(sx + 18, sy - 54, 8, 7);
        }
      },
    });
  });

  // South Wooden Archway Portal to Collection Garden (0, 9.2)
  drawables.push({
    sortZ: 9.2,
    draw: () => {
      const gx = toScreenX(0);
      const gy = toScreenY(9.2);
      ctx.fillStyle = '#6b4428';
      ctx.fillRect(gx - 56, gy - 58, 9, 60);
      ctx.fillRect(gx + 47, gy - 58, 9, 60);
      ctx.fillStyle = '#754b2c';
      ctx.fillRect(gx - 64, gy - 64, 128, 12);
      ctx.fillStyle = '#e9dec8';
      ctx.fillRect(gx - 54, gy - 54, 108, 18);
      ctx.fillStyle = '#3b2414';
      ctx.font = '700 10px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Jardín de Colección ↓', gx, gy - 45);
    },
  });

  return drawables;
}

/**
 * Renderiza el Jardín de Colección 2D (`collection_garden`) con sus canteros,
 * senderos de piedra, cerezos ornamentales y las 16 estaciones de cultivo.
 */
export function renderCollectionGarden2D({
  ctx,
  w,
  h,
  PPM,
  tSec,
  toScreenX,
  toScreenY,
  grassPattern,
  plants,
  reduceAnimations,
}) {
  ctx.save();
  ctx.translate(toScreenX(0), toScreenY(0));
  ctx.fillStyle = grassPattern || '#6c9e50';
  ctx.fillRect(-w * 2, -h * 2, w * 4, h * 4);
  ctx.restore();

  [
    [0, 5.4, 72, 46],
    [0, 3.8, 68, 46],
    [0, 2.2, 68, 46],
    [0, 0.4, 72, 50],
    [0, -1.4, 68, 46],
    [0, -3.2, 68, 46],
    [-1.6, -2.4, 58, 40],
    [1.6, -2.4, 58, 40],
    [-1.6, 2.0, 58, 40],
    [1.6, 2.0, 58, 40],
  ].forEach(([sx, sz, sw, sh], idx) => {
    const px = toScreenX(sx) - sw / 2;
    const py = toScreenY(sz) - sh / 2;
    ctx.fillStyle = idx % 2 === 0 ? '#d8d0c0' : '#ccc3b2';
    ctx.fillRect(px, py, sw, sh);
  });

  const drawables = [];

  [
    { x: -3.95, z: -2.4, w: 2.4, h: 2.9 },
    { x: -3.95, z: 2.2, w: 2.4, h: 2.9 },
    { x: 3.95, z: -2.4, w: 2.4, h: 2.9 },
    { x: 3.95, z: 1.4, w: 2.4, h: 1.5 },
    { x: -2.2, z: -5.3, w: 1.35, h: 1.35 },
    { x: 2.2, z: -5.3, w: 1.35, h: 1.35 },
  ].forEach((b) => {
    drawables.push({
      sortZ: b.z + b.h / 2 - 0.35,
      draw: () => {
        const bx = toScreenX(b.x - b.w / 2);
        const by = toScreenY(b.z - b.h / 2);
        const bw = Math.round(b.w * PPM);
        const bh = Math.round(b.h * PPM);
        ctx.fillStyle = '#6b4428';
        ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#4e3422';
        ctx.fillRect(bx + 6, by + 6, bw - 12, bh - 12);
      },
    });
  });

  COLLECTION_POTS_CONFIG.forEach((pot, idx) => {
    const plant = plants[pot.id];
    drawables.push({
      sortZ: pot.position[2],
      draw: () => {
        const fx = toScreenX(pot.position[0]);
        const fy = toScreenY(pot.position[2]);
        if (!plant) {
          ctx.fillStyle = '#b56345';
          ctx.fillRect(fx - 12, fy - 12, 24, 14);
          ctx.fillStyle = '#573a26';
          ctx.fillRect(fx - 9, fy - 10, 18, 4);
          return;
        }
        if (plant.isWatered && plant.stage !== 'mature') {
          ctx.fillStyle = 'rgba(66, 133, 168, 0.55)';
          ctx.beginPath();
          ctx.ellipse(fx, fy - 4, 13, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        if (plant.stage === 'mature') {
          ctx.fillStyle = 'rgba(247, 212, 104, 0.48)';
          ctx.beginPath();
          ctx.ellipse(fx, fy - 4, 15, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        const swayX =
          !reduceAnimations && plant.stage !== 'sprout'
            ? Math.sin(tSec * 1.8 + idx) * 1.3
            : 0;
        const sprite = getFlowerSprite2D(plant.species, plant.stage);
        const sz = pot.species === 'cherry_blossom' ? 60 : 46;
        ctx.drawImage(sprite, Math.round(fx - sz / 2 + swayX), fy - sz + 4, sz, sz);
      },
    });
  });

  drawables.push({
    sortZ: 7.0,
    draw: () => {
      const gx = toScreenX(0);
      const gy = toScreenY(7.0);
      ctx.fillStyle = '#6b4428';
      ctx.fillRect(gx - 54, gy - 54, 8, 56);
      ctx.fillRect(gx + 46, gy - 54, 8, 56);
      ctx.fillStyle = '#e9dec8';
      ctx.fillRect(gx - 48, gy - 50, 96, 18);
      ctx.fillStyle = '#3b2414';
      ctx.font = '700 10px Fredoka, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('↑ Jardín del Valle', gx, gy - 41);
    },
  });

  return drawables;
}

/**
 * Renderiza el interior 2D del Mercado Botánico (`botanical_market`) con
 * Amelia físicamente animada detrás del mostrador.
 */
let ameliaGreetUntil2D = 0;
let ameliaWasNear2D = false;

export function renderBotanicalMarket2D({
  ctx,
  w,
  h,
  PPM,
  tSec,
  toScreenX,
  toScreenY,
  woodPattern,
  grassPattern,
  player,
  activeNpcId,
  activeModal,
  lastActionEvent,
  reduceAnimations,
}) {
  // 1. Exterior grass border around shop
  ctx.save();
  ctx.translate(toScreenX(0), toScreenY(0));
  ctx.fillStyle = grassPattern || '#6c9e50';
  ctx.fillRect(-w * 2, -h * 2, w * 4, h * 4);
  ctx.restore();

  const floorX = toScreenX(-4.6);
  const floorY = toScreenY(-5.0);
  const floorW = Math.round(9.2 * PPM);
  const floorH = Math.round(10.0 * PPM);
  const northWallH = 74;

  // Exterior drop shadow
  ctx.fillStyle = 'rgba(28, 38, 18, 0.3)';
  ctx.fillRect(floorX - 12, floorY - northWallH + 12, floorW + 24, floorH + northWallH + 8);

  // 2. Oblique North Interior Wall with Paned Windows & Sage Curtains
  const wallTopY = floorY - northWallH;
  ctx.fillStyle = '#557d4a'; // Sage pitched roof trim
  ctx.fillRect(floorX - 12, wallTopY - 12, floorW + 24, 16);
  ctx.fillStyle = '#f2e6cf';
  ctx.fillRect(floorX, wallTopY + 4, floorW, northWallH - 4);
  ctx.fillStyle = '#c4925e';
  ctx.fillRect(floorX, floorY - 22, floorW, 22);

  // Two sunlit back windows with sage curtains
  [-2.3, 2.3].forEach((wx) => {
    const winX = toScreenX(wx) - 36;
    const winY = wallTopY + 12;
    ctx.fillStyle = '#6b4428';
    ctx.fillRect(winX - 3, winY - 3, 78, 44);
    ctx.fillStyle = '#dff2fc';
    ctx.fillRect(winX, winY, 72, 38);
    ctx.fillStyle = '#6d9163';
    ctx.fillRect(winX, winY, 12, 38);
    ctx.fillRect(winX + 60, winY, 12, 38);
  });

  // Framed botanical chart behind Amelia
  const chartX = toScreenX(0) - 24;
  ctx.fillStyle = '#6b4428';
  ctx.fillRect(chartX, wallTopY + 14, 48, 36);
  ctx.fillStyle = '#fbf4e4';
  ctx.fillRect(chartX + 4, wallTopY + 18, 40, 28);
  ctx.fillStyle = '#5d8752';
  ctx.fillRect(chartX + 22, wallTopY + 24, 4, 16);
  ctx.fillStyle = '#f2a4b8';
  ctx.fillRect(chartX + 18, wallTopY + 21, 12, 8);

  // 3. Honey-Oak Plank Floor
  ctx.save();
  ctx.beginPath();
  ctx.rect(floorX, floorY, floorW, floorH);
  ctx.clip();
  ctx.translate(floorX, floorY);
  ctx.fillStyle = woodPattern || '#ba8759';
  ctx.fillRect(0, 0, floorW, floorH);
  ctx.restore();

  // Warm lantern glow
  const glow = ctx.createRadialGradient(
    toScreenX(0),
    toScreenY(-1.6),
    12,
    toScreenX(0),
    toScreenY(-1.6),
    180
  );
  glow.addColorStop(0, 'rgba(255, 226, 156, 0.28)');
  glow.addColorStop(1, 'rgba(255, 226, 156, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(floorX, floorY, floorW, floorH);

  // 4. Woven Sage & Cream Runner Rug
  const rugX = toScreenX(-1.1);
  const rugY = toScreenY(-1.0);
  const rugW = Math.round(2.2 * PPM);
  const rugH = Math.round(5.0 * PPM);
  ctx.fillStyle = '#f0e4cc';
  ctx.fillRect(rugX, rugY, rugW, rugH);
  ctx.strokeStyle = '#5d8752';
  ctx.lineWidth = 5;
  ctx.strokeRect(rugX + 4, rugY + 4, rugW - 8, rugH - 8);

  // Side & south walls + exit door
  ctx.fillStyle = '#5c3b23';
  ctx.fillRect(floorX - 8, floorY, 8, floorH + 8);
  ctx.fillRect(floorX + floorW, floorY, 8, floorH + 8);
  ctx.fillRect(floorX - 8, floorY + floorH, floorW + 16, 10);
  ctx.fillStyle = '#c97a53';
  ctx.fillRect(toScreenX(-0.8), floorY + floorH - 22, Math.round(1.6 * PPM), 20);
  ctx.fillStyle = '#bfe4f5';
  ctx.fillRect(toScreenX(-0.7), floorY + floorH + 1, Math.round(1.4 * PPM), 6);

  const drawables = [];

  // 5. Amelia physically present behind the counter at (x, -2.55)
  // Feet grounded behind the counter (`sortZ: -2.45` < counter `sortZ: -1.35`) so lower body is occluded naturally!
  const distToAmelia = Math.hypot(player.x - 0, player.z - -1.9);
  const isNearAmelia = distToAmelia < 3.4;
  if (isNearAmelia && !ameliaWasNear2D) {
    ameliaGreetUntil2D = tSec + 1.9;
  }
  ameliaWasNear2D = isNearAmelia;

  const isCelebrating =
    lastActionEvent?.type === 'marketBuy' &&
    Date.now() - lastActionEvent.timestamp < 2200;

  const isTalkingAmelia =
    activeNpcId === 'amelia' && (activeModal === 'npc-dialogue' || activeModal === 'market');

  const ameliaAction = isCelebrating
    ? 'celebrate'
    : isTalkingAmelia
      ? 'talk'
      : tSec < ameliaGreetUntil2D && isNearAmelia
        ? 'greet'
        : Math.sin(tSec * 0.45) > -0.2
          ? 'work'
          : 'idle';
  const ameliaCfg = AMELIA_ANIMATIONS[ameliaAction] || AMELIA_ANIMATIONS.idle;
  const ameliaFrame = reduceAnimations ? 0 : Math.floor(tSec * ameliaCfg.fps);
  const ameliaPatrolX = 0;

  drawables.push({
    sortZ: -2.45,
    draw: () => {
      const ax = toScreenX(ameliaPatrolX);
      const ay = toScreenY(-2.55);
      const sprite = getAmeliaFrame2D(ameliaAction, ameliaFrame);
      ctx.drawImage(sprite, Math.round(ax - 30), Math.round(ay - 68), 60, 82);
    },
  });

  // 6. Central Handcrafted Shop Counter at (0, -1.85) with exhibited products
  drawables.push({
    sortZ: -1.35,
    draw: () => {
      const cx = toScreenX(-1.9);
      const cy = toScreenY(-2.3);
      const cw = Math.round(3.8 * PPM);
      const ch = Math.round(1.0 * PPM);
      ctx.fillStyle = 'rgba(32, 20, 10, 0.24)';
      ctx.fillRect(cx + 4, cy + 8, cw, ch);
      ctx.fillStyle = '#754b2c';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = '#cfa06b';
      ctx.fillRect(cx + 2, cy + 2, cw - 4, ch - 18);
      // Seed packets (Peony & Hydrangea)
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(cx + 18, cy + 6, 14, 16);
      ctx.fillStyle = '#f2a4b8';
      ctx.fillRect(cx + 21, cy + 9, 8, 8);
      ctx.fillStyle = '#fbf4e4';
      ctx.fillRect(cx + 38, cy + 6, 14, 16);
      ctx.fillStyle = '#7da8e3';
      ctx.fillRect(cx + 41, cy + 9, 8, 8);
      // Copper & Botanical watering cans on counter
      ctx.fillStyle = '#c97b49';
      ctx.fillRect(cx + cw - 68, cy + 7, 16, 14);
      ctx.fillStyle = '#e8b44c';
      ctx.fillRect(cx + cw - 68, cy + 5, 16, 3);
      ctx.fillStyle = '#3f7a5c';
      ctx.fillRect(cx + cw - 40, cy + 6, 18, 15);
      ctx.fillStyle = '#e5b84b';
      ctx.fillRect(cx + cw - 40, cy + 4, 18, 3);
      // Silk ribbon spools
      ctx.fillStyle = '#8ab082';
      ctx.fillRect(cx + cw / 2 + 6, cy + 12, 9, 10);
      ctx.fillStyle = '#a88bd1';
      ctx.fillRect(cx + cw / 2 + 18, cy + 12, 9, 10);
      ctx.fillStyle = '#e8b948';
      ctx.fillRect(cx + cw / 2 + 30, cy + 12, 9, 10);
    },
  });

  // 7. Left & Right Stocked Shelving Units
  [
    { x: -4.05, colors: ['#f2a4b8', '#7da8e3', '#c46a47', '#6d9163'] },
    { x: 4.05, colors: ['#f7ebd5', '#2c3d63', '#e8f0e4', '#e8b948'] },
  ].forEach((shelf) => {
    drawables.push({
      sortZ: 2.1,
      draw: () => {
        const sx = toScreenX(shelf.x - 0.42);
        const sy = toScreenY(-2.3);
        const sw = Math.round(0.84 * PPM);
        const sh = Math.round(4.4 * PPM);
        ctx.fillStyle = '#754b2c';
        ctx.fillRect(sx, sy, sw, sh);
        ctx.fillStyle = '#b88654';
        ctx.fillRect(sx + 4, sy + 6, sw - 8, sh - 12);
        shelf.colors.forEach((col, i) => {
          ctx.fillStyle = col;
          ctx.fillRect(sx + 9, sy + 18 + i * 48, sw - 18, 28);
        });
      },
    });
  });

  return drawables;
}
