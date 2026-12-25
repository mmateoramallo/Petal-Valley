import {
  FLOWER_COLOR_LABELS,
  FLOWER_SPECIES,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from '../../constants/gameConfig.js';

const WRAPPING_MAP = Object.fromEntries(WRAPPING_OPTIONS.map((w) => [w.id, w]));
const RIBBON_MAP = Object.fromEntries(RIBBON_OPTIONS.map((r) => [r.id, r]));

/**
 * Normaliza la lista de flores de una composición (items del Taller Botánico o { type, quantity }).
 * Devuelve un mapa { speciesId: count } y el total de flores.
 */
export function countBouquetFlowers(items = []) {
  const counts = {};
  let total = 0;

  if (!Array.isArray(items)) return { counts, total: 0, uniqueSpecies: 0 };

  for (const entry of items) {
    if (!entry) continue;
    const type = entry.type || entry.species;
    if (!type || !FLOWER_SPECIES[type]) continue;
    const qty = typeof entry.quantity === 'number' ? Math.max(0, Math.floor(entry.quantity)) : 1;
    if (qty <= 0) continue;
    counts[type] = (counts[type] || 0) + qty;
    total += qty;
  }

  const uniqueSpecies = Object.keys(counts).filter((k) => counts[k] > 0).length;
  return { counts, total, uniqueSpecies };
}

/**
 * Evalúa objetivamente un ramo contra los requisitos de un encargo.
 * Soporta:
 * - exactSpecies: cantidades exactas por especie (y sin especies extra no solicitadas)
 * - minSpecies: cantidades mínimas por especie
 * - minTotalFlowers / maxTotalFlowers
 * - minUniqueSpecies: variedad mínima de especies distintas
 * - colorTags: cantidad mínima de flores que cumplan con alguna etiqueta de color
 * - wrapping: envoltorio(s) requerido(s)
 * - ribbon: cinta(s) requerida(s)
 */
export function validateBouquetForOrder(order, bouquet = {}) {
  if (!order || !order.requirements) {
    return {
      ok: false,
      checklist: [],
      missingReasons: ['No hay un encargo válido para validar.'],
      flowerCounts: {},
      totalFlowers: 0,
    };
  }

  const req = order.requirements;
  const { counts, total, uniqueSpecies } = countBouquetFlowers(bouquet.items || []);
  const wrapping = bouquet.wrapping || null;
  const ribbon = bouquet.ribbon || null;

  const checklist = [];
  const missingReasons = [];

  // 1. Exact species requirements
  if (req.exactSpecies && typeof req.exactSpecies === 'object') {
    const requiredEntries = Object.entries(req.exactSpecies);
    for (const [species, targetQty] of requiredEntries) {
      const current = counts[species] || 0;
      const info = FLOWER_SPECIES[species];
      const name = info?.shortName || species;
      const met = current === targetQty;
      checklist.push({
        id: `exact-${species}`,
        kind: 'species',
        species,
        label: `${name}: ${current}/${targetQty}`,
        current,
        target: targetQty,
        met,
        over: current > targetQty,
      });
      if (current < targetQty) {
        missingReasons.push(`Faltan ${targetQty - current} ${name.toLowerCase()}.`);
      } else if (current > targetQty) {
        missingReasons.push(`Sobran ${current - targetQty} ${name.toLowerCase()} (se piden exactamente ${targetQty}).`);
      }
    }

    // Ensure no unrequested extra species in exact-species orders
    const allowedSet = new Set(Object.keys(req.exactSpecies));
    const extras = Object.entries(counts).filter(([sp, qty]) => qty > 0 && !allowedSet.has(sp));
    if (extras.length > 0) {
      const extraNames = extras
        .map(([sp, qty]) => `${qty} ${FLOWER_SPECIES[sp]?.shortName || sp}`)
        .join(', ');
      checklist.push({
        id: 'exact-no-extras',
        kind: 'constraint',
        label: `Solo las especies solicitadas (sobra: ${extraNames})`,
        met: false,
      });
      missingReasons.push(`Este pedido pide especies exactas; quita: ${extraNames}.`);
    }
  }

  // 2. Minimum species requirements
  if (req.minSpecies && typeof req.minSpecies === 'object') {
    for (const [species, targetQty] of Object.entries(req.minSpecies)) {
      const current = counts[species] || 0;
      const info = FLOWER_SPECIES[species];
      const name = info?.shortName || species;
      const met = current >= targetQty;
      checklist.push({
        id: `min-${species}`,
        kind: 'species',
        species,
        label: `Al menos ${targetQty} ${name}: ${current}/${targetQty}`,
        current,
        target: targetQty,
        met,
      });
      if (!met) {
        missingReasons.push(`Faltan ${targetQty - current} ${name.toLowerCase()}.`);
      }
    }
  }

  // 3. Total flowers range (minTotalFlowers / maxTotalFlowers)
  if (typeof req.minTotalFlowers === 'number' || typeof req.maxTotalFlowers === 'number') {
    const min = typeof req.minTotalFlowers === 'number' ? req.minTotalFlowers : 1;
    const max = typeof req.maxTotalFlowers === 'number' ? req.maxTotalFlowers : 30;
    const met = total >= min && total <= max;

    let label = '';
    if (min === max) {
      label = `Total del ramo: ${total}/${min} flores`;
    } else if (typeof req.maxTotalFlowers === 'number') {
      label = `Total del ramo: ${total} (entre ${min} y ${max} flores)`;
    } else {
      label = `Al menos ${min} flores en total: ${total}/${min}`;
    }

    checklist.push({
      id: 'total-flowers',
      kind: 'total',
      label,
      current: total,
      target: min,
      max,
      met,
    });

    if (total < min) {
      missingReasons.push(`Agrega al menos ${min - total} flor(es) más.`);
    } else if (total > max) {
      missingReasons.push(`Reduce ${total - max} flor(es) para no superar el máximo de ${max}.`);
    }
  }

  // 4. Variety (minUniqueSpecies)
  if (typeof req.minUniqueSpecies === 'number' && req.minUniqueSpecies > 0) {
    const target = req.minUniqueSpecies;
    const met = uniqueSpecies >= target;
    checklist.push({
      id: 'unique-species',
      kind: 'variety',
      label: `Variedad: ${uniqueSpecies}/${target} especies distintas`,
      current: uniqueSpecies,
      target,
      met,
    });
    if (!met) {
      missingReasons.push(`Incluye al menos ${target - uniqueSpecies} especie(s) diferente(s) más.`);
    }
  }

  // 5. Color tags requirement
  if (req.colorTags && Array.isArray(req.colorTags.tags) && req.colorTags.tags.length > 0) {
    const allowedTags = new Set(req.colorTags.tags);
    const target = req.colorTags.minMatchingFlowers || 1;
    let matching = 0;

    for (const [species, qty] of Object.entries(counts)) {
      const spTags = FLOWER_SPECIES[species]?.colorTags || [];
      if (spTags.some((t) => allowedTags.has(t))) {
        matching += qty;
      }
    }

    const colorLabel =
      req.colorTags.label ||
      req.colorTags.tags.map((t) => FLOWER_COLOR_LABELS[t] || t).join(', ');
    const met = matching >= target;

    checklist.push({
      id: 'color-tags',
      kind: 'color',
      label: `Flores en ${colorLabel}: ${matching}/${target}`,
      current: matching,
      target,
      met,
    });

    if (!met) {
      missingReasons.push(`Faltan ${target - matching} flor(es) en ${colorLabel}.`);
    }
  }

  // 6. Wrapping requirement
  if (req.wrapping) {
    const allowed = Array.isArray(req.wrapping) ? req.wrapping : [req.wrapping];
    const met = Boolean(wrapping && allowed.includes(wrapping));
    const names = allowed.map((id) => WRAPPING_MAP[id]?.label || id).join(' o ');
    checklist.push({
      id: 'wrapping',
      kind: 'wrapping',
      label: `Envoltorio: ${names}`,
      met,
    });
    if (!met) {
      missingReasons.push(`Elige envoltorio ${names} en el paso de Envolver.`);
    }
  }

  // 7. Ribbon requirement
  if (req.ribbon) {
    const allowed = Array.isArray(req.ribbon) ? req.ribbon : [req.ribbon];
    const met = Boolean(ribbon && allowed.includes(ribbon));
    const names = allowed.map((id) => RIBBON_MAP[id]?.label || id).join(' o ');
    checklist.push({
      id: 'ribbon',
      kind: 'ribbon',
      label: `Cinta: ${names}`,
      met,
    });
    if (!met) {
      missingReasons.push(`Elige cinta ${names} en el paso de Envolver.`);
    }
  }

  // Guard: at least 1 flower required in all cases
  if (total === 0 && missingReasons.length === 0) {
    missingReasons.push('Agrega flores al ramo antes de entregarlo.');
  }

  const ok = total > 0 && checklist.every((item) => item.met) && missingReasons.length === 0;

  return {
    ok,
    checklist,
    missingReasons,
    flowerCounts: counts,
    totalFlowers: total,
    uniqueSpecies,
  };
}
