import * as THREE from 'three';

const signTextureCache = new Map();

/**
 * Generates a crisp, cached artisanal wooden sign CanvasTexture with real legible text.
 * Works identically across all graphics profiles (low, medium, high) and avoids z-fighting.
 */
export function getWoodenSignTexture(
  text,
  {
    bgColor = '#fbf3e4',
    borderColor = '#5c3a21',
    textColor = '#3b2414',
    accentColor = '#5d8752',
    width = 512,
    height = 128,
    fontSize = 44,
  } = {}
) {
  const key = `${text}:${bgColor}:${borderColor}:${textColor}:${width}x${height}:${fontSize}`;
  if (signTextureCache.has(key)) {
    return signTextureCache.get(key);
  }

  if (typeof document === 'undefined') {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Warm parchment / wood plaque background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle wood-grain horizontal lines
  ctx.fillStyle = 'rgba(130, 88, 48, 0.08)';
  for (let y = 12; y < height; y += 16) {
    ctx.fillRect(8, y, width - 16, 3);
  }

  // Handcrafted border frame
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, width - 10, height - 10);

  // Inner sage botanical accent rule
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, width - 28, height - 28);

  // Crisp centered signage text
  ctx.fillStyle = textColor;
  ctx.font = `700 ${fontSize}px "Fredoka", "Trebuchet MS", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2 + 2, width - 48);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;

  signTextureCache.set(key, texture);
  return texture;
}
