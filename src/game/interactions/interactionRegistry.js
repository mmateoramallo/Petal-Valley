/**
 * Lightweight registry of interactive Three.js Object3D roots.
 * Allows center-screen raycasting to test only interactive meshes/groups
 * rather than traversing the entire 3D scene graph every frame.
 */
const registeredObjects = new Set();

export function registerInteractable(object3D) {
  if (object3D) {
    registeredObjects.add(object3D);
  }
}

export function unregisterInteractable(object3D) {
  if (object3D) {
    registeredObjects.delete(object3D);
  }
}

export function getInteractables() {
  return Array.from(registeredObjects);
}

/**
 * Walks up the Three.js parent chain from a raycast hit to find
 * the nearest ancestor carrying `userData.interactable`.
 *
 * @param {import('three').Object3D | null} object
 * @returns {object | null}
 */
export function findInteractableData(object) {
  let current = object;
  while (current) {
    if (current.userData && current.userData.interactable) {
      return current.userData.interactable;
    }
    current = current.parent;
  }
  return null;
}
