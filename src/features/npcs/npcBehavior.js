import { resolvePlayerMovement } from '../../utils/collision.js';
import { CHARACTER_IDS } from '../characters/characterCatalog.js';
import {
  VILLAGE_GARDEN_BOUNDS,
  VILLAGE_GARDEN_COLLIDERS,
} from '../world/zoneCatalog.js';
import { getResidentAppearance } from './npcAppearance.js';

export const NPC_COLLISION_RADIUS = 0.36;
export const NPC_MIN_PEER_DIST = NPC_COLLISION_RADIUS * 2; // 0.72m minimum center-to-center
export const NPC_PLAYER_SEPARATION = 0.96;
export const NPC_PEER_SEPARATION = 1.15;

/**
 * Grafo de navegación seguro para el Jardín del Valle (`village_garden`).
 * Todos los nodos y segmentos rodean la fuente central, los bancos, el cartel,
 * los edificios y los árboles, manteniendo despejados los accesos a las puertas.
 */
export const GARDEN_NAV_NODES = {
  nw_plaza: { id: 'nw_plaza', x: -2.35, z: -2.55 },
  n_center: { id: 'n_center', x: 0.85, z: -2.45 },
  ne_plaza: { id: 'ne_plaza', x: 2.55, z: -2.55 },
  w_north: { id: 'w_north', x: -2.45, z: -1.7 },
  w_bench: { id: 'w_bench', x: -2.35, z: 0.55 },
  w_outer: { id: 'w_outer', x: -6.15, z: 0.6 },
  w_south: { id: 'w_south', x: -2.45, z: 2.35 },
  e_north: { id: 'e_north', x: 2.45, z: -1.7 },
  e_bench: { id: 'e_bench', x: 2.35, z: 0.55 },
  e_outer: { id: 'e_outer', x: 6.15, z: 0.6 },
  e_south: { id: 'e_south', x: 2.45, z: 2.35 },
  sw_fountain: { id: 'sw_fountain', x: -1.35, z: 2.35 },
  s_fountain: { id: 's_fountain', x: 0.0, z: 2.45 },
  se_fountain: { id: 'se_fountain', x: 1.45, z: 2.35 },
  sw_lawn: { id: 'sw_lawn', x: -3.4, z: 4.8 },
  s_lawn: { id: 's_lawn', x: 0.0, z: 5.1 },
  se_lawn: { id: 'se_lawn', x: 3.4, z: 4.8 },
  ne_garden: { id: 'ne_garden', x: 6.1, z: -2.4 },
  nw_garden: { id: 'nw_garden', x: -6.1, z: -2.0 },
};

export const GARDEN_NAV_EDGES = {
  nw_plaza: ['n_center', 'w_north', 'nw_garden'],
  n_center: ['nw_plaza', 'ne_plaza', 'e_north'],
  ne_plaza: ['n_center', 'e_north', 'ne_garden'],
  nw_garden: ['nw_plaza', 'w_outer'],
  ne_garden: ['ne_plaza', 'e_outer'],
  w_north: ['nw_plaza', 'w_bench'],
  w_bench: ['w_north', 'w_south'],
  w_outer: ['nw_garden', 'sw_lawn'],
  w_south: ['w_bench', 'sw_fountain', 'sw_lawn'],
  e_north: ['n_center', 'ne_plaza', 'e_bench'],
  e_bench: ['e_north', 'e_south'],
  e_outer: ['ne_garden', 'se_lawn'],
  e_south: ['e_bench', 'se_fountain', 'se_lawn'],
  sw_fountain: ['w_south', 's_fountain', 'sw_lawn'],
  s_fountain: ['sw_fountain', 'se_fountain', 's_lawn'],
  se_fountain: ['s_fountain', 'e_south', 'se_lawn'],
  sw_lawn: ['w_outer', 'w_south', 'sw_fountain', 's_lawn'],
  s_lawn: ['s_fountain', 'sw_lawn', 'se_lawn'],
  se_lawn: ['e_outer', 'e_south', 'se_fountain', 's_lawn'],
};

/**
 * Rutas de personalidad conectadas sobre el grafo seguro para los 5 habitantes.
 */
