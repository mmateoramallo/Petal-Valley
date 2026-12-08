import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  findInteractableData,
  getInteractables,
  registerInteractable,
  unregisterInteractable,
} from './interactionRegistry.js';

describe('interactionRegistry', () => {
  it('registers and unregisters Object3D targets', () => {
    const group = new THREE.Group();
    registerInteractable(group);
    expect(getInteractables()).toContain(group);

    unregisterInteractable(group);
    expect(getInteractables()).not.toContain(group);
  });

  it('finds interactable metadata on an ancestor from a hit child mesh', () => {
    const parent = new THREE.Group();
    const child = new THREE.Mesh();
    parent.add(child);
    parent.userData.interactable = {
      id: 'test-flower',
      prompt: '[E] Examinar Rosa',
    };

    expect(findInteractableData(child)).toEqual({
      id: 'test-flower',
      prompt: '[E] Examinar Rosa',
    });
  });

  it('returns null when no ancestor has interactable metadata', () => {
    const orphan = new THREE.Mesh();
    expect(findInteractableData(orphan)).toBeNull();
  });
});
