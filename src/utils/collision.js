import { PLAYER_CONFIG, WORLD_BOUNDS, WORLD_COLLIDERS } from '../constants/gameConfig.js';

/**
 * Clamps a value between min and max.
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Resolves circle-vs-AABB collision in the XZ plane, pushing the circle out
 * along the shallowest penetration axis so the player slides smoothly along walls.
 *
 * @param {number} x
 * @param {number} z
 * @param {number} radius
 * @param {{ minX: number, maxX: number, minZ: number, maxZ: number }} box
 * @returns {{ x: number, z: number }}
 */
export function resolveCircleAABB(x, z, radius, box) {
  const closestX = clamp(x, box.minX, box.maxX);
  const closestZ = clamp(z, box.minZ, box.maxZ);

  const dx = x - closestX;
  const dz = z - closestZ;
  const distSq = dx * dx + dz * dz;

  if (distSq >= radius * radius) {
    return { x, z };
  }

  // Circle center is inside the AABB
  if (distSq === 0) {
    const leftPen = x - box.minX;
    const rightPen = box.maxX - x;
    const topPen = z - box.minZ;
    const bottomPen = box.maxZ - z;
    const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);

    if (minPen === leftPen) return { x: box.minX - radius, z };
    if (minPen === rightPen) return { x: box.maxX + radius, z };
    if (minPen === topPen) return { x, z: box.minZ - radius };
    return { x, z: box.maxZ + radius };
  }

  const dist = Math.sqrt(distSq);
  const overlap = radius - dist;
  return {
    x: x + (dx / dist) * overlap,
    z: z + (dz / dist) * overlap,
  };
}

/**
 * Computes the next valid player XZ position given a desired delta movement,
 * enforcing world room boundaries and all furniture/planter colliders.
 *
 * @param {{ x: number, z: number }} currentPos
 * @param {number} deltaX
 * @param {number} deltaZ
 * @param {number} [radius]
 * @param {Array} [colliders]
 * @param {object} [bounds]
 * @returns {{ x: number, z: number }}
 */
export function resolvePlayerMovement(
  currentPos,
  deltaX,
  deltaZ,
  radius = PLAYER_CONFIG.radius,
  colliders = WORLD_COLLIDERS,
  bounds = WORLD_BOUNDS
) {
  let nextX = currentPos.x + deltaX;
  let nextZ = currentPos.z + deltaZ;

  // Clamp to interior room walls
  nextX = clamp(nextX, bounds.minX + radius, bounds.maxX - radius);
  nextZ = clamp(nextZ, bounds.minZ + radius, bounds.maxZ - radius);

  // Two-pass resolution handles corner contacts cleanly
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const resolved = resolveCircleAABB(nextX, nextZ, radius, colliders[i]);
      nextX = resolved.x;
      nextZ = resolved.z;
    }
    nextX = clamp(nextX, bounds.minX + radius, bounds.maxX - radius);
    nextZ = clamp(nextZ, bounds.minZ + radius, bounds.maxZ - radius);
  }

  return { x: nextX, z: nextZ };
}
