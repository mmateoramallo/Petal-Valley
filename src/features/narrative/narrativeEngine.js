import { CHARACTER_IDS } from '../characters/characterCatalog.js';
import { ARTHUR_STORY } from './arthurStory.js';
import { CLARA_STORY } from './claraStory.js';
import { ELENA_STORY } from './elenaStory.js';
import { OLIVER_STORY } from './oliverStory.js';
import { VIOLETA_STORY } from './violetaStory.js';

export const STORIES_BY_CHARACTER = {
  elena: ELENA_STORY,
  oliver: OLIVER_STORY,
  violeta: VIOLETA_STORY,
  arthur: ARTHUR_STORY,
  clara: CLARA_STORY,
};

export const ALL_NARRATIVE_CHAPTERS = CHARACTER_IDS.flatMap(
  (id) => STORIES_BY_CHARACTER[id] || []
);

const CHAPTER_BY_ID = Object.fromEntries(
  ALL_NARRATIVE_CHAPTERS.map((chapter) => [chapter.chapterId, chapter])
);

export function getChapterById(chapterId) {
  return CHAPTER_BY_ID[chapterId] || null;
}

export function getCharacterChapters(characterId) {
  return STORIES_BY_CHARACTER[characterId] || [];
}

/**
 * Comprueba si un capítulo narrativo está desbloqueado y pendiente de completarse.
 * - Nunca permite repetir un capítulo ya completado.
 * - Exige que todos los capítulos previos requeridos estén completados.
 * - Respeta el nivel mínimo opcional.
 */
export function isChapterUnlocked(chapter, completedChapterIds = [], playerLevel = 1) {
  if (!chapter) return false;
  const completedSet = new Set(completedChapterIds);
  if (completedSet.has(chapter.chapterId)) return false;

  const prereqs = chapter.requiredPreviousChapters || [];
  for (const reqId of prereqs) {
    if (!completedSet.has(reqId)) return false;
  }

  const minLevel = chapter.minLevel || 1;
  if (playerLevel < minLevel) return false;

  return true;
}

/**
 * Devuelve el siguiente capítulo narrativo disponible para un personaje concreto (o null).
 */
export function getNextAvailableChapterForCharacter(
  characterId,
  completedChapterIds = [],
  playerLevel = 1
) {
  const chapters = getCharacterChapters(characterId);
  for (const chapter of chapters) {
    if (isChapterUnlocked(chapter, completedChapterIds, playerLevel)) {
      return chapter;
    }
  }
  return null;
}

/**
 * Devuelve todos los capítulos narrativos actualmente desbloqueados y pendientes
 * en todo el valle (como máximo uno por personaje, respetando el orden secuencial).
 */
export function getAvailableNarrativeChapters(completedChapterIds = [], playerLevel = 1) {
  const available = [];
  for (const characterId of CHARACTER_IDS) {
    const next = getNextAvailableChapterForCharacter(
      characterId,
      completedChapterIds,
      playerLevel
    );
    if (next) available.push(next);
  }
  return available;
}

/**
 * Calcula el progreso narrativo de un personaje para mostrar en su perfil o diario
 * sin revelar spoilers de capítulos aún no descubiertos.
 */
export function getCharacterStoryProgress(characterId, completedChapterIds = []) {
  const chapters = getCharacterChapters(characterId);
  const completedSet = new Set(completedChapterIds);
  const completedChapters = chapters.filter((c) => completedSet.has(c.chapterId));
  return {
    characterId,
    completedCount: completedChapters.length,
    totalCount: chapters.length,
    completedChapters,
    isArcComplete: chapters.length > 0 && completedChapters.length === chapters.length,
  };
}

/**
 * Carta de bienvenida que se muestra la primera vez que el jugador abre el tablón.
 */
export const WELCOME_BOARD_LETTER = {
  id: 'welcome_petal_valley_2',
  senderName: 'Los vecinos de Petal Valley',
  title: 'Bienvenida al tablón: Cartas del valle',
  text:
    'Querido florista:\n\n¡Qué alegría ver las puertas del invernadero abiertas de nuevo! Dejamos este tablón de madera para acercarte nuestras cartas y encargos florales.\n\nCada sobre guarda una pequeña historia del valle. Puedes leer las cartas con calma, aceptar un encargo a la vez, cultivar las flores necesarias y preparar el ramo en tu Taller Botánico. Y, por supuesto, siempre podrás seguir creando ramos personales para regalar a quien quieras fuera del valle.\n\nCon cariño,\nElena, Oliver, Violeta, Arthur y Clara',
};
