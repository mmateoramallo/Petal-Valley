import { create } from 'zustand';
import { addAffinityPoints } from '../features/characters/characterAffinity.js';
import { MARKET_CATALOG } from '../features/market/marketCatalog.js';
import { replenishAvailableOrders } from '../features/orders/orderGenerator.js';
import { resolveOrderCompletionPayload } from '../features/orders/orderRewards.js';
import { addPetals } from '../features/progression/economy.js';
import { addExperience } from '../features/progression/levelSystem.js';
import {
  clearProgressionState,
  createInitialProgressionState,
  loadProgressionState,
  saveProgressionState,
} from '../features/progression/progressionStorage.js';

const initial = loadProgressionState();

export const useProgressionStore = create((set, get) => ({
  ...initial,
  // Transient UI state (not persisted)
  pendingCompletion: null,
  isDelivering: false,
  isPurchasing: false,

  markWelcomeSeen: () => {
    const state = get();
    if (state.hasSeenWelcomeLetter) return;
    const next = { ...state, hasSeenWelcomeLetter: true };
    set({ hasSeenWelcomeLetter: true });
    saveProgressionState(next);
  },

  markLetterRead: (letterId) => {
    const state = get();
    if (!letterId || state.readLetterIds.includes(letterId)) return;
    const nextRead = [...state.readLetterIds, letterId];
    set({ readLetterIds: nextRead });
    saveProgressionState({ ...state, readLetterIds: nextRead });
  },

  acceptOrder: (orderId) => {
    const state = get();
    if (state.activeOrder) {
      return { ok: false, reason: 'Ya tienes un encargo activo en curso.' };
    }
    const found = state.availableOrders.find((o) => o.id === orderId);
    if (!found) {
      return { ok: false, reason: 'No se encontró ese encargo en el tablón.' };
    }

    const remaining = state.availableOrders.filter((o) => o.id !== orderId);
    const nextState = {
      ...state,
      activeOrder: found,
      availableOrders: remaining,
    };

    set({
      activeOrder: found,
      availableOrders: remaining,
    });
    saveProgressionState(nextState);
    return { ok: true, order: found };
  },

  abandonActiveOrder: () => {
    const state = get();
    if (!state.activeOrder) {
      return { ok: false, reason: 'No hay ningún encargo activo para abandonar.' };
    }

    const abandoned = state.activeOrder;
    // Return narrative order back to board so story is never lost; recurring can stay or replenish cleanly
    const restoredPool = [abandoned, ...state.availableOrders];

    const replenished = replenishAvailableOrders({
      existingOrders: restoredPool,
      activeOrder: null,
      completedChapterIds: state.completedChapterIds,
      playerLevel: state.level,
      seedCounter: state.seedCounter,
      unlockedSpecies: state.unlockedSpecies,
    });

    const nextState = {
      ...state,
      activeOrder: null,
      pendingDelivery: null,
      availableOrders: replenished.orders,
      seedCounter: replenished.nextSeedCounter,
    };

    set({
      activeOrder: null,
      pendingDelivery: null,
      availableOrders: replenished.orders,
      seedCounter: replenished.nextSeedCounter,
    });
    saveProgressionState(nextState);
    return { ok: true, abandonedOrder: abandoned, refundedFlowers: state.pendingDelivery?.reservedFlowers || null };
  },

  /**
   * Aplica la finalización de un encargo ya validado y con flores descontadas.
   * Llamar exclusivamente a través de `deliverActiveOrder` en `orderService.js`.
   */
  commitOrderCompletion: (order, bouquetSnapshot) => {
    const state = get();
    if (!order || state.deliveredOrderIds.includes(order.id)) {
      return { ok: false, reason: 'Este encargo ya fue entregado.' };
    }
    if (order.category === 'narrative' && state.completedChapterIds.includes(order.chapterId)) {
      return { ok: false, reason: 'Este capítulo narrativo ya fue completado.' };
    }

    const affinityBefore = state.affinityByCharacter[order.characterId] || 0;
    const payload = resolveOrderCompletionPayload(
      order,
      affinityBefore,
      state.completedOrders.length + 1
    );

    const petalsRes = addPetals(state.petals, payload.petals);
    const xpRes = addExperience(state.xp, payload.xp);
    const affinityRes = addAffinityPoints(affinityBefore, payload.affinity);

    const nextAffinityMap = {
      ...state.affinityByCharacter,
      [order.characterId]: affinityRes.after,
    };

    const nextCompletedChapterIds =
      order.category === 'narrative' && order.chapterId
        ? [...state.completedChapterIds, order.chapterId]
        : state.completedChapterIds;

    const nextDeliveredIds = [...state.deliveredOrderIds, order.id];

    const completedRecord = {
      orderId: order.id,
      category: order.category,
      characterId: order.characterId,
      chapterId: order.chapterId || null,
      title: order.title,
      petalsEarned: petalsRes.gained,
      xpEarned: xpRes.delta,
      affinityEarned: affinityRes.delta,
      completedAt: Date.now(),
    };

    const nextCompletedOrders = [...state.completedOrders, completedRecord];

    const nextReceivedLetters = [...state.receivedLetters];
    if (payload.followUpLetter) {
      const alreadyHas = nextReceivedLetters.some((l) => l.id === payload.followUpLetter.id);
      if (!alreadyHas) {
        nextReceivedLetters.push({
          id: payload.followUpLetter.id,
          characterId: order.characterId,
          chapterId: order.chapterId || null,
          title: payload.followUpLetter.title,
          text: payload.followUpLetter.text,
          expression: payload.followUpLetter.expression || 'happy',
          receivedAt: Date.now(),
        });
      }
    }

    if (xpRes.leveledUp) {
      const newlyUnlocked = MARKET_CATALOG.filter(
        (p) => p.requiredLevel > xpRes.levelBefore && p.requiredLevel <= xpRes.levelAfter
      );
      if (newlyUnlocked.length > 0) {
        const letterId = `amelia_unlock_lv_${xpRes.levelAfter}`;
        if (!nextReceivedLetters.some((l) => l.id === letterId)) {
          const names = newlyUnlocked.map((p) => p.name).join(', ');
          nextReceivedLetters.push({
            id: letterId,
            characterId: 'amelia',
            chapterId: null,
            title: `Novedades de Nivel ${xpRes.levelAfter} en el Mercado`,
            text: `¡Felicitaciones por alcanzar el Nivel ${xpRes.levelAfter} de florista! Ya habilité en mi Mercado Botánico: ${names}. Cuando gustes, pasa por la tienda para verlos.`,
            expression: 'happy',
            receivedAt: Date.now(),
          });
        }
      }
    }

    const replenished = replenishAvailableOrders({
      existingOrders: state.availableOrders,
      activeOrder: null,
      completedChapterIds: nextCompletedChapterIds,
      playerLevel: xpRes.levelAfter,
      seedCounter: state.seedCounter + 1,
      unlockedSpecies: state.unlockedSpecies,
    });

    const completionSummary = {
      order,
      bouquetSnapshot,
      thankYouDialogue: payload.thankYouDialogue,
      petalsEarned: petalsRes.gained,
      totalPetals: petalsRes.after,
      xpEarned: xpRes.delta,
      levelBefore: xpRes.levelBefore,
      levelAfter: xpRes.levelAfter,
      leveledUp: xpRes.leveledUp,
      titleAfter: xpRes.titleAfter,
      affinityEarned: affinityRes.delta,
      affinityAfter: affinityRes.after,
      affinityTierAfter: affinityRes.tierAfter,
      affinityTierUp: affinityRes.tierUp,
      hasFollowUpLetter: Boolean(payload.followUpLetter),
      followUpLetterTitle: payload.followUpLetter?.title || null,
    };

    const nextPersisted = {
      ...state,
      petals: petalsRes.after,
      xp: xpRes.afterXp,
      level: xpRes.levelAfter,
      affinityByCharacter: nextAffinityMap,
      completedChapterIds: nextCompletedChapterIds,
      deliveredOrderIds: nextDeliveredIds,
      availableOrders: replenished.orders,
      activeOrder: null,
      pendingDelivery: null,
      completedOrders: nextCompletedOrders,
      receivedLetters: nextReceivedLetters,
      seedCounter: replenished.nextSeedCounter,
    };

    set({
      petals: nextPersisted.petals,
      xp: nextPersisted.xp,
      level: nextPersisted.level,
      affinityByCharacter: nextPersisted.affinityByCharacter,
      completedChapterIds: nextPersisted.completedChapterIds,
      deliveredOrderIds: nextPersisted.deliveredOrderIds,
      availableOrders: nextPersisted.availableOrders,
      activeOrder: null,
      pendingDelivery: null,
      completedOrders: nextPersisted.completedOrders,
      receivedLetters: nextPersisted.receivedLetters,
      seedCounter: nextPersisted.seedCounter,
      pendingCompletion: completionSummary,
      isDelivering: false,
    });

    saveProgressionState(nextPersisted);
    return { ok: true, completion: completionSummary };
  },

  setPendingDelivery: (delivery) => {
    const state = get();
    const next = { ...state, pendingDelivery: delivery || null };
    set({ pendingDelivery: delivery || null });
    saveProgressionState(next);
  },

  clearPendingDelivery: () => {
    const state = get();
    const next = { ...state, pendingDelivery: null };
    set({ pendingDelivery: null });
    saveProgressionState(next);
  },

  setDelivering: (flag) => set({ isDelivering: Boolean(flag) }),

  setPurchasing: (flag) => set({ isPurchasing: Boolean(flag) }),

  markMarketVisited: () => {
    const state = get();
    if (state.hasVisitedMarket) return;
    const next = { ...state, hasVisitedMarket: true };
    set({ hasVisitedMarket: true });
    saveProgressionState(next);
  },

  setPersistedZone: (zoneId, spawnKey = 'default') => {
    const state = get();
    if (state.currentZone === zoneId && state.currentSpawnKey === spawnKey) return;
    const next = { ...state, currentZone: zoneId, currentSpawnKey: spawnKey };
    set({ currentZone: zoneId, currentSpawnKey: spawnKey });
    saveProgressionState(next);
  },

  equipWateringTool: (toolId) => {
    const state = get();
    if (!state.unlockedTools.includes(toolId)) {
      return { ok: false, reason: 'Aún no has adquirido esta regadera.' };
    }
    const next = { ...state, equippedToolId: toolId };
    set({ equippedToolId: toolId });
    saveProgressionState(next);
    return { ok: true, equippedToolId: toolId };
  },

  /**
   * Registra de forma atómica el descuento de Pétalos y el desbloqueo permanente.
   * Llamar exclusivamente a través de `purchaseMarketProduct` en `marketService.js`.
   */
  commitMarketPurchase: (product) => {
    const state = get();
    if (!product || typeof product.price !== 'number' || product.price < 0) {
      return { ok: false, reason: 'Producto inválido.' };
    }
    if (state.petals < product.price) {
      return { ok: false, reason: 'No tienes suficientes Pétalos.' };
    }

    const petalsAfter = Math.max(0, state.petals - product.price);
    const nextUnlockedSpecies = [...(state.unlockedSpecies || [])];
    const nextUnlockedTools = [...(state.unlockedTools || ['basic_can'])];
    let nextEquippedToolId = state.equippedToolId || 'basic_can';
    const nextUnlockedWrappings = [...(state.unlockedWrappings || [])];
    const nextUnlockedRibbons = [...(state.unlockedRibbons || [])];

    if (product.unlockType === 'species') {
      if (nextUnlockedSpecies.includes(product.targetId)) {
        return { ok: false, reason: 'Ya desbloqueaste esta especie.' };
      }
      nextUnlockedSpecies.push(product.targetId);
    } else if (product.unlockType === 'tool') {
      if (nextUnlockedTools.includes(product.targetId)) {
        return { ok: false, reason: 'Ya posees esta herramienta.' };
      }
      nextUnlockedTools.push(product.targetId);
      nextEquippedToolId = product.targetId;
    } else if (product.unlockType === 'wrapping') {
      if (nextUnlockedWrappings.includes(product.targetId)) {
        return { ok: false, reason: 'Ya posees este envoltorio.' };
      }
      nextUnlockedWrappings.push(product.targetId);
    } else if (product.unlockType === 'ribbon') {
      if (nextUnlockedRibbons.includes(product.targetId)) {
        return { ok: false, reason: 'Ya posees esta cinta.' };
      }
      nextUnlockedRibbons.push(product.targetId);
    }

    const nextPurchaseHistory = [
      ...(state.purchaseHistory || []),
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        purchasedAt: Date.now(),
      },
    ];

    const nextPersisted = {
      ...state,
      petals: petalsAfter,
      unlockedSpecies: nextUnlockedSpecies,
      unlockedTools: nextUnlockedTools,
      equippedToolId: nextEquippedToolId,
      unlockedWrappings: nextUnlockedWrappings,
      unlockedRibbons: nextUnlockedRibbons,
      purchaseHistory: nextPurchaseHistory,
    };

    const saved = saveProgressionState(nextPersisted);
    if (!saved && typeof window !== 'undefined' && window.localStorage) {
      // Storage write failed; do not leave inconsistent unlock
      return { ok: false, reason: 'No se pudo guardar la compra en el navegador.' };
    }

    set({
      petals: petalsAfter,
      unlockedSpecies: nextUnlockedSpecies,
      unlockedTools: nextUnlockedTools,
      equippedToolId: nextEquippedToolId,
      unlockedWrappings: nextUnlockedWrappings,
      unlockedRibbons: nextUnlockedRibbons,
      purchaseHistory: nextPurchaseHistory,
      isPurchasing: false,
    });

    return { ok: true, petalsAfter };
  },

  clearPendingCompletion: () => set({ pendingCompletion: null }),

  getUnreadLettersCount: () => {
    const { receivedLetters, readLetterIds } = get();
    return receivedLetters.filter((l) => !readLetterIds.includes(l.id)).length;
  },

  hasBoardNotification: () => {
    const { availableOrders, activeOrder, receivedLetters, readLetterIds, hasSeenWelcomeLetter } =
      get();
    if (!hasSeenWelcomeLetter) return true;
    const hasUnread = receivedLetters.some((l) => !readLetterIds.includes(l.id));
    if (hasUnread) return true;
    return !activeOrder && availableOrders.length > 0;
  },

  resetProgression: () => {
    clearProgressionState();
    const fresh = createInitialProgressionState();
    set({
      ...fresh,
      pendingCompletion: null,
      isDelivering: false,
      isPurchasing: false,
    });
  },
}));
