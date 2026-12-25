/**
 * Centralized Pointer Lock & focus helper for desktop 3D exploration.
 * Always treats `document.pointerLockElement` as the single source of truth.
 */

export function isPointerLockedTo(element, doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || !element) return false;
  return doc.pointerLockElement === element;
}

export function hasAnyPointerLock(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc) return false;
  return Boolean(doc.pointerLockElement);
}

/**
 * Safely releases Pointer Lock if currently active.
 */
export function exitPointerLockSafe(doc = typeof document !== 'undefined' ? document : null) {
  if (!doc || !doc.pointerLockElement) return false;
  try {
    doc.exitPointerLock?.();
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely requests Pointer Lock on a target canvas element from an explicit user gesture.
 * Handles both synchronous throws and async Promise rejections (Chrome/Firefox ESC cooldown).
 */
export function requestPointerLockSafe(
  element,
  {
    doc = typeof document !== 'undefined' ? document : null,
    onError = null,
  } = {}
) {
  if (!element || !doc || typeof element.requestPointerLock !== 'function') {
    return { ok: false, reason: 'unsupported' };
  }

  if (doc.visibilityState === 'hidden') {
    return { ok: false, reason: 'hidden' };
  }

  if (typeof doc.hasFocus === 'function' && !doc.hasFocus()) {
    return { ok: false, reason: 'unfocused' };
  }

  if (doc.pointerLockElement === element) {
    return { ok: true, alreadyLocked: true };
  }

  try {
    const result = element.requestPointerLock();
    if (result && typeof result.then === 'function') {
      result.catch((err) => {
        onError?.(err);
      });
    }
    return { ok: true };
  } catch (err) {
    onError?.(err);
    return { ok: false, reason: 'error', error: err };
  }
}

/**
 * Pure policy: determines whether losing tab/window focus should pause exploration.
 * - Only pauses during active desktop 3D exploration with no open modals.
 * - Never overlays PauseMenu over an open modal (Bouquet, Orders, Journal, Inventory).
 */
export function shouldPauseOnFocusLoss({ gamePhase, activeModal, renderMode, isTouchMode }) {
  return (
    gamePhase === 'playing' &&
    activeModal === 'none' &&
    renderMode === '3d' &&
    !isTouchMode
  );
}

/**
 * Pure state transition for `pointerlockchange` events.
 */
export function resolvePointerLockTransition({
  isNowLocked,
  gamePhase,
  activeModal,
  renderMode,
  isTouchMode,
}) {
  // Never keep pointer lock active in 2D, touch mode, start screen, or when any modal is open
  if (isTouchMode || renderMode !== '3d' || gamePhase === 'start' || activeModal !== 'none') {
    return {
      isPointerLocked: false,
      gamePhase,
      shouldExitLock: Boolean(isNowLocked),
    };
  }

  if (isNowLocked) {
    return {
      isPointerLocked: true,
      gamePhase: 'playing',
      shouldExitLock: false,
    };
  }

  // Pointer lock was released while actively exploring 3D -> pause cleanly
  return {
    isPointerLocked: false,
    gamePhase: gamePhase === 'playing' ? 'paused' : gamePhase,
    shouldExitLock: false,
  };
}
