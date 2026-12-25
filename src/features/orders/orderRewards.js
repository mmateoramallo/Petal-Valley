import { getRecurringThankYou } from '../characters/dialogueEngine.js';

/**
 * Resuelve la recompensa y el diálogo final de un encargo entregado.
 */
export function resolveOrderCompletionPayload(order, affinityBefore = 0, seed = 0) {
  const petals = Math.max(0, Math.floor(order?.rewards?.petals || 60));
  const xp = Math.max(0, Math.floor(order?.rewards?.xp || 30));
  const affinity = Math.max(0, Math.floor(order?.rewards?.affinity || 10));

  const thankYouDialogue =
    order?.deliveryDialogue ||
    {
      text: getRecurringThankYou(order?.characterId, seed, affinityBefore + affinity),
      expression: 'happy',
    };

  return {
    petals,
    xp,
    affinity,
    thankYouDialogue,
    followUpLetter: order?.followUpLetter || null,
  };
}