export const RESIDENT_GARDEN_ROUTES = {
  elena: {
    zoneId: 'village_garden',
    locationHint: 'paseando cerca del banco oeste del Jardín del Valle',
    stops: [
      { nodeId: 'w_bench', waitSec: 4.8, activity: 'read_letter' },
      { nodeId: 'w_south', waitSec: 3.4, activity: 'admire_flowers' },
      { nodeId: 'sw_lawn', waitSec: 4.0, activity: 'idle' },
      { nodeId: 'w_outer', waitSec: 4.4, activity: 'read_letter' },
    ],
  },
  oliver: {
    zoneId: 'village_garden',
    locationHint: 'anotando ideas cerca de la fuente y los senderos del valle',
    stops: [
      { nodeId: 'w_north', waitSec: 4.2, activity: 'write_notebook' },
      { nodeId: 'sw_fountain', waitSec: 4.6, activity: 'write_notebook' },
      { nodeId: 'nw_plaza', waitSec: 4.0, activity: 'admire_flowers' },
    ],
  },
  violeta: {
    zoneId: 'village_garden',
    locationHint: 'estudiando especies ornamentales al este del Jardín del Valle',
    stops: [
      { nodeId: 'ne_garden', waitSec: 5.0, activity: 'inspect_herbarium' },
      { nodeId: 'e_outer', waitSec: 4.6, activity: 'inspect_herbarium' },
      { nodeId: 'e_north', waitSec: 3.8, activity: 'admire_flowers' },
      { nodeId: 'ne_plaza', waitSec: 4.0, activity: 'inspect_herbarium' },
    ],
  },
  arthur: {
    zoneId: 'village_garden',
    locationHint: 'cuidando las zonas verdes al sur del Jardín del Valle',
    stops: [
      { nodeId: 's_lawn', waitSec: 4.6, activity: 'tend_garden' },
      { nodeId: 'se_lawn', waitSec: 4.8, activity: 'tend_garden' },
      { nodeId: 'sw_lawn', waitSec: 4.6, activity: 'tend_garden' },
    ],
  },
  clara: {
    zoneId: 'village_garden',
    locationHint: 'bocetando colores junto a la fuente central del Jardín del Valle',
    stops: [
      { nodeId: 'se_fountain', waitSec: 5.2, activity: 'sketch_fountain' },
      { nodeId: 'e_bench', waitSec: 4.4, activity: 'sketch_fountain' },
      { nodeId: 'e_south', waitSec: 4.2, activity: 'admire_flowers' },
    ],
  },
};

export const MAX_ACTIVE_GARDEN_NPCS = 5;

function circleIntersectsBox(x, z, radius, box) {
  const closestX = Math.max(box.minX, Math.min(x, box.maxX));
  const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
  const dx = x - closestX;
  const dz = z - closestZ;
  return dx * dx + dz * dz < radius * radius;
}

/**
 * Verifica que un punto sea válido para un NPC con su radio físico completo.
 */
export function isPointClearForNpc(
  x,
  z,
  radius = NPC_COLLISION_RADIUS,
  colliders = VILLAGE_GARDEN_COLLIDERS,
  bounds = VILLAGE_GARDEN_BOUNDS
) {
  if (
    x - radius < bounds.minX ||
    x + radius > bounds.maxX ||
    z - radius < bounds.minZ ||
    z + radius > bounds.maxZ
  ) {
    return false;
  }
  for (const box of colliders) {
    if (circleIntersectsBox(x, z, radius, box)) {
      return false;
    }
  }
  return true;
}

/**
 * Verifica mediante muestreo continuo que todo el segmento entre A y B
 * esté libre de colisionadores y dentro de los límites de la zona.
 */
export function isSegmentClearForNpc(
  a,
  b,
  radius = NPC_COLLISION_RADIUS,
  colliders = VILLAGE_GARDEN_COLLIDERS,
  bounds = VILLAGE_GARDEN_BOUNDS,
  stepMeters = 0.2
) {
  const dist = Math.hypot(b.x - a.x, b.z - a.z);
  const steps = Math.max(2, Math.ceil(dist / stepMeters));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = a.x + (b.x - a.x) * t;
    const z = a.z + (b.z - a.z) * t;
    if (!isPointClearForNpc(x, z, radius, colliders, bounds)) {
      return false;
    }
  }
  return true;
}

/**
 * Calcula la ruta más corta de nodos seguros entre `startNodeId` y `goalNodeId`
 * usando BFS sobre `GARDEN_NAV_EDGES`.
 * Devuelve `[]` si no existe ruta conectada válida (nunca devuelve un salto directo).
 */
