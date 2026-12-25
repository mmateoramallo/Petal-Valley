import {
  createInitialAffinityMap,
  sanitizeAffinityPoints,
} from '../characters/characterAffinity.js';
import { CHARACTER_CATALOG, CHARACTER_IDS } from '../characters/characterCatalog.js';
import { getChapterById } from '../narrative/narrativeEngine.js';
import { replenishAvailableOrders } from '../orders/orderGenerator.js';
import { sanitizePetals } from './economy.js';
import { getLevelProgress, sanitizeXp } from './levelSystem.js';
import {
  PROGRESSION_SAVE_VERSION,
  PROGRESSION_STORAGE_KEY,
} from './progressionConfig.js';

function getStorage(customStorage) {
  if (customStorage) return customStorage;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
}

export function createInitialProgressionState() {
  const { orders, nextSeedCounter } = replenishAvailableOrders({
    existingOrders: [],
    activeOrder: null,
    completedChapterIds: [],
    playerLevel: 1,
    seedCounter: 1,
  });

  return {
    version: PROGRESSION_SAVE_VERSION,
    petals: 0,
    xp: 0,
    level: 1,
    affinityByCharacter: createInitialAffinityMap(),
    completedChapterIds: [],
    deliveredOrderIds: [],
    availableOrders: orders,
    activeOrder: null,
    completedOrders: [],
    receivedLetters: [],
    readLetterIds: [],
    hasSeenWelcomeLetter: false,
    seedCounter: nextSeedCounter,
  };
}

function sanitizeOrderObject(rawOrder) {
  if (!rawOrder || typeof rawOrder !== 'object') return null;
  if (typeof rawOrder.id !== 'string' || !rawOrder.id) return null;
  if (!CHARACTER_CATALOG[rawOrder.characterId]) return null;
  if (!rawOrder.requirements || typeof rawOrder.requirements !== 'object') return null;

  // If narrative order, re-hydrate from canonical chapter definition so updates stay consistent
  if (rawOrder.category === 'narrative' && rawOrder.chapterId) {
    const ch = getChapterById(rawOrder.chapterId);
    if (!ch) return null;
    return {
      id: `narrative_${ch.chapterId}`,
      category: 'narrative',
      characterId: ch.characterId,
      chapterId: ch.chapterId,
      chapterNumber: ch.chapterNumber,
      title: ch.title,
      summary: ch.summary,
      letterText: ch.letterText,
      requirements: ch.requirements,
      rewards: { ...ch.rewards },
      acceptDialogue: ch.acceptDialogue,
      deliveryDialogue: ch.deliveryDialogue,
      followUpLetter: ch.followUpLetter || null,
    };
  }

  return {
    id: rawOrder.id,
    category: 'recurring',
    characterId: rawOrder.characterId,
    chapterId: null,
    chapterNumber: null,
    title: typeof rawOrder.title === 'string' ? rawOrder.title : 'Encargo del valle',
    summary: typeof rawOrder.summary === 'string' ? rawOrder.summary : '',
    letterText: typeof rawOrder.letterText === 'string' ? rawOrder.letterText : '',
    requirements: rawOrder.requirements,
    rewards: {
      petals: sanitizePetals(rawOrder.rewards?.petals ?? 80),
      xp: sanitizeXp(rawOrder.rewards?.xp ?? 45),
      affinity: sanitizeAffinityPoints(rawOrder.rewards?.affinity ?? 10),
    },
    acceptDialogue: rawOrder.acceptDialogue || {
      text: '¡Gracias por tomar mi encargo!',
      expression: 'happy',
    },
    deliveryDialogue: rawOrder.deliveryDialogue || null,
    followUpLetter: null,
  };
}

/**
 * Valida y migra datos guardados de progresión v2 (o parciales/heredados).
 * Nunca invalida ni borra la partida v1 del invernadero (`petal-valley-save-v1`).
 */
