/**
 * Unified input abstraction layer for Desktop (WASD + Mouse) and Mobile (Touch Joystick + Look Pad).
 * Mutated directly at 60fps without triggering React re-renders.
 */
const initialInputState = () => ({
  // Normalized movement vector: moveX (-1 left, +1 right), moveZ (-1 back, +1 forward)
  keyboard: { forward: false, backward: false, left: false, right: false, sprint: false },
  joystick: { x: 0, y: 0, active: false },
  lookDelta: { x: 0, y: 0 },
  interactListeners: new Set(),
});

export function createInputController() {
  const state = initialInputState();

  return {
    setKeyboardKey(action, pressed) {
      if (action in state.keyboard) {
        state.keyboard[action] = Boolean(pressed);
      }
    },

    setJoystick(x, y, active = true) {
      state.joystick.x = Math.max(-1, Math.min(1, x));
      state.joystick.y = Math.max(-1, Math.min(1, y));
      state.joystick.active = Boolean(active);
    },

    resetAllMovement() {
      state.keyboard = { forward: false, backward: false, left: false, right: false, sprint: false };
      state.joystick = { x: 0, y: 0, active: false };
      state.lookDelta.x = 0;
      state.lookDelta.y = 0;
    },

    addLookDelta(dx, dy) {
      state.lookDelta.x += dx;
      state.lookDelta.y += dy;
    },

    consumeLookDelta() {
      const dx = state.lookDelta.x;
      const dy = state.lookDelta.y;
      state.lookDelta.x = 0;
      state.lookDelta.y = 0;
      return { dx, dy };
    },

    /**
     * Returns unified movement vector { x, z, sprint } where:
     * x: -1 (left) to +1 (right)
     * z: -1 (backward) to +1 (forward)
     */
    getMovementVector() {
      const kbX = (state.keyboard.right ? 1 : 0) - (state.keyboard.left ? 1 : 0);
      const kbZ = (state.keyboard.forward ? 1 : 0) - (state.keyboard.backward ? 1 : 0);

      let x = kbX;
      let z = kbZ;

      if (state.joystick.active) {
        x = Math.abs(state.joystick.x) > 0.08 ? state.joystick.x : kbX;
        z = Math.abs(state.joystick.y) > 0.08 ? state.joystick.y : kbZ;
      }

      const len = Math.hypot(x, z);
      if (len > 1) {
        x /= len;
        z /= len;
      }

      return {
        x,
        z,
        sprint: state.keyboard.sprint,
      };
    },

    onInteract(callback) {
      state.interactListeners.add(callback);
      return () => state.interactListeners.delete(callback);
    },

    triggerInteract() {
      state.interactListeners.forEach((cb) => cb());
    },
  };
}

export const gameInput = createInputController();