export function findSafeNavPath(startNodeId, goalNodeId) {
  if (!startNodeId || !goalNodeId) return [];
  if (!GARDEN_NAV_NODES[startNodeId] || !GARDEN_NAV_NODES[goalNodeId]) return [];
  if (startNodeId === goalNodeId) return [goalNodeId];

  const queue = [[startNodeId]];
  const visited = new Set([startNodeId]);

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1];
    const neighbors = GARDEN_NAV_EDGES[current] || [];
    for (const next of neighbors) {
      if (visited.has(next)) continue;
      const nextPath = [...path, next];
      if (next === goalNodeId) return nextPath;
      visited.add(next);
      queue.push(nextPath);
    }
  }
  return [];
}

export function findNearestNavNodeId(x, z) {
  let bestId = 's_fountain';
  let bestDist = Infinity;
  for (const node of Object.values(GARDEN_NAV_NODES)) {
    const d = Math.hypot(node.x - x, node.z - z);
    if (d < bestDist) {
      bestDist = d;
      bestId = node.id;
    }
  }
  return bestId;
}

export function getActiveResidentsForZone(zoneId, activeOrder = null, pendingDelivery = null) {
  if (zoneId !== 'village_garden') {
    return [];
  }

  const priorityId = pendingDelivery?.characterId || activeOrder?.characterId || null;
  const orderedIds = priorityId
    ? [priorityId, ...CHARACTER_IDS.filter((id) => id !== priorityId)]
    : [...CHARACTER_IDS];

  return orderedIds.slice(0, MAX_ACTIVE_GARDEN_NPCS).map((id) => {
    const route = RESIDENT_GARDEN_ROUTES[id];
    const appearance = getResidentAppearance(id);
    return {
      id,
      route,
      appearance,
      isPriorityClient: id === priorityId,
    };
  });
}

export function getResidentLocationHint(characterId) {
  const route = RESIDENT_GARDEN_ROUTES[characterId];
  if (!route) return 'en Petal Valley';
  return route.locationHint;
}

export function createNpcRuntimeState(characterId) {
  const route = RESIDENT_GARDEN_ROUTES[characterId];
  const firstStop = route?.stops?.[0] || { nodeId: 's_fountain', waitSec: 3.5, activity: 'idle' };
  const firstNode = GARDEN_NAV_NODES[firstStop.nodeId] || GARDEN_NAV_NODES.s_fountain;

  return {
    id: characterId,
    x: firstNode.x,
    z: firstNode.z,
    yaw: 0,
    dir2d: 'down',
    stopIdx: 0,
    currentNodeId: firstNode.id,
    pathQueue: [],
    waitRemaining: firstStop.waitSec * 0.45,
    stuckTimer: 0,
    speedNow: 0,
    state: firstStop.activity === 'idle' ? 'idle' : 'activity',
    activityId: firstStop.activity || 'idle',
  };
}

/**
 * Avanza un habitante por el grafo de navegación seguro con:
 * - clamping de `dt` para evitar saltos tras cambiar de pestaña
 * - resolución continua de colisiones contra todos los colisionadores de la zona
 * - separación suave respecto al protagonista y a otros vecinos
 * - recuperación sin teletransportación si queda bloqueado
 */
