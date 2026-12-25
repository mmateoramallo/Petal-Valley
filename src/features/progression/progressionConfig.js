/**
 * Configuración de progresión, niveles de florista y economía inicial (Pétalos).
 */

export const PROGRESSION_STORAGE_KEY = 'petal-valley-progression-v2';
export const PROGRESSION_SAVE_VERSION = 2;

export const MAX_AVAILABLE_ORDERS = 3;

export const FLORIST_RANKS = [
  { minLevel: 1, title: 'Aprendiz de jardinería' },
  { minLevel: 3, title: 'Jardinero del valle' },
  { minLevel: 5, title: 'Florista' },
  { minLevel: 10, title: 'Artista botánico' },
  { minLevel: 15, title: 'Maestro florista' },
  { minLevel: 20, title: 'Guardián de Petal Valley' },
];

export const ECONOMY_TIERS = {
  simple: { minPetals: 60, maxPetals: 120, baseXp: 40, baseAffinity: 10 },
  intermediate: { minPetals: 120, maxPetals: 200, baseXp: 70, baseAffinity: 14 },
  advanced: { minPetals: 200, maxPetals: 350, baseXp: 110, baseAffinity: 18 },
};

/**
 * Curva de experiencia suave y progresiva:
 * Nivel 1 -> 2: 90 XP
 * Nivel 2 -> 3: 130 XP
 * Nivel 3 -> 4: 175 XP
 * Evita saltos abruptos de dificultad.
 */
export function getXpRequiredForNextLevel(level) {
  const safeLevel = Math.max(1, Math.floor(level));
  return Math.round(90 + (safeLevel - 1) * 40 + Math.pow(safeLevel - 1, 1.35) * 12);
}
