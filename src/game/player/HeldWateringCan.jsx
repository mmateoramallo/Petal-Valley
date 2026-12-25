import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getWateringTool } from '../../features/tools/toolCatalog.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';

const LOCAL_OFFSET = new THREE.Vector3(0.36, -0.28, -0.52);

/**
 * First-person held watering can attached to the camera.
 * Animates smoothly when equipping/stowing and tilts forward when watering.
 */
export function HeldWateringCan() {
  const { camera } = useThree();
  const groupRef = useRef(null);
  const equipProgressRef = useRef(0);
  const tiltRef = useRef(0);
  const lastWaterTsRef = useRef(0);

  const isEquipped = useGameStore((s) => s.isWateringCanEquipped);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const activeModal = useGameStore((s) => s.activeModal);
  const lastActionEvent = useGameStore((s) => s.lastActionEvent);
  const equippedToolId = useProgressionStore((s) => s.equippedToolId);
  const tool = getWateringTool(equippedToolId);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const shouldShow =
      isEquipped && gamePhase === 'playing' && activeModal === 'none';

    const targetEquip = shouldShow ? 1 : 0;
    equipProgressRef.current = THREE.MathUtils.lerp(
      equipProgressRef.current,
      targetEquip,
      Math.min(1, dt * 12)
    );

    if (equipProgressRef.current < 0.02) {
      group.visible = false;
      return;
    }
    group.visible = true;

    if (
      lastActionEvent?.type === 'water' &&
      lastActionEvent.timestamp !== lastWaterTsRef.current
    ) {
      lastWaterTsRef.current = lastActionEvent.timestamp;
      tiltRef.current = 1;
    }

    tiltRef.current = Math.max(0, tiltRef.current - dt * 2.4);

    // Position in camera space
    const offset = LOCAL_OFFSET.clone();
    offset.y -= (1 - equipProgressRef.current) * 0.28;
    offset.applyQuaternion(camera.quaternion);
    group.position.copy(camera.position).add(offset);

    group.quaternion.copy(camera.quaternion);
    group.rotateY(-0.55);
    group.rotateZ(Math.sin(tiltRef.current * Math.PI) * 0.55);
    const s = 0.52 * equipProgressRef.current;
    group.scale.set(s, s, s);
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.26, 8]} />
        <meshStandardMaterial
          color={tool.bodyColor}
          roughness={equippedToolId === 'copper_can' ? 0.35 : 0.52}
          metalness={equippedToolId === 'copper_can' ? 0.55 : 0.25}
        />
      </mesh>
      <mesh position={[0, 0.13, 0]}>
        <cylinderGeometry args={[0.135, 0.135, 0.03, 8]} />
        <meshStandardMaterial color={tool.trimColor} roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh position={[0.18, 0.05, 0]} rotation={[0, 0, -0.65]}>
        <cylinderGeometry args={[0.025, 0.04, 0.26, 6]} />
        <meshStandardMaterial color={tool.trimColor} roughness={0.42} metalness={0.48} />
      </mesh>
      <mesh position={[0.28, 0.13, 0]} rotation={[0, 0, -0.65]}>
        <cylinderGeometry
          args={[equippedToolId === 'botanical_can' ? 0.068 : 0.05, 0.025, 0.045, 6]}
        />
        <meshStandardMaterial color={tool.accentColor} roughness={0.38} metalness={0.52} />
      </mesh>
      <mesh position={[-0.14, 0.04, 0]}>
        <boxGeometry args={[0.09, 0.18, 0.035]} />
        <meshStandardMaterial color={tool.handleColor} roughness={0.58} />
      </mesh>
      {equippedToolId === 'botanical_can' && (
        <mesh position={[0, 0.02, 0.145]}>
          <boxGeometry args={[0.06, 0.06, 0.02]} />
          <meshStandardMaterial color="#f2a4b8" roughness={0.6} />
        </mesh>
      )}
    </group>
  );
}
