import { CHARACTER_IDS } from './characterCatalog.js';

/**
 * Niveles de afinidad no competitivos para los habitantes de Petal Valley.
 */
export const AFFINITY_TIERS = [
  {
    id: 'new_acquaintance',
    label: 'Nuevo conocido',
    minPoints: 0,
    leaves: 1,
    description: 'Apenas comienzan a intercambiarse cartas y pequeños encargos.',
  },
  {
    id: 'regular_customer',
    label: 'Cliente habitual',
    minPoints: 25,
    leaves: 2,
    description: 'Confía en tu invernadero para sus momentos cotidianos.',
  },
  {
    id: 'friendship',
    label: 'Amistad',
    minPoints: 60,
    leaves: 3,
    description: 'Comparte historias personales y valora tu sensibilidad floral.',
  },
  {
    id: 'trusted_friend',
    label: 'Persona de confianza',
    minPoints: 100,
    leaves: 4,
    description: 'Un vínculo entrañable forjado entre flores, cartas y recuerdos.',
  },
];

export const MAX_AFFINITY_POINTS = 150;

export function sanitizeAffinityPoints(points) {
  if (typeof points !== 'number' || !Number.isFinite(points)) return 0;
  return Math.max(0, Math.min(MAX_AFFINITY_POINTS, Math.floor(points)));
}

export function getAffinityTier(points = 0) {
  const safe = sanitizeAffinityPoints(points);
  let resolved = AFFINITY_TIERS[0];
  for (const tier of AFFINITY_TIERS) {
    if (safe >= tier.minPoints) {
      resolved = tier;
    }
  }
  return resolved;
}

export function getNextAffinityTier(points = 0) {
  const safe = sanitizeAffinityPoints(points);
  return AFFINITY_TIERS.find((tier) => tier.minPoints > safe) || null;
}

export function getAffinityProgress(points = 0) {
  const safe = sanitizeAffinityPoints(points);
  const current = getAffinityTier(safe);
  const next = getNextAffinityTier(safe);

  if (!next) {
    return {
      points: safe,
      tier: current,
      nextTier: null,
      progressRatio: 1,
      pointsToNext: 0,
    };
  }

  const span = Math.max(1, next.minPoints - current.minPoints);
  const gained = safe - current.minPoints;
  return {
    points: safe,
    tier: current,
    nextTier: next,
    progressRatio: Math.max(0, Math.min(1, gained / span)),
    pointsToNext: Math.max(0, next.minPoints - safe),
  };
}

export function addAffinityPoints(currentPoints = 0, delta = 0) {
  const before = sanitizeAffinityPoints(currentPoints);
  const safeDelta = typeof delta === 'number' && Number.isFinite(delta) ? Math.max(0, Math.floor(delta)) : 0;
  const after = sanitizeAffinityPoints(before + safeDelta);
  const tierBefore = getAffinityTier(before);
  const tierAfter = getAffinityTier(after);

  return {
    before,
    after,
    delta: after - before,
    tierBefore,
    tierAfter,
    tierUp: tierAfter.id !== tierBefore.id,
  };
}

export function createInitialAffinityMap() {
  const map = {};
  for (const id of CHARACTER_IDS) {
    map[id] = 0;
  }
  return map;
}
