import { BASE_FLOWER_SPECIES_IDS, FLOWER_SPECIES } from '../../constants/gameConfig.js';
import { CHARACTER_CATALOG, CHARACTER_IDS } from '../characters/characterCatalog.js';
import { getRecurringGreeting } from '../characters/dialogueEngine.js';
import { getUnlockedSpeciesList } from '../market/unlockLogic.js';
import { getAvailableNarrativeChapters } from '../narrative/narrativeEngine.js';
import { ECONOMY_TIERS, MAX_AVAILABLE_ORDERS } from '../progression/progressionConfig.js';

function seededHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Convierte un capítulo narrativo en un objeto de encargo unificado.
 */
export function buildOrderFromChapter(chapter) {
  return {
    id: `narrative_${chapter.chapterId}`,
    category: 'narrative',
    characterId: chapter.characterId,
    chapterId: chapter.chapterId,
    chapterNumber: chapter.chapterNumber,
    title: chapter.title,
    summary: chapter.summary,
    letterText: chapter.letterText,
    requirements: chapter.requirements,
    rewards: { ...chapter.rewards },
    acceptDialogue: chapter.acceptDialogue,
    deliveryDialogue: chapter.deliveryDialogue,
    followUpLetter: chapter.followUpLetter || null,
  };
}

/**
 * Genera un encargo recurrente coherente con el personaje, nivel y especies desbloqueadas.
 * Nunca solicita una especie bloqueada.
 */
export function generateRecurringOrder(
  characterId,
  playerLevel = 1,
  seed = 1,
  unlockedSpecies = []
) {
  const character = CHARACTER_CATALOG[characterId] || CHARACTER_CATALOG.elena;
  const h = seededHash(`${characterId}-${playerLevel}-${seed}`);
  const allowedSpecies = getUnlockedSpeciesList(unlockedSpecies);
  const allowedSet = new Set(allowedSpecies);

  const favs = (character.favoriteFlowers || ['rose', 'daisy']).filter((sp) => allowedSet.has(sp));
  const extraUnlocked = (unlockedSpecies || []).filter((sp) => allowedSet.has(sp));

  // If the player unlocked Peony or Hydrangea, weave them gently into recurring orders (~35% chance)
  const useExtra = extraUnlocked.length > 0 && h % 3 === 0;
  const primary = useExtra
    ? extraUnlocked[h % extraUnlocked.length]
    : favs[h % favs.length] || BASE_FLOWER_SPECIES_IDS[0];
  const secondary =
    favs[(h + 1) % favs.length] || allowedSpecies[(h + 3) % allowedSpecies.length];

  const tierKey = playerLevel >= 5 ? 'advanced' : playerLevel >= 3 ? 'intermediate' : 'simple';
  const tier = ECONOMY_TIERS[tierKey];

  let requirements;
  let title;
  let detailSentence;
  let flowerTargetCount;

  const templateIdx = h % 3;

  if (templateIdx === 0) {
    // Exact pair of favorite flowers
    const qtyA = tierKey === 'simple' ? 2 + (h % 2) : tierKey === 'intermediate' ? 3 + (h % 2) : 4;
    const qtyB = tierKey === 'simple' ? 2 : tierKey === 'intermediate' ? 2 + (h % 2) : 3 + (h % 2);
    flowerTargetCount = qtyA + qtyB;
    requirements = {
      exactSpecies: primary === secondary ? { [primary]: flowerTargetCount } : { [primary]: qtyA, [secondary]: qtyB },
    };
    title = `Ramo fresco de ${FLOWER_SPECIES[primary].shortName}`;
    detailSentence =
      primary === secondary
        ? `Quisiera encargarte exactamente ${flowerTargetCount} ${FLOWER_SPECIES[primary].name.toLowerCase()} para alegrar la casa.`
        : `¿Podrías prepararme exactamente ${qtyA} ${FLOWER_SPECIES[primary].shortName.toLowerCase()} y ${qtyB} ${FLOWER_SPECIES[secondary].shortName.toLowerCase()}?`;
  } else if (templateIdx === 1) {
    // Variety creative order
    const minUnique = tierKey === 'simple' ? 3 : tierKey === 'intermediate' ? 4 : 5;
    const minTotal = minUnique + (tierKey === 'simple' ? 1 : 2);
    const maxTotal = minTotal + 3;
    flowerTargetCount = minTotal;
    requirements = {
      minTotalFlowers: minTotal,
      maxTotalFlowers: maxTotal,
      minSpecies: { [primary]: 2 },
      minUniqueSpecies: minUnique,
    };
    title = 'Composición variada del día';
    detailSentence = `Me encantaría un ramo creativo de entre ${minTotal} y ${maxTotal} flores que incluya al menos 2 ${FLOWER_SPECIES[primary].shortName.toLowerCase()} y ${minUnique} especies diferentes.`;
  } else {
    // Warm or cool color palette order
    const useWarm = characterId !== 'violeta';
    const minCount = tierKey === 'simple' ? 4 : tierKey === 'intermediate' ? 6 : 8;
    const maxCount = minCount + 3;
    flowerTargetCount = minCount;
    requirements = {
      minTotalFlowers: minCount,
      maxTotalFlowers: maxCount,
      colorTags: {
        tags: useWarm ? ['warm'] : ['cool', 'neutral'],
        minMatchingFlowers: Math.max(3, minCount - 1),
        label: useWarm ? 'tonos cálidos' : 'tonos frescos o claros',
      },
    };
    title = useWarm ? 'Armonía de tonos cálidos' : 'Ramo sereno de estudio';
    detailSentence = `Estoy buscando un ramo de entre ${minCount} y ${maxCount} flores donde predominen los ${useWarm ? 'tonos cálidos' : 'tonos frescos o claros'}. Confío en tu gusto.`;
  }

  const petalsSpan = tier.maxPetals - tier.minPetals;
  const petals = Math.min(
    tier.maxPetals,
    tier.minPetals + Math.round(((flowerTargetCount * 11 + (h % 17)) % (petalsSpan + 1)))
  );
  const xp = tier.baseXp + flowerTargetCount * 4;
  const affinity = tier.baseAffinity;

  const greeting = getRecurringGreeting(characterId, seed);
  const letterText = `${greeting}\n\n${detailSentence}\n\nCon cariño,\n${character.name}`;

  return {
    id: `recurring_${characterId}_${seed}_${h % 10000}`,
    category: 'recurring',
    characterId: character.id,
    chapterId: null,
    chapterNumber: null,
    title,
    summary: `${character.name} dejó una nueva nota buscando un ramo fresco del invernadero.`,
    letterText,
    requirements,
    rewards: { petals, xp, affinity },
    acceptDialogue: {
      text: '¡Gracias por tomar mi encargo! Pasaré a buscarlo en cuanto tengas el ramo listo.',
      expression: 'happy',
    },
    deliveryDialogue: null, // Resolved dynamically via dialogueEngine on delivery
    followUpLetter: null,
  };
}