export function validateProgressionData(raw) {
  if (!raw || typeof raw !== 'object') return null;
  // Accept v2 or unversioned/v1-style partial migration objects safely
  if (raw.version !== undefined && raw.version !== PROGRESSION_SAVE_VERSION && raw.version !== 1) {
    return null;
  }

  const petals = sanitizePetals(raw.petals ?? 0);
  const xp = sanitizeXp(raw.xp ?? 0);
  const levelInfo = getLevelProgress(xp);

  const affinityByCharacter = createInitialAffinityMap();
  if (raw.affinityByCharacter && typeof raw.affinityByCharacter === 'object') {
    for (const id of CHARACTER_IDS) {
      affinityByCharacter[id] = sanitizeAffinityPoints(raw.affinityByCharacter[id] ?? 0);
    }
  }

  const completedChapterIds = Array.isArray(raw.completedChapterIds)
    ? [...new Set(raw.completedChapterIds.filter((id) => typeof id === 'string' && Boolean(getChapterById(id))))]
    : [];

  const deliveredOrderIds = Array.isArray(raw.deliveredOrderIds)
    ? [...new Set(raw.deliveredOrderIds.filter((id) => typeof id === 'string' && id.length > 0))]
    : [];

  const completedChapterSet = new Set(completedChapterIds);
  const deliveredSet = new Set(deliveredOrderIds);

  let activeOrder = sanitizeOrderObject(raw.activeOrder);
  if (
    activeOrder &&
    (deliveredSet.has(activeOrder.id) ||
      (activeOrder.category === 'narrative' && completedChapterSet.has(activeOrder.chapterId)))
  ) {
    activeOrder = null;
  }

  const sanitizedAvailable = Array.isArray(raw.availableOrders)
    ? raw.availableOrders
        .map(sanitizeOrderObject)
        .filter((o) => o && !deliveredSet.has(o.id))
    : [];

  const seedCounter =
    typeof raw.seedCounter === 'number' && Number.isFinite(raw.seedCounter) && raw.seedCounter >= 1
      ? Math.floor(raw.seedCounter)
      : 1;

  const replenished = replenishAvailableOrders({
    existingOrders: sanitizedAvailable,
    activeOrder,
    completedChapterIds,
    playerLevel: levelInfo.level,
    seedCounter,
  });

  const completedOrders = Array.isArray(raw.completedOrders)
    ? raw.completedOrders
        .filter((entry) => entry && typeof entry === 'object' && typeof entry.orderId === 'string')
        .slice(-100)
    : [];

  const receivedLetters = Array.isArray(raw.receivedLetters)
    ? raw.receivedLetters
        .filter((l) => l && typeof l === 'object' && typeof l.id === 'string' && typeof l.text === 'string')
        .slice(-60)
    : [];

  const readLetterIds = Array.isArray(raw.readLetterIds)
    ? [...new Set(raw.readLetterIds.filter((id) => typeof id === 'string'))]
    : [];

  return {
    version: PROGRESSION_SAVE_VERSION,
    petals,
    xp,
    level: levelInfo.level,
    affinityByCharacter,
    completedChapterIds,
    deliveredOrderIds,
    availableOrders: replenished.orders,
    activeOrder,
    completedOrders,
    receivedLetters,
    readLetterIds,
    hasSeenWelcomeLetter: Boolean(raw.hasSeenWelcomeLetter),
    seedCounter: replenished.nextSeedCounter,
  };
}

export function loadProgressionState(customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) return createInitialProgressionState();

  try {
    const rawText = storage.getItem(PROGRESSION_STORAGE_KEY);
    if (!rawText) {
      return createInitialProgressionState();
    }
    const parsed = JSON.parse(rawText);
    const validated = validateProgressionData(parsed);
    return validated || createInitialProgressionState();
  } catch {
    return createInitialProgressionState();
  }
}

export function saveProgressionState(state, customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) return false;

  try {
    const payload = {
      version: PROGRESSION_SAVE_VERSION,
      petals: sanitizePetals(state.petals),
      xp: sanitizeXp(state.xp),
      level: state.level || getLevelProgress(state.xp).level,
      affinityByCharacter: state.affinityByCharacter,
      completedChapterIds: state.completedChapterIds,
      deliveredOrderIds: state.deliveredOrderIds,
      availableOrders: state.availableOrders,
      activeOrder: state.activeOrder,
      completedOrders: state.completedOrders,
      receivedLetters: state.receivedLetters,
      readLetterIds: state.readLetterIds,
      hasSeenWelcomeLetter: Boolean(state.hasSeenWelcomeLetter),
      seedCounter: state.seedCounter || 1,
    };
    storage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearProgressionState(customStorage) {
  const storage = getStorage(customStorage);
  if (!storage) return false;
  try {
    storage.removeItem(PROGRESSION_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
