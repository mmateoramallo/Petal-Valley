import { getMarketProductById } from './marketCatalog.js';
import { isMarketProductOwned } from './unlockLogic.js';

/**
 * Evalúa el estado de disponibilidad de un producto del Mercado Botánico.
 * Estados posibles: 'available' | 'locked_level' | 'insufficient_petals' | 'owned' | 'equipped'
 */
export function evaluateMarketProductStatus(productOrId, progressionState = {}) {
  const product =
    typeof productOrId === 'string' ? getMarketProductById(productOrId) : productOrId;

  if (!product) {
    return {
      ok: false,
      status: 'invalid',
      reason: 'Producto no encontrado en el catálogo.',
    };
  }

  const owned = isMarketProductOwned(product, progressionState);
  if (owned) {
    if (
      product.unlockType === 'tool' &&
      progressionState.equippedToolId === product.targetId
    ) {
      return { ok: false, status: 'equipped', reason: 'Ya tienes esta herramienta equipada.' };
    }
    return { ok: false, status: 'owned', reason: 'Ya adquiriste este artículo.' };
  }

  const playerLevel = progressionState.level || 1;
  if (playerLevel < product.requiredLevel) {
    return {
      ok: false,
      status: 'locked_level',
      reason: `Requiere nivel de florista ${product.requiredLevel}.`,
    };
  }

  const petals = progressionState.petals || 0;
  if (petals < product.price) {
    return {
      ok: false,
      status: 'insufficient_petals',
      reason: `Te faltan ${product.price - petals} Pétalos.`,
    };
  }

  return { ok: true, status: 'available', reason: '' };
}
