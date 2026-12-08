import { GIFT_LIMITS } from '../../constants/gameConfig.js';

export function clampNum(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function summarizeFlowerCounts(items = []) {
  const counts = new Map();
  for (const item of items) {
    if (!item || !item.type) continue;
    counts.set(item.type, (counts.get(item.type) || 0) + 1);
  }
  return Array.from(counts.entries()).map(([type, quantity]) => ({
    type,
    quantity,
  }));
}

export function addFlowerToComposition(items, species, inventory) {
  const available = inventory?.[species] || 0;
  const currentOfSpecies = items.filter((i) => i.type === species).length;

  if (currentOfSpecies >= available) {
    return {
      ok: false,
      error: `No tienes más ${species} disponibles en tu mochila.`,
      items,
    };
  }
  if (items.length >= GIFT_LIMITS.maxTotalFlowers) {
    return {
      ok: false,
      error: `El ramo admite hasta ${GIFT_LIMITS.maxTotalFlowers} flores.`,
      items,
    };
  }

  const idx = items.length;
  const spread = ((idx % 5) - 2) * 0.22;
  const rowOffset = -0.15 + Math.floor(idx / 5) * 0.14;
  const maxZ = items.reduce((m, i) => Math.max(m, i.zIndex || 0), 0);

  const newFlower = {
    uid: `fl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: species,
    x: clampNum(Number(spread.toFixed(2)), -0.8, 0.8),
    y: clampNum(Number(rowOffset.toFixed(2)), -0.8, 0.8),
    rotation: Math.round(spread * 32),
    scale: 1,
    zIndex: maxZ + 1,
  };

  return {
    ok: true,
    items: [...items, newFlower],
    addedUid: newFlower.uid,
  };
}

export function updateFlowerInComposition(items, uid, patch) {
  return items.map((item) => {
    if (item.uid !== uid) return item;
    return {
      ...item,
      x: patch.x !== undefined ? clampNum(Number(patch.x), -0.85, 0.85) : item.x,
      y: patch.y !== undefined ? clampNum(Number(patch.y), -0.85, 0.85) : item.y,
      rotation:
        patch.rotation !== undefined
          ? clampNum(Math.round(patch.rotation), -45, 45)
          : item.rotation,
      scale:
        patch.scale !== undefined
          ? clampNum(Number(patch.scale.toFixed(2)), 0.65, 1.4)
          : item.scale,
      zIndex: patch.zIndex !== undefined ? patch.zIndex : item.zIndex,
    };
  });
}

export function moveFlowerDepth(items, uid, direction) {
  const sorted = [...items].sort((a, b) => a.zIndex - b.zIndex);
  const idx = sorted.findIndex((i) => i.uid === uid);
  if (idx === -1) return items;

  const swapIdx = direction === 'up' ? idx + 1 : idx - 1;
  if (swapIdx < 0 || swapIdx >= sorted.length) return items;

  const tempZ = sorted[idx].zIndex;
  sorted[idx] = { ...sorted[idx], zIndex: sorted[swapIdx].zIndex };
  sorted[swapIdx] = { ...sorted[swapIdx], zIndex: tempZ };

  return sorted;
}

export function removeFlowerFromComposition(items, uid) {
  return items.filter((i) => i.uid !== uid);
}

/**
 * Converts legacy v1 { type, quantity } summary into an artistic balanced v2 composition.
 */
export function buildDefaultCompositionFromSummary(flowersSummary = []) {
  const flat = [];
  for (const entry of flowersSummary) {
    const qty = Math.min(entry.quantity || 0, GIFT_LIMITS.maxFlowersPerSpecies);
    for (let i = 0; i < qty; i++) {
      flat.push(entry.type);
    }
  }

  const total = flat.length;
  return flat.map((type, idx) => {
    const spread = total <= 1 ? 0 : (idx / (total - 1) - 0.5) * 1.15;
    const yOff = -0.15 + (idx % 3) * 0.14;
    return {
      uid: `legacy-${idx}`,
      type,
      x: clampNum(Number(spread.toFixed(2)), -0.85, 0.85),
      y: clampNum(Number(yOff.toFixed(2)), -0.85, 0.85),
      rotation: Math.round(spread * 24),
      scale: 1,
      zIndex: idx + 1,
    };
  });
}