/**
 * Rellena el tablón hasta MAX_AVAILABLE_ORDERS (3) priorizando siempre
 * los capítulos narrativos desbloqueados y pendientes (nunca bloqueados por recurrentes).
 */
export function replenishAvailableOrders({
  existingOrders = [],
  activeOrder = null,
  completedChapterIds = [],
  playerLevel = 1,
  seedCounter = 1,
  unlockedSpecies = [],
}) {
  const completedSet = new Set(completedChapterIds);
  const activeId = activeOrder?.id || null;
  const activeChar = activeOrder?.characterId || null;

  // Keep valid existing orders (drop completed narratives or duplicates of active)
  const kept = [];
  const usedChars = new Set(activeChar ? [activeChar] : []);
  const usedIds = new Set(activeId ? [activeId] : []);

  for (const order of existingOrders) {
    if (!order || usedIds.has(order.id)) continue;
    if (order.category === 'narrative' && completedSet.has(order.chapterId)) continue;
    if (usedChars.has(order.characterId)) continue;
    kept.push(order);
    usedIds.add(order.id);
    usedChars.add(order.characterId);
  }

  // Prioritize unlocked narrative chapters so recurring orders never block story progress
  const unlockedChapters = getAvailableNarrativeChapters(completedChapterIds, playerLevel);

  for (const chapter of unlockedChapters) {
    const orderId = `narrative_${chapter.chapterId}`;
    if (usedIds.has(orderId) || activeChar === chapter.characterId) continue;

    // If this same character currently holds a recurring slot, upgrade it to their narrative chapter
    const sameCharRecurringIdx = kept.findIndex(
      (o) => o.characterId === chapter.characterId && o.category === 'recurring'
    );
    if (sameCharRecurringIdx !== -1) {
      usedIds.delete(kept[sameCharRecurringIdx].id);
      kept[sameCharRecurringIdx] = buildOrderFromChapter(chapter);
      usedIds.add(orderId);
      usedChars.add(chapter.characterId);
      continue;
    }

    if (usedChars.has(chapter.characterId)) continue;

    if (kept.length < MAX_AVAILABLE_ORDERS) {
      kept.push(buildOrderFromChapter(chapter));
      usedIds.add(orderId);
      usedChars.add(chapter.characterId);
    } else {
      const recurringIdx = kept.findIndex((o) => o.category === 'recurring');
      if (recurringIdx !== -1) {
        const removed = kept[recurringIdx];
        usedChars.delete(removed.characterId);
        usedIds.delete(removed.id);
        kept[recurringIdx] = buildOrderFromChapter(chapter);
        usedIds.add(orderId);
        usedChars.add(chapter.characterId);
      }
    }
  }

  // Fill any remaining slots (up to 3) with recurring orders
  let nextSeed = seedCounter;
  let attempts = 0;
  while (kept.length < MAX_AVAILABLE_ORDERS && attempts < 12) {
    const candidateChar = CHARACTER_IDS[(nextSeed + attempts) % CHARACTER_IDS.length];
    attempts += 1;
    if (usedChars.has(candidateChar)) continue;

    const recurring = generateRecurringOrder(
      candidateChar,
      playerLevel,
      nextSeed,
      unlockedSpecies
    );
    nextSeed += 1;
    kept.push(recurring);
    usedChars.add(candidateChar);
    usedIds.add(recurring.id);
  }

  // Sort narrative orders gently ahead of recurring ones
  kept.sort((a, b) => {
    if (a.category === b.category) return 0;
    return a.category === 'narrative' ? -1 : 1;
  });

  return {
    orders: kept.slice(0, MAX_AVAILABLE_ORDERS),
    nextSeedCounter: nextSeed,
  };
}