export function stepNpcRuntime(
  runtime,
  dt,
  {
    paused = false,
    speed = 0.95,
    playerPos = null,
    otherNpcs = [],
    colliders = VILLAGE_GARDEN_COLLIDERS,
    bounds = VILLAGE_GARDEN_BOUNDS,
  } = {}
) {
  const safeDt = Math.min(Math.max(dt || 0, 0), 0.05);
  const route = RESIDENT_GARDEN_ROUTES[runtime.id];
  if (!route || !route.stops?.length || paused || safeDt === 0) {
    return {
      ...runtime,
      speedNow: 0,
      state: paused ? 'idle' : runtime.state,
    };
  }

  const stops = route.stops;
  const currentStop = stops[runtime.stopIdx] || stops[0];

  // 1. Waiting at destination performing personality activity
  if (runtime.waitRemaining > 0) {
    const nextWait = Math.max(0, runtime.waitRemaining - safeDt);
    if (nextWait === 0) {
      const nextStopIdx = (runtime.stopIdx + 1) % stops.length;
      const nextStop = stops[nextStopIdx];
      const startNodeId = runtime.currentNodeId || findNearestNavNodeId(runtime.x, runtime.z);
      const fullPath = findSafeNavPath(startNodeId, nextStop.nodeId);
      const pathQueue = fullPath.length > 1 ? fullPath.slice(1) : [];

      if (pathQueue.length === 0 && startNodeId !== nextStop.nodeId) {
        // Unreachable destination: stay safely and pick another stop later
        return {
          ...runtime,
          stopIdx: nextStopIdx,
          waitRemaining: 1.5,
          speedNow: 0,
          state: 'idle',
          activityId: 'idle',
        };
      }

      return {
        ...runtime,
        stopIdx: nextStopIdx,
        pathQueue: pathQueue.length > 0 ? pathQueue : [nextStop.nodeId],
        waitRemaining: 0,
        stuckTimer: 0,
        speedNow: 0,
        state: 'walk',
        activityId: 'idle',
      };
    }

    return {
      ...runtime,
      waitRemaining: nextWait,
      speedNow: 0,
      state: currentStop.activity === 'idle' ? 'idle' : 'activity',
      activityId: currentStop.activity || 'idle',
    };
  }

  // Ensure we always have a valid reachable pathQueue target
  let pathQueue = runtime.pathQueue;
  if (!Array.isArray(pathQueue) || pathQueue.length === 0) {
    const targetStop = stops[runtime.stopIdx] || stops[0];
    const nearest = findNearestNavNodeId(runtime.x, runtime.z);
    const fullPath = findSafeNavPath(nearest, targetStop.nodeId);
    if (fullPath.length === 0) {
      return {
        ...runtime,
        waitRemaining: 1.5,
        speedNow: 0,
        state: 'idle',
        activityId: 'idle',
      };
    }
    pathQueue = fullPath.length > 1 ? fullPath.slice(1) : [targetStop.nodeId];
  }

  const nextNodeId = pathQueue[0];
  const targetNode = GARDEN_NAV_NODES[nextNodeId] || GARDEN_NAV_NODES.s_fountain;
  const dx = targetNode.x - runtime.x;
  const dz = targetNode.z - runtime.z;
  const dist = Math.hypot(dx, dz);

  // Arrived at intermediate or final node — validate clearance and no NaN/snap-into-peer
  const peerAtTarget = otherNpcs.some(
    (p) =>
      p &&
      p.id !== runtime.id &&
      Math.hypot(p.x - targetNode.x, p.z - targetNode.z) < NPC_MIN_PEER_DIST + 0.12
  );
  const peerBlockingHere = otherNpcs.some(
    (p) =>
      p &&
      p.id !== runtime.id &&
      Math.hypot(p.x - runtime.x, p.z - runtime.z) < NPC_MIN_PEER_DIST + 0.08
  );

  if (dist <= 0.16 && !peerAtTarget && !peerBlockingHere) {
    const snapResolved = resolvePlayerMovement(
      { x: runtime.x, z: runtime.z },
      dx,
      dz,
      NPC_COLLISION_RADIUS,
      colliders,
      bounds
    );
    const snapDistToTarget = Math.hypot(targetNode.x - snapResolved.x, targetNode.z - snapResolved.z);
    if (snapDistToTarget <= 0.12) {
      const remainingQueue = pathQueue.slice(1);
      if (remainingQueue.length === 0) {
        return {
          ...runtime,
          x: snapResolved.x,
          z: snapResolved.z,
          currentNodeId: nextNodeId,
          pathQueue: [],
          waitRemaining: currentStop.waitSec || 3.8,
          stuckTimer: 0,
          speedNow: 0,
          state: currentStop.activity === 'idle' ? 'idle' : 'activity',
          activityId: currentStop.activity || 'idle',
        };
      }
      return {
        ...runtime,
        x: snapResolved.x,
        z: snapResolved.z,
        currentNodeId: nextNodeId,
        pathQueue: remainingQueue,
        stuckTimer: 0,
        speedNow: speed,
        state: 'walk',
      };
    }
  }
  if (dist <= 0.95 && peerAtTarget && !peerBlockingHere) {
    const remainingQueue = pathQueue.slice(1);
    if (remainingQueue.length === 0) {
      return {
        ...runtime,
        currentNodeId: nextNodeId,
        pathQueue: [],
        waitRemaining: Math.min(2.2, currentStop.waitSec || 2.2),
        stuckTimer: 0,
        speedNow: 0,
        state: currentStop.activity === 'idle' ? 'idle' : 'activity',
        activityId: currentStop.activity || 'idle',
      };
    }
  }

  // Desired travel vector (guard against dist === 0)
  let dirX = dist > 0.0001 ? dx / dist : 0;
  let dirZ = dist > 0.0001 ? dz / dist : 0;

  // Soft separation from player and peer NPCs so nobody walks through each other
  let yieldFactor = 1.0;
  if (playerPos) {
    const pdx = runtime.x - playerPos.x;
    const pdz = runtime.z - playerPos.z;
    const pDist = Math.hypot(pdx, pdz);
    if (pDist < NPC_PLAYER_SEPARATION) {
      // Check if moving closer to the player
      const approachDot = dirX * -pdx + dirZ * -pdz;
      if (approachDot > 0) {
        // Yield politely or steer tangentially around player
        if (pDist < 0.72) {
          yieldFactor = 0;
        } else {
          const inv = 1 / Math.max(0.001, pDist);
          dirX += (pdx * inv) * 0.85;
          dirZ += (pdz * inv) * 0.85;
          yieldFactor = 0.6;
        }
      }
    }
  }

  for (const peer of otherNpcs) {
    if (!peer || peer.id === runtime.id) continue;
    const odx = runtime.x - peer.x;
    const odz = runtime.z - peer.z;
    const oDist = Math.hypot(odx, odz);
    if (oDist < NPC_PEER_SEPARATION && oDist > 0.001) {
      const push = ((NPC_PEER_SEPARATION - oDist) / NPC_PEER_SEPARATION) * 2.5;
      dirX += (odx / oDist) * push;
      dirZ += (odz / oDist) * push;
      const headingIntoPeer = dirX * -odx + dirZ * -odz > 0;
      if (oDist < NPC_MIN_PEER_DIST + 0.08 && headingIntoPeer) {
        yieldFactor = 0;
      }
    }
  }

  const dirLen = Math.hypot(dirX, dirZ);
  if (dirLen > 0.001) {
    dirX /= dirLen;
    dirZ /= dirLen;
  }

  const stepDist = Math.min(Math.max(dist, 0.05), speed * yieldFactor * safeDt);
  const resolved = resolvePlayerMovement(
    { x: runtime.x, z: runtime.z },
    dirX * stepDist,
    dirZ * stepDist,
    NPC_COLLISION_RADIUS,
    colliders,
    bounds
  );

  // Enforce hard minimum peer separation (>= 0.72m) after movement resolution
  let finalX = resolved.x;
  let finalZ = resolved.z;
  for (const peer of otherNpcs) {
    if (!peer || peer.id === runtime.id) continue;
    const pdx = finalX - peer.x;
    const pdz = finalZ - peer.z;
    const pDist = Math.hypot(pdx, pdz);
    if (pDist < NPC_MIN_PEER_DIST && pDist > 0.0001) {
      const pushOut = NPC_MIN_PEER_DIST - pDist + 0.01;
      const pushed = resolvePlayerMovement(
        { x: finalX, z: finalZ },
        (pdx / pDist) * pushOut,
        (pdz / pDist) * pushOut,
        NPC_COLLISION_RADIUS,
        colliders,
        bounds
      );
      finalX = pushed.x;
      finalZ = pushed.z;
    }
  }

  const moved = Math.hypot(finalX - runtime.x, finalZ - runtime.z);
  const actualSpeed = safeDt > 0 ? moved / safeDt : 0;

  // Stuck recovery: if blocked for > 1.4s, pick an alternate safe neighbor without teleporting
  let stuckTimer = moved < speed * safeDt * 0.18 && yieldFactor > 0 ? runtime.stuckTimer + safeDt : 0;
  let updatedQueue = pathQueue;
  let updatedStopIdx = runtime.stopIdx;

  if (stuckTimer > 1.4) {
    stuckTimer = 0;
    updatedStopIdx = (runtime.stopIdx + 1) % stops.length;
    const nextStop = stops[updatedStopIdx];
    const nearest = findNearestNavNodeId(finalX, finalZ);
    const reroute = findSafeNavPath(nearest, nextStop.nodeId);
    updatedQueue = reroute.length > 1 ? reroute.slice(1) : [];
  }

  const yaw = moved > 0.001 ? Math.atan2(finalX - runtime.x, finalZ - runtime.z) : runtime.yaw;
  let dir2d = runtime.dir2d;
  if (moved > 0.001) {
    const mx = finalX - runtime.x;
    const mz = finalZ - runtime.z;
    if (Math.abs(mx) > Math.abs(mz)) {
      dir2d = mx > 0 ? 'right' : 'left';
    } else {
      dir2d = mz > 0 ? 'down' : 'up';
    }
  }

  return {
    ...runtime,
    x: finalX,
    z: finalZ,
    yaw,
    dir2d,
    stopIdx: updatedStopIdx,
    pathQueue: updatedQueue,
    stuckTimer,
    speedNow: actualSpeed,
    state: actualSpeed > 0.06 ? 'walk' : 'idle',
    activityId: 'idle',
  };
}
