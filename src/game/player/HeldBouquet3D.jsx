import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  FLOWER_SPECIES,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from '../../constants/gameConfig.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';

const LOCAL_OFFSET = new THREE.Vector3(-0.34, -0.27, -0.52);

const BLOOM_SLOTS = [
  [0, 0.17, 0.02],
  [-0.075, 0.145, 0.03],
  [0.075, 0.145, 0.02],
  [-0.04, 0.19, -0.035],
  [0.045, 0.185, -0.03],
];

/**
 * First-person stylized wrapped bouquet held by the florist while carrying
 * a prepared order for physical delivery. Automatically hides when the watering
 * can is equipped in the greenhouse so the player can water without cancelling delivery.
 */
export function HeldBouquet3D() {
  const { camera } = useThree();
  const groupRef = useRef(null);
  const showProgressRef = useRef(0);

  const pendingDelivery = useProgressionStore((s) => s.pendingDelivery);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const activeModal = useGameStore((s) => s.activeModal);
  const currentZone = useGameStore((s) => s.currentZone);
  const isWateringCanEquipped = useGameStore((s) => s.isWateringCanEquipped);

  const visual = useMemo(() => {
    if (!pendingDelivery) return null;
    const wrapOpt =
      WRAPPING_OPTIONS.find((w) => w.id === pendingDelivery.wrapping) || WRAPPING_OPTIONS[0];
    const ribbonOpt =
      RIBBON_OPTIONS.find((r) => r.id === pendingDelivery.ribbon) || RIBBON_OPTIONS[0];

    const bloomColors = [];
    const items = Array.isArray(pendingDelivery.items) ? pendingDelivery.items : [];
    for (let i = 0; i < BLOOM_SLOTS.length; i++) {
      const item = items[i % Math.max(1, items.length)];
      const sp = item ? FLOWER_SPECIES[item.type] : FLOWER_SPECIES.rose;
      bloomColors.push(sp?.color || '#d8556a');
    }

    return {
      wrapColor: wrapOpt.color,
      wrapBorder: wrapOpt.border,
      ribbonColor: ribbonOpt.color,
      bloomColors,
    };
  }, [pendingDelivery]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const wateringCanBlocking = currentZone === 'greenhouse' && isWateringCanEquipped;
    const shouldShow =
      Boolean(pendingDelivery) &&
      !wateringCanBlocking &&
      gamePhase === 'playing' &&
      activeModal === 'none';

    showProgressRef.current = THREE.MathUtils.lerp(
      showProgressRef.current,
      shouldShow ? 1 : 0,
      Math.min(1, dt * 10)
    );

    if (showProgressRef.current < 0.02 || !visual) {
      group.visible = false;
      return;
    }

    group.visible = true;
    const bob = Math.sin(state.clock.elapsedTime * 2.4) * 0.008;
    const offset = LOCAL_OFFSET.clone();
    offset.y += bob - (1 - showProgressRef.current) * 0.25;
    offset.applyQuaternion(camera.quaternion);
    group.position.copy(camera.position).add(offset);

    group.quaternion.copy(camera.quaternion);
    group.rotateY(0.32);
    group.rotateX(0.14);
    const s = 0.78 * showProgressRef.current;
    group.scale.set(s, s, s);
  });

  if (!visual) return null;

  return (
    <group ref={groupRef} visible={false}>
      {/* Kraft / artisanal wrapping cone */}
      <mesh position={[0, -0.02, 0]}>
        <coneGeometry args={[0.135, 0.28, 7]} />
        <meshStandardMaterial color={visual.wrapColor} roughness={0.85} />
      </mesh>
      {/* Inner collar trim */}
      <mesh position={[0, 0.11, 0]}>
        <cylinderGeometry args={[0.138, 0.115, 0.045, 7]} />
        <meshStandardMaterial color={visual.wrapBorder} roughness={0.86} />
      </mesh>
      {/* Ribbon tie */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.072, 0.068, 0.036, 7]} />
        <meshStandardMaterial color={visual.ribbonColor} roughness={0.55} />
      </mesh>
      {/* Greenery base */}
      <mesh position={[0, 0.125, 0]}>
        <dodecahedronGeometry args={[0.105, 0]} />
        <meshStandardMaterial color="#588c47" roughness={0.84} />
      </mesh>
      {/* Stylized blooms matching the prepared composition */}
      {BLOOM_SLOTS.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <dodecahedronGeometry args={[0.046, 0]} />
          <meshStandardMaterial color={visual.bloomColors[idx]} roughness={0.68} />
        </mesh>
      ))}
    </group>
  );
}
