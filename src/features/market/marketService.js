import { AMELIA_CHARACTER } from '../characters/characterCatalog.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { getMarketProductById } from './marketCatalog.js';
import { evaluateMarketProductStatus } from './marketValidation.js';

/**
 * Servicio centralizado de compras del Mercado Botánico.
 * Garantiza:
 * - Precio tomado únicamente del catálogo canónico (nunca de la UI).
 * - Sin saldos negativos, sin compras duplicadas, sin doble clic.
 * - Descuento + desbloqueo + creación de macetas (si es semilla) + persistencia atómica.
 */
export function purchaseMarketProduct(
  productId,
  { progressionStore = useProgressionStore, gardenStore = useGardenStore } = {}
) {
  const prog = progressionStore.getState();

  if (prog.isPurchasing) {
    return { ok: false, reason: 'Ya hay una compra en proceso.' };
  }

  const product = getMarketProductById(productId);
  if (!product) {
    return { ok: false, reason: 'Producto inválido o inexistente.' };
  }

  const check = evaluateMarketProductStatus(product, prog);
  if (!check.ok) {
    return { ok: false, status: check.status, reason: check.reason };
  }

  // Final guard against negative balance
  if ((prog.petals || 0) < product.price) {
    return {
      ok: false,
      status: 'insufficient_petals',
      reason: 'Saldo insuficiente de Pétalos.',
    };
  }

  progressionStore.getState().setPurchasing(true);
  try {
    const commitRes = progressionStore.getState().commitMarketPurchase(product);
    if (!commitRes.ok) {
      progressionStore.getState().setPurchasing(false);
      return commitRes;
    }

    // If a new species was unlocked, ensure its 2 sunlit ceramic pots exist in useGardenStore immediately
    if (product.unlockType === 'species') {
      gardenStore.getState().ensureUnlockedSpeciesPlants([product.targetId]);
    }

    const dialogueKey =
      product.unlockType === 'species'
        ? 'buySeed'
        : product.unlockType === 'tool'
          ? 'buyTool'
          : 'buyStationery';

    return {
      ok: true,
      product,
      petalsAfter: commitRes.petalsAfter,
      ameliaLine: AMELIA_CHARACTER.dialogues[dialogueKey],
    };
  } catch {
    progressionStore.getState().setPurchasing(false);
    return { ok: false, reason: 'No se pudo completar la compra. Intenta de nuevo.' };
  }
}
