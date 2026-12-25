import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useGameStore } from '../stores/useGameStore.js';
import { gameInput } from './inputController.js';
import {
  exitPointerLockSafe,
  isPointerLockedTo,
  requestPointerLockSafe,
  resolvePointerLockTransition,
  shouldPauseOnFocusLoss,
} from './pointerLockManager.js';

describe('pointerLockManager & focus-loss recovery (Phase 6.1)', () => {
  beforeEach(() => {
    gameInput.resetAllMovement();
    useGameStore.setState({
      gamePhase: 'playing',
      activeModal: 'none',
      renderMode: '3d',
      isTouchMode: false,
      isPointerLocked: true,
      pointerLockError: null,
      hoveredInteractable: { id: 'order-board', prompt: '[E] Leer Cartas del valle' },
    });
  });

  it('pauses desktop 3D exploration and clears held keys + hovered target on window/tab focus loss', () => {
    gameInput.setKeyboardKey('forward', true);
    gameInput.setKeyboardKey('sprint', true);
    expect(gameInput.getMovementVector().z).toBe(1);

    useGameStore.getState().handleWindowFocusLoss();

    const st = useGameStore.getState();
    expect(st.gamePhase).toBe('paused');
    expect(st.isPointerLocked).toBe(false);
    expect(st.hoveredInteractable).toBeNull();
    expect(gameInput.getMovementVector()).toEqual({ x: 0, z: 0, sprint: false });
  });

  it('preserves open modals (Bouquet Studio, Journal, Orders) on tab switch without overlaying PauseMenu', () => {
    for (const modal of ['bouquet', 'journal', 'orders', 'inventory']) {
      useGameStore.setState({
        gamePhase: 'playing',
        activeModal: modal,
        renderMode: '3d',
        isTouchMode: false,
      });

      useGameStore.getState().handleWindowFocusLoss();

      const st = useGameStore.getState();
      expect(st.activeModal).toBe(modal);
      expect(st.gamePhase).toBe('playing');
      expect(st.isPointerLocked).toBe(false);
    }
  });

  it('does not force PauseMenu on focus loss in 2D or touch mode while still clearing movement', () => {
    expect(
      shouldPauseOnFocusLoss({
        gamePhase: 'playing',
        activeModal: 'none',
        renderMode: '2d',
        isTouchMode: false,
      })
    ).toBe(false);

    expect(
      shouldPauseOnFocusLoss({
        gamePhase: 'playing',
        activeModal: 'none',
        renderMode: '3d',
        isTouchMode: true,
      })
    ).toBe(false);

    useGameStore.setState({ renderMode: '2d', gamePhase: 'playing', activeModal: 'none' });
    gameInput.setJoystick(0.8, 0.5, true);
    useGameStore.getState().handleWindowFocusLoss();
    expect(useGameStore.getState().gamePhase).toBe('playing');
    expect(gameInput.getMovementVector()).toEqual({ x: 0, z: 0, sprint: false });
  });

  it('resolves pointerlockchange transitions safely and requests exit if locked while a modal is open', () => {
    const whileModal = resolvePointerLockTransition({
      isNowLocked: true,
      gamePhase: 'playing',
      activeModal: 'journal',
      renderMode: '3d',
      isTouchMode: false,
    });
    expect(whileModal.isPointerLocked).toBe(false);
    expect(whileModal.shouldExitLock).toBe(true);

    const onEscUnlock = resolvePointerLockTransition({
      isNowLocked: false,
      gamePhase: 'playing',
      activeModal: 'none',
      renderMode: '3d',
      isTouchMode: false,
    });
    expect(onEscUnlock.isPointerLocked).toBe(false);
    expect(onEscUnlock.gamePhase).toBe('paused');
  });

  it('handles requestPointerLockSafe errors, rejected Promises, hidden tabs, and DOM truth cleanly', async () => {
    const fakeEl = {
      requestPointerLock: vi.fn(() => Promise.reject(new Error('SecurityError: ESC cooldown'))),
    };
    const fakeDoc = {
      visibilityState: 'visible',
      pointerLockElement: null,
      hasFocus: () => true,
      exitPointerLock: vi.fn(),
    };

    expect(isPointerLockedTo(fakeEl, fakeDoc)).toBe(false);
    const onError = vi.fn();
    const res = requestPointerLockSafe(fakeEl, { doc: fakeDoc, onError });
    expect(res.ok).toBe(true);

    // Wait microtask for rejected Promise catch handler
    await Promise.resolve();
    expect(onError).toHaveBeenCalledTimes(1);

    // Hidden tab must not attempt pointer lock
    const hiddenRes = requestPointerLockSafe(fakeEl, {
      doc: { ...fakeDoc, visibilityState: 'hidden' },
    });
    expect(hiddenRes.ok).toBe(false);
    expect(hiddenRes.reason).toBe('hidden');

    // Exit pointer lock only when locked
    expect(exitPointerLockSafe(fakeDoc)).toBe(false);
    fakeDoc.pointerLockElement = fakeEl;
    expect(isPointerLockedTo(fakeEl, fakeDoc)).toBe(true);
    expect(exitPointerLockSafe(fakeDoc)).toBe(true);
    expect(fakeDoc.exitPointerLock).toHaveBeenCalledTimes(1);
  });

  it('cleanly resets pointer lock state across repeated 3D <-> 2D switches and pointer lock error recovery', () => {
    for (let i = 0; i < 4; i++) {
      useGameStore.getState().setRenderMode('2d');
      expect(useGameStore.getState().isPointerLocked).toBe(false);
      useGameStore.getState().setRenderMode('3d');
      useGameStore.getState().recordPointerLockError('Cooldown');
      expect(useGameStore.getState().pointerLockError).toBe('Cooldown');
      useGameStore.getState().resumeGame();
      expect(useGameStore.getState().gamePhase).toBe('playing');
      expect(useGameStore.getState().pointerLockError).toBeNull();
    }
  });
});
