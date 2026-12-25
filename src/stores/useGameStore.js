import { create } from 'zustand';
import {
  detectGraphicsCapabilities,
  resolveGraphicsProfile,
} from '../utils/graphicsCapabilities.js';
import { gameInput } from '../utils/inputController.js';
import {
  exitPointerLockSafe,
  resolvePointerLockTransition,
  shouldPauseOnFocusLoss,
} from '../utils/pointerLockManager.js';

const initialCapabilities = detectGraphicsCapabilities();
const prefersReducedMotion =
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;

export const useGameStore = create((set, get) => ({
  // 'start' | 'playing' | 'paused'
  gamePhase: 'start',
  // 'none' | 'inventory' | 'bouquet' | 'audio' | 'orders' | 'journal' | 'order-complete'
  activeModal: 'none',
  // 'gift' | 'order'
  bouquetContext: 'gift',
  isPointerLocked: false,
  pointerLockError: null,
  showControlsHelp: !initialCapabilities.isTouch,
  isTabVisible: true,
  reduceAnimations: prefersReducedMotion,

  // Graphics & compatibility
  capabilities: initialCapabilities,
  graphicsProfile: 'auto',
  renderMode: initialCapabilities.hasWebGL ? '3d' : '2d',
  webglError: null,
  contextLossCount: 0,
  isTouchMode: initialCapabilities.isTouch,

  // Dev diagnostics ([F3])
  showDiagnostics: false,
  diagnostics: {
    renderer: initialCapabilities.hasWebGL ? 'WebGL2 (3D)' : 'Canvas 2D',
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
  },

  // Interaction & tools
  hoveredInteractable: null,
  interactionNotice: null,
  wateringCanOwned: false,
  isWateringCanEquipped: false,
  lastActionEvent: null, // { type: 'water' | 'harvest', id, timestamp }

  getResolvedGraphics: () => {
    const { graphicsProfile, capabilities } = get();
    return resolveGraphicsProfile(graphicsProfile, capabilities);
  },

  setGraphicsProfile: (profile) => set({ graphicsProfile: profile }),

  setRenderMode: (mode) => {
    exitPointerLockSafe();
    gameInput.resetAllMovement();
    set((state) => ({
      renderMode: mode,
      isPointerLocked: false,
      pointerLockError: null,
      hoveredInteractable: null,
      webglError: mode === '3d' ? null : state.webglError,
      diagnostics: {
        ...state.diagnostics,
        renderer: mode === '3d' ? 'WebGL2 (3D)' : 'Canvas 2D',
      },
    }));
  },

  recordContextLoss: (message) =>
    set((state) => ({
      contextLossCount: state.contextLossCount + 1,
      webglError: message,
      renderMode: '2d',
      diagnostics: {
        ...state.diagnostics,
        renderer: 'Canvas 2D (Fallback)',
      },
    })),

  retry3DMode: () => {
    const { contextLossCount, capabilities } = get();
    if (!capabilities.hasWebGL || contextLossCount >= 3) {
      return false;
    }
    set({
      webglError: null,
      renderMode: '3d',
      diagnostics: {
        ...get().diagnostics,
        renderer: 'WebGL2 (3D)',
      },
    });
    return true;
  },

  setTabVisible: (visible) => set({ isTabVisible: visible }),

  setReduceAnimations: (reduce) => set({ reduceAnimations: Boolean(reduce) }),

  toggleDiagnostics: () =>
    set((state) => ({ showDiagnostics: !state.showDiagnostics })),

  updateDiagnostics: (partial) =>
    set((state) => ({
      diagnostics: { ...state.diagnostics, ...partial },
    })),

  enterGreenhouse: () =>
    set((state) => ({
      gamePhase: 'playing',
      activeModal: 'none',
      interactionNotice: {
        title: 'Bienvenido a Petal Valley',
        message: state.isTouchMode
          ? 'Usa el joystick izquierdo para caminar, toca o usa el botón de acción para regar y recolectar.'
          : 'Recorre el invernadero con WASD, recoge la regadera en el estante derecho y cuida las flores con [E].',
        timestamp: Date.now(),
      },
    })),

  setPointerLocked: (locked) => {
    const state = get();
    const next = resolvePointerLockTransition({
      isNowLocked: Boolean(locked),
      gamePhase: state.gamePhase,
      activeModal: state.activeModal,
      renderMode: state.renderMode,
      isTouchMode: state.isTouchMode,
    });

    if (next.shouldExitLock) {
      exitPointerLockSafe();
    }

    if (!next.isPointerLocked) {
      gameInput.resetAllMovement();
    }

    set({
      isPointerLocked: next.isPointerLocked,
      gamePhase: next.gamePhase,
      pointerLockError: next.isPointerLocked ? null : state.pointerLockError,
      hoveredInteractable: next.gamePhase === 'paused' ? null : state.hoveredInteractable,
    });
  },

  recordPointerLockError: (message = 'Haz clic nuevamente para retomar el control de la cámara.') => {
    gameInput.resetAllMovement();
    set({
      isPointerLocked: false,
      pointerLockError: message,
    });
  },

  clearPointerLockError: () => set({ pointerLockError: null }),

  handleWindowFocusLoss: () => {
    gameInput.resetAllMovement();
    exitPointerLockSafe();
    const state = get();
    const pause = shouldPauseOnFocusLoss({
      gamePhase: state.gamePhase,
      activeModal: state.activeModal,
      renderMode: state.renderMode,
      isTouchMode: state.isTouchMode,
    });

    set({
      isPointerLocked: false,
      hoveredInteractable: null,
      gamePhase: pause ? 'paused' : state.gamePhase,
    });
  },

  pauseGame: () => {
    exitPointerLockSafe();
    gameInput.resetAllMovement();
    set({
      gamePhase: 'paused',
      isPointerLocked: false,
      hoveredInteractable: null,
    });
  },

  resumeGame: () => set({ gamePhase: 'playing', activeModal: 'none', pointerLockError: null }),

  returnToTitle: () => {
    exitPointerLockSafe();
    gameInput.resetAllMovement();
    set({
      gamePhase: 'start',
      activeModal: 'none',
      isPointerLocked: false,
      pointerLockError: null,
      hoveredInteractable: null,
      interactionNotice: null,
    });
  },

  openModal: (modalName) => {
    exitPointerLockSafe();
    gameInput.resetAllMovement();
    set((state) => ({
      activeModal: modalName,
      bouquetContext: modalName === 'bouquet' ? 'gift' : state.bouquetContext,
      isPointerLocked: false,
      pointerLockError: null,
      hoveredInteractable: null,
    }));
  },

  openBouquetModal: (context = 'gift') => {
    exitPointerLockSafe();
    gameInput.resetAllMovement();
    set({
      activeModal: 'bouquet',
      bouquetContext: context === 'order' ? 'order' : 'gift',
      isPointerLocked: false,
      pointerLockError: null,
      hoveredInteractable: null,
    });
  },

  setBouquetContext: (context) =>
    set({ bouquetContext: context === 'order' ? 'order' : 'gift' }),

  closeModal: () => set({ activeModal: 'none', pointerLockError: null }),

  toggleControlsHelp: () =>
    set((state) => ({ showControlsHelp: !state.showControlsHelp })),

  setHoveredInteractable: (interactable) => {
    const current = get().hoveredInteractable;
    if (
      current?.id === interactable?.id &&
      current?.prompt === interactable?.prompt
    ) {
      return;
    }
    set({ hoveredInteractable: interactable });
  },

  showNotice: (title, message, species = null) =>
    set({
      interactionNotice: {
        title,
        message,
        species,
        timestamp: Date.now(),
      },
    }),

  clearNotice: () => set({ interactionNotice: null }),

  pickUpWateringCan: () =>
    set({
      wateringCanOwned: true,
      isWateringCanEquipped: true,
    }),

  putDownWateringCan: () =>
    set({
      wateringCanOwned: false,
      isWateringCanEquipped: false,
    }),

  toggleEquipWateringCan: () =>
    set((state) => {
      if (!state.wateringCanOwned) return state;
      return { isWateringCanEquipped: !state.isWateringCanEquipped };
    }),

  emitActionEvent: (type, id) =>
    set({
      lastActionEvent: { type, id, timestamp: Date.now() },
    }),
}));
