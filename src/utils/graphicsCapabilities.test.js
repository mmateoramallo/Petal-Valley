import { describe, expect, it } from 'vitest';
import {
  detectGraphicsCapabilities,
  resolveGraphicsProfile,
} from './graphicsCapabilities.js';
import { createInputController } from './inputController.js';

describe('graphicsCapabilities', () => {
  it('selects low profile when WebGL2 is missing or hardware is constrained', () => {
    const caps = detectGraphicsCapabilities({
      webgl2: false,
      webgl1: true,
      cores: 2,
      memoryGb: 2,
      isCoarsePointer: true,
      maxTouchPoints: 5,
    });
    expect(caps.hasWebGL).toBe(false);
    expect(resolveGraphicsProfile('auto', caps).id).toBe('low');
  });

  it('selects medium profile for touch devices with WebGL2', () => {
    const caps = detectGraphicsCapabilities({
      webgl2: true,
      cores: 6,
      memoryGb: 6,
      isCoarsePointer: true,
      maxTouchPoints: 5,
    });
    expect(resolveGraphicsProfile('auto', caps).id).toBe('medium');
  });

  it('selects high profile for capable desktop systems', () => {
    const caps = detectGraphicsCapabilities({
      webgl2: true,
      cores: 8,
      memoryGb: 16,
      isCoarsePointer: false,
      maxTouchPoints: 0,
    });
    expect(resolveGraphicsProfile('auto', caps).id).toBe('high');
  });
});

describe('inputController', () => {
  it('unifies keyboard, joystick, look delta, and interact actions', () => {
    const input = createInputController();
    input.setKeyboardKey('forward', true);
    expect(input.getMovementVector().z).toBe(1);

    input.setKeyboardKey('forward', false);
    input.setJoystick(0.5, -0.5, true);
    const vec = input.getMovementVector();
    expect(vec.x).toBeCloseTo(0.5, 5);
    expect(vec.z).toBeCloseTo(-0.5, 5);

    input.addLookDelta(12, -4);
    expect(input.consumeLookDelta()).toEqual({ dx: 12, dy: -4 });
    expect(input.consumeLookDelta()).toEqual({ dx: 0, dy: 0 });

    let interacted = 0;
    const unsub = input.onInteract(() => {
      interacted += 1;
    });
    input.triggerInteract();
    expect(interacted).toBe(1);
    unsub();
  });
});
