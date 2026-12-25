import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { getCharacterById } from '../../features/characters/characterCatalog.js';
import {
  createNpcRuntimeState,
  GARDEN_NAV_EDGES,
  GARDEN_NAV_NODES,
  getActiveResidentsForZone,
  NPC_COLLISION_RADIUS,
  stepNpcRuntime,
} from '../../features/npcs/npcBehavior.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { StylizedNpc3D } from './StylizedNpc3D.jsx';

function WanderingResident3D({ resident, allRuntimesRef }) {
  const { camera } = useThree();
  const openNpcDialogue = useGameStore((s) => s.openNpcDialogue);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const activeModal = useGameStore((s) => s.activeModal);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const showDiagnostics = useGameStore((s) => s.showDiagnostics);
  const pendingDelivery = useProgressionStore((s) => s.pendingDelivery);

  const groupRef = useRef(null);
  const runtimeRef = useRef(createNpcRuntimeState(resident.id));
  const speedRef = useRef(0);
  const facingYRef = useRef(0);
  const isMovingRef = useRef(false);
  const activityIdRef = useRef(runtimeRef.current.activityId);

  // Register initial runtime and clean up on unmount so no ghost colliders remain
  useEffect(() => {
    allRuntimesRef.current[resident.id] = runtimeRef.current;
    return () => {
      delete allRuntimesRef.current[resident.id];
    };
  }, [allRuntimesRef, resident.id]);

  const char = getCharacterById(resident.id);
  const isTalking = activeNpcId === resident.id && activeModal === 'npc-dialogue';
  const hasDeliveryForMe = pendingDelivery?.characterId === resident.id;

  useFrame((_, delta) => {
    const dt = Math.min(Math.max(delta, 0), 0.05);
    const paused = isTalking || gamePhase !== 'playing' || activeModal !== 'none';
    const otherNpcs = Object.values(allRuntimesRef.current).filter(
      (r) => r && r.id !== resident.id
    );

    const next = stepNpcRuntime(runtimeRef.current, dt, {
      paused,
      speed: resident.appearance.walkSpeed || 0.95,
      playerPos: { x: camera.position.x, z: camera.position.z },
      otherNpcs,
    });

    runtimeRef.current = next;
    allRuntimesRef.current[resident.id] = next;

    speedRef.current = next.speedNow || 0;
    facingYRef.current = next.yaw || 0;
    isMovingRef.current = next.state === 'walk' && (next.speedNow || 0) > 0.05;
    activityIdRef.current = next.activityId || 'idle';

    if (groupRef.current) {
      groupRef.current.position.set(next.x, 0, next.z);
    }
  });

  if (!char || !resident.appearance) return null;

  return (
    <group
      ref={groupRef}
      position={[runtimeRef.current.x, 0, runtimeRef.current.z]}
    >
      <StylizedNpc3D
        id={`npc-${resident.id}`}
        prompt={
          hasDeliveryForMe
            ? `[E] Entregar ramo a ${char.name}`
            : `[E] Hablar con ${char.name}`
        }
        subtitle={
          hasDeliveryForMe
            ? '💐 Tienes su ramo preparado'
            : `${char.epithet} · ${resident.appearance.activityLabel}`
        }
        position={[0, 0, 0]}
        facingY={runtimeRef.current.yaw}
        speedRef={speedRef}
        facingYRef={facingYRef}
        isMovingRef={isMovingRef}
        activityIdRef={activityIdRef}
        heightScale={resident.appearance.heightScale}
        onInteract={() => openNpcDialogue(resident.id)}
        isTalking={isTalking}
        mode="resident"
        palette={resident.appearance.palette}
        accessories={resident.appearance.accessories}
      />

      {showDiagnostics && (
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[NPC_COLLISION_RADIUS - 0.04, NPC_COLLISION_RADIUS, 20]} />
          <meshBasicMaterial color="#4de398" />
        </mesh>
      )}
    </group>
  );
}

function NpcNavigationDebug3D() {
  const showDiagnostics = useGameStore((s) => s.showDiagnostics);
  if (!showDiagnostics) return null;

  const edges = [];
  const seen = new Set();
  for (const [fromId, neighbors] of Object.entries(GARDEN_NAV_EDGES)) {
    const a = GARDEN_NAV_NODES[fromId];
    if (!a) continue;
    for (const toId of neighbors) {
      const key = [fromId, toId].sort().join(':');
      if (seen.has(key)) continue;
      seen.add(key);
      const b = GARDEN_NAV_NODES[toId];
      if (!b) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      edges.push({
        key,
        cx: (a.x + b.x) / 2,
        cz: (a.z + b.z) / 2,
        len,
        yaw: Math.atan2(dx, dz),
      });
    }
  }

  return (
    <group>
      {Object.values(GARDEN_NAV_NODES).map((node) => (
        <mesh key={node.id} position={[node.x, 0.05, node.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.14, 10]} />
          <meshBasicMaterial color="#ffe066" />
        </mesh>
      ))}
      {edges.map((e) => (
        <mesh key={e.key} position={[e.cx, 0.035, e.cz]} rotation={[0, e.yaw, 0]}>
          <boxGeometry args={[0.04, 0.01, e.len]} />
          <meshBasicMaterial color="#7ae582" />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Monta los habitantes físicos activos para la zona 3D actual.
 */
export function ValleyResidents3D({ zoneId = 'village_garden' }) {
  const activeOrder = useProgressionStore((s) => s.activeOrder);
  const pendingDelivery = useProgressionStore((s) => s.pendingDelivery);
  const allRuntimesRef = useRef({});

  const residents = getActiveResidentsForZone(zoneId, activeOrder, pendingDelivery);
  if (residents.length === 0) return null;

  return (
    <group>
      {residents.map((res) => (
        <WanderingResident3D
          key={res.id}
          resident={res}
          allRuntimesRef={allRuntimesRef}
        />
      ))}
      <NpcNavigationDebug3D />
    </group>
  );
}
