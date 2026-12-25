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

/**
 * Prepara un ramo válido para entrega física presencial:
 * - Valida requisitos y stock disponible.
 * - Reserva (descuenta) las flores exactas en inventario para impedir doble uso.
 * - Persiste la composición exacta en `pendingDelivery` para conservarla al cambiar
 *   de zona o recargar el navegador.
 */
export function prepareBouquetForPhysicalDelivery(
  bouquet,
  { gardenStore = useGardenStore, progressionStore = useProgressionStore } = {}
) {
  const prog = progressionStore.getState();
  const order = prog.activeOrder;

  if (!order) {
    return { ok: false, reason: 'No tienes un encargo activo para preparar.' };
  }
  if (prog.pendingDelivery && prog.pendingDelivery.orderId === order.id) {
    return { ok: false, reason: 'Ya tienes un ramo preparado para entregar en este encargo.' };
  }

  const validation = validateBouquetForOrder(order, bouquet);
  if (!validation.ok) {
    return {
      ok: false,
      reason: validation.missingReasons[0] || 'El ramo todavía no cumple todos los requisitos.',
      validation,
    };
  }

  const flowersList = Object.entries(validation.flowerCounts)
    .filter(([, qty]) => qty > 0)
    .map(([type, quantity]) => ({ type, quantity }));

  const currentInventory = gardenStore.getState().inventory || {};
  for (const item of flowersList) {
    if ((currentInventory[item.type] || 0) < item.quantity) {
      return {
        ok: false,
        reason: 'No hay suficientes flores disponibles en tu mochila.',
      };
    }
  }

  const consumed = gardenStore.getState().consumeFlowersForBouquet(flowersList);
  if (!consumed.ok) {
    return { ok: false, reason: consumed.reason };
  }

  const delivery = {
    id: `delivery_${order.id}_${Date.now()}`,
    orderId: order.id,
    characterId: order.characterId,
    items: (bouquet.items || []).map((it) => ({ ...it })),
    wrapping: bouquet.wrapping || 'kraft',
    ribbon: bouquet.ribbon || 'white',
    reservedFlowers: { ...validation.flowerCounts },
    preparedAt: Date.now(),
  };

  progressionStore.getState().setPendingDelivery(delivery);
  return { ok: true, pendingDelivery: delivery };
}

/**
 * Cancela un ramo preparado para entrega física y devuelve íntegramente las flores
 * reservadas a la mochila del jugador.
 */
export function cancelPendingPhysicalDelivery({
  gardenStore = useGardenStore,
  progressionStore = useProgressionStore,
} = {}) {
  const pending = progressionStore.getState().pendingDelivery;
  if (!pending) {
    return { ok: false, reason: 'No hay ningún ramo preparado para cancelar.' };
  }
  if (pending.reservedFlowers) {
    gardenStore.getState().refundFlowersToInventory(pending.reservedFlowers);
  }
  progressionStore.getState().clearPendingDelivery();
  return { ok: true, refundedFlowers: pending.reservedFlowers };
}

/**
 * Confirma la entrega física presencial al hablar con el cliente destinatario.
 * Reutiliza la misma transacción `commitOrderCompletion` sin volver a descontar flores
 * ni acreditar recompensas duplicadas.
 */
export function deliverPendingBouquetInPerson(
  recipientCharacterId,
  { progressionStore = useProgressionStore } = {}
) {
  const prog = progressionStore.getState();

  if (prog.isDelivering) {
    return { ok: false, reason: 'La entrega ya está en proceso.' };
  }

  const order = prog.activeOrder;
  const pending = prog.pendingDelivery;

  if (!order || !pending) {
    return { ok: false, reason: 'No tienes un ramo preparado para entregar.' };
  }
  if (pending.orderId !== order.id) {
    return { ok: false, reason: 'El ramo preparado no corresponde al encargo activo.' };
  }
  if (pending.characterId !== recipientCharacterId) {
    return { ok: false, reason: 'Este ramo pertenece a otro habitante del valle.' };
  }
  if (prog.deliveredOrderIds.includes(order.id)) {
    return { ok: false, reason: 'Este encargo ya fue entregado anteriormente.' };
  }

  const validation = validateBouquetForOrder(order, pending);
  if (!validation.ok) {
    return { ok: false, reason: 'El ramo preparado ya no cumple los requisitos del encargo.' };
  }

  progressionStore.getState().setDelivering(true);
  try {
    const commitRes = progressionStore.getState().commitOrderCompletion(order, {
      items: pending.items,
      wrapping: pending.wrapping,
      ribbon: pending.ribbon,
    });
    if (!commitRes.ok) {
      progressionStore.getState().setDelivering(false);
      return commitRes;
    }
    return { ok: true, completion: commitRes.completion };
  } catch {
    progressionStore.getState().setDelivering(false);
    return { ok: false, reason: 'No se pudo finalizar la entrega presencial.' };
  }
}
