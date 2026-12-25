import { getAffinityProgress } from '../characters/characterAffinity.js';
import { getAllCharacters } from '../characters/characterCatalog.js';
import { getCharacterTip } from '../characters/dialogueEngine.js';
import {
  ALL_NARRATIVE_CHAPTERS,
  getCharacterStoryProgress,
} from '../narrative/narrativeEngine.js';
import { getLevelProgress } from '../progression/levelSystem.js';

/**
 * Construye una vista estructurada del Diario del valle sin revelar spoilers
 * de capítulos que el jugador aún no completó.
 */
export function buildJournalSummary(progressionState) {
  const characters = getAllCharacters();
  const completedChapterIds = progressionState.completedChapterIds || [];
  const completedOrders = progressionState.completedOrders || [];
  const receivedLetters = progressionState.receivedLetters || [];
  const affinityMap = progressionState.affinityByCharacter || {};

  const characterEntries = characters.map((char) => {
    const affinity = getAffinityProgress(affinityMap[char.id] || 0);
    const story = getCharacterStoryProgress(char.id, completedChapterIds);
    const charCompletedOrders = completedOrders.filter((o) => o.characterId === char.id);
    const charLetters = receivedLetters.filter((l) => l.characterId === char.id);

    return {
      ...char,
      affinity,
      story,
      completedOrdersCount: charCompletedOrders.length,
      letters: charLetters,
      tip: getCharacterTip(char.id, story.completedCount),
    };
  });

  const levelProgress = getLevelProgress(progressionState.xp || 0);
  const unreadLettersCount = receivedLetters.filter(
    (l) => !(progressionState.readLetterIds || []).includes(l.id)
  ).length;

  return {
    characters: characterEntries,
    levelProgress,
    petals: progressionState.petals || 0,
    totalCompletedOrders: completedOrders.length,
    totalCompletedChapters: completedChapterIds.length,
    totalNarrativeChapters: ALL_NARRATIVE_CHAPTERS.length,
    receivedLetters: [...receivedLetters].reverse(),
    completedOrders: [...completedOrders].reverse(),
    unreadLettersCount,
  };
}
