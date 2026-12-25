import { FLORIST_RANKS, getXpRequiredForNextLevel } from './progressionConfig.js';

export const MAX_TRACKED_LEVEL = 50;

export function sanitizeXp(xp) {
  if (typeof xp !== 'number' || !Number.isFinite(xp)) return 0;
  return Math.max(0, Math.floor(xp));
}

export function getLevelTitle(level = 1) {
  const safe = Math.max(1, Math.floor(level));
  let resolved = FLORIST_RANKS[0].title;
  for (const rank of FLORIST_RANKS) {
    if (safe >= rank.minLevel) {
      resolved = rank.title;
    }
  }
  return resolved;
}

/**
 * Calcula nivel actual, título y progreso dentro del nivel a partir del XP acumulado.
 */
export function getLevelProgress(totalXp = 0) {
  const safeXp = sanitizeXp(totalXp);
  let level = 1;
  let remaining = safeXp;

  while (level < MAX_TRACKED_LEVEL) {
    const needed = getXpRequiredForNextLevel(level);
    if (remaining < needed) {
      return {
        level,
        title: getLevelTitle(level),
        totalXp: safeXp,
        currentLevelXp: remaining,
        xpForNextLevel: needed,
        progressRatio: Math.max(0, Math.min(1, remaining / needed)),
      };
    }
    remaining -= needed;
    level += 1;
  }

  return {
    level: MAX_TRACKED_LEVEL,
    title: getLevelTitle(MAX_TRACKED_LEVEL),
    totalXp: safeXp,
    currentLevelXp: remaining,
    xpForNextLevel: getXpRequiredForNextLevel(MAX_TRACKED_LEVEL),
    progressRatio: 1,
  };
}

export function addExperience(currentTotalXp = 0, xpDelta = 0) {
  const beforeXp = sanitizeXp(currentTotalXp);
  const delta = typeof xpDelta === 'number' && Number.isFinite(xpDelta) ? Math.max(0, Math.floor(xpDelta)) : 0;
  const afterXp = beforeXp + delta;

  const before = getLevelProgress(beforeXp);
  const after = getLevelProgress(afterXp);

  return {
    beforeXp,
    afterXp,
    delta,
    levelBefore: before.level,
    levelAfter: after.level,
    leveledUp: after.level > before.level,
    titleAfter: after.title,
    progressAfter: after,
  };
}
