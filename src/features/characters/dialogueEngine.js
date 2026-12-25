import { getAffinityTier } from './characterAffinity.js';
import { getCharacterById, getCharacterPortrait } from './characterCatalog.js';

function pickSeeded(list, seed = 0) {
  if (!Array.isArray(list) || list.length === 0) return '';
  const idx = Math.abs(Math.floor(seed)) % list.length;
  return list[idx];
}

/**
 * Construye una línea de diálogo enriquecida con metadatos del personaje y retrato.
 */
export function buildDialogueLine(characterId, text, expression = 'neutral') {
  const character = getCharacterById(characterId);
  if (!character) {
    return {
      characterId,
      speakerName: 'Habitante del valle',
      epithet: '',
      expression: 'neutral',
      portrait: null,
      text: text || '',
    };
  }

  return {
    characterId: character.id,
    speakerName: character.name,
    epithet: character.epithet,
    accentColor: character.accentColor,
    expression,
    portrait: getCharacterPortrait(character.id, expression),
    text: text || '',
  };
}

/**
 * Obtiene un saludo contextual para pedidos recurrentes o visitas al perfil del personaje.
 */
export function getRecurringGreeting(characterId, seed = 0) {
  const character = getCharacterById(characterId);
  if (!character) return '';
  return pickSeeded(character.recurringGreetings, seed);
}

/**
 * Obtiene un agradecimiento variado para pedidos recurrentes completados.
 */
export function getRecurringThankYou(characterId, seed = 0, affinityPoints = 0) {
  const character = getCharacterById(characterId);
  if (!character) return 'Muchas gracias por este hermoso ramo.';
  const base = pickSeeded(character.recurringThanks, seed);
  const tier = getAffinityTier(affinityPoints);

  if (tier.id === 'trusted_friend') {
    return `${base} Es una alegría saber que siempre puedo contar con tu invernadero.`;
  }
  return base;
}

/**
 * Obtiene un consejo de jardinería o nota botánica opcional (Arthur / Violeta).
 */
export function getCharacterTip(characterId, seed = 0) {
  const character = getCharacterById(characterId);
  if (!character) return null;
  if (character.gardeningTips?.length) {
    return pickSeeded(character.gardeningTips, seed);
  }
  if (character.botanicalNotes?.length) {
    return pickSeeded(character.botanicalNotes, seed);
  }
  return null;
}
