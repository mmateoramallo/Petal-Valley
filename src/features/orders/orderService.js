import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { validateBouquetForOrder } from './orderValidation.js';

/**
 * Operación lógica atómica de entrega de un encargo:
 * 1. Previene doble clic o entregas duplicadas.
 * 2. Re-valida los requisitos objetivos del ramo.
 * 3. Verifica la disponibilidad real de flores en el inventario compartido.
 * 4. Descuenta las flores del inventario.
 * 5. Acredita Pétalos, XP, nivel, afinidad, historial, carta de seguimiento y desbloquea el siguiente capítulo.
 * 6. Persiste el estado para evitar recompensas duplicadas al recargar.
 */
export function deliverActiveOrder(
  bouquet,
  { gardenStore = useGardenStore, progressionStore = useProgressionStore } = {}
) {
  const prog = progressionStore.getState();

  if (prog.isDelivering) {
    return { ok: false, reason: 'La entrega ya está en proceso.' };
  }

  const order = prog.activeOrder;
  if (!order) {
    return { ok: false, reason: 'No tienes un encargo activo para entregar.' };
  }

  if (prog.deliveredOrderIds.includes(order.id)) {
    return { ok: false, reason: 'Este encargo ya fue entregado anteriormente.' };
  }

  if (order.category === 'narrative' && prog.completedChapterIds.includes(order.chapterId)) {
    return { ok: false, reason: 'Este capítulo narrativo ya fue completado.' };
  }

  // 1. Re-validate bouquet against objective order requirements
  const validation = validateBouquetForOrder(order, bouquet);
  if (!validation.ok) {
    return {
      ok: false,
      reason: validation.missingReasons[0] || 'El ramo todavía no cumple todos los requisitos.',
      validation,
    };
  }

  // 2. Build flower consumption list from validated counts
  const flowersList = Object.entries(validation.flowerCounts)
    .filter(([, qty]) => qty > 0)
    .map(([type, quantity]) => ({ type, quantity }));

  // 3. Check real inventory stock before mutating anything
  const currentInventory = gardenStore.getState().inventory || {};
  for (const item of flowersList) {
    if ((currentInventory[item.type] || 0) < item.quantity) {
      return {
        ok: false,
        reason: 'No hay suficientes flores en tu mochila para completar este encargo.',
      };
    }
  }

  // 4. Lock, consume flowers, commit rewards & persist
  progressionStore.getState().setDelivering(true);
  try {
    const consumeRes = gardenStore.getState().consumeFlowersForBouquet(flowersList);
    if (!consumeRes.ok) {
      progressionStore.getState().setDelivering(false);
      return { ok: false, reason: consumeRes.reason };
    }

    const bouquetSnapshot = {
      items: (bouquet.items || []).map((it) => ({ ...it })),
      wrapping: bouquet.wrapping || 'kraft',
      ribbon: bouquet.ribbon || 'white',
    };

    const commitRes = progressionStore.getState().commitOrderCompletion(order, bouquetSnapshot);
    if (!commitRes.ok) {
      progressionStore.getState().setDelivering(false);
      return commitRes;
    }

    return {
      ok: true,
      completion: commitRes.completion,
    };
  } catch {
    progressionStore.getState().setDelivering(false);
    return { ok: false, reason: 'No se pudo completar la entrega. Intenta nuevamente.' };
  }
}
