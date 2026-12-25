import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { NPC_COLLISION_RADIUS } from '../../features/npcs/npcBehavior.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { Interactable } from '../interactions/Interactable.jsx';

const _worldPos = new THREE.Vector3();

function hashId(str = '') {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h % 997) / 997;
}

function lerpAngle(current, target, alpha) {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + diff * alpha;
}

/**
 * Compact cozy stylized volumetric NPC 3D rig (unified with AmeliaPilot3D proportions).
 *
 * ANCHORING CONTRACT:
 * - Local origin `(0, 0, 0)` is ALWAYS the exact bottom of the character's shoes on the floor.
 * - Total base height is ~1.44m (scaled per character via `heightScale`), with expressive
 *   large head, compact rounded limbs, elbow & knee pivots, and blinking eyes.
 */
export function StylizedNpc3D({
  id,
  prompt,
  subtitle,
  position = [0, 0, 0],
  facingY = 0,
  heightScale = 1,
  onInteract,
  isTalking = false,
  isMoving = false,
  speedRef = null,
  facingYRef = null,
  isMovingRef = null,
  activityIdRef = null,
  activityType = null,
  receivingBouquet = false,
  mode = 'resident',
  palette,
  accessories = {},
  interactive = true,
  forcedAnimation = null,
  loopAnimation = true,
  manualPhase = 0,
  showDebugGizmos = false,
  onDebugUpdate = null,
}) {
  const { camera } = useThree();
  const rootRef = useRef(null);
  const upperBodyRef = useRef(null);
  const headRef = useRef(null);
  const leftEyeRef = useRef(null);
  const rightEyeRef = useRef(null);

  const leftArmRef = useRef(null);
  const leftElbowRef = useRef(null);
  const rightArmRef = useRef(null);
  const rightElbowRef = useRef(null);

  const leftLegRef = useRef(null);
  const leftKneeRef = useRef(null);
  const rightLegRef = useRef(null);
  const rightKneeRef = useRef(null);

  const greetUntilRef = useRef(0);
  const celebrateUntilRef = useRef(0);
  const wasNearRef = useRef(false);
  const walkPhaseRef = useRef(0);
  const strideBlendRef = useRef(0);
  const lastDebugEmitRef = useRef(0);

  const blinkPhaseOffset = useMemo(() => hashId(id) * 4.5, [id]);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(Math.max(delta, 0), 0.05);
    const t = clock.getElapsedTime();
    if (!rootRef.current) return;

    rootRef.current.getWorldPosition(_worldPos);
    const dx = camera.position.x - _worldPos.x;
    const dz = camera.position.z - _worldPos.z;
    const dist = Math.hypot(dx, dz);

    const isNear = dist < 3.45;
    if (isNear && !wasNearRef.current && !isTalking) {
      greetUntilRef.current = t + 1.9;
    }
    wasNearRef.current = isNear;

    const liveMoving = isMovingRef ? isMovingRef.current : isMoving;
    const liveSpeed = speedRef ? speedRef.current : liveMoving ? 0.95 : 0;
    const liveActivity = activityIdRef ? activityIdRef.current : activityType;
    const liveFacingY = facingYRef ? facingYRef.current : facingY;

    let nextState = 'idle';
    if (forcedAnimation) {
      nextState =
        forcedAnimation === 'working'
          ? 'sort_seeds'
          : forcedAnimation === 'activity'
          ? activityType || 'read_letter'
          : forcedAnimation;
    } else if (receivingBouquet) {
      nextState = 'receivingBouquet';
    } else if (t < celebrateUntilRef.current) {
      nextState = 'celebrate';
    } else if (isTalking) {
      nextState = 'talking';
    } else if (t < greetUntilRef.current && dist < 4.2 && !liveMoving) {
      nextState = 'greeting';
    } else if (liveMoving && liveSpeed > 0.05) {
      nextState = 'walk';
    } else if (liveActivity && liveActivity !== 'idle') {
      nextState = liveActivity;
    }

    if (onDebugUpdate && t - lastDebugEmitRef.current > 0.08) {
      lastDebugEmitRef.current = t;
      onDebugUpdate({
        state: nextState,
        phase: forcedAnimation && !loopAnimation ? manualPhase : walkPhaseRef.current,
      });
    }

    let targetYaw = liveFacingY;
    if (!forcedAnimation) {
      if (isTalking || nextState === 'greeting' || (dist < 3.6 && !liveMoving)) {
        targetYaw = Math.atan2(dx, dz);
      }
    }

    rootRef.current.rotation.y = lerpAngle(
      rootRef.current.rotation.y,
      targetYaw,
      reduceAnimations && !forcedAnimation ? 1 : Math.min(1, dt * 6.0)
    );

    const minimalMode = reduceAnimations && !forcedAnimation;

    if (!minimalMode) {
      const blinkCycle = (t + blinkPhaseOffset) % 3.8;
      const blinkScaleY = blinkCycle > 3.66 && blinkCycle < 3.78 ? 0.12 : 1.0;
      if (leftEyeRef.current) leftEyeRef.current.scale.y = blinkScaleY;
      if (rightEyeRef.current) rightEyeRef.current.scale.y = blinkScaleY;
    }

    // Stride phase synced to actual movement speed (functional even when reduceAnimations is true!)
    const isWalking = nextState === 'walk';
    strideBlendRef.current = THREE.MathUtils.lerp(
      strideBlendRef.current,
      isWalking ? 1 : 0,
      Math.min(1, dt * 10)
    );
    if (forcedAnimation && !loopAnimation) {
      walkPhaseRef.current = manualPhase;
    } else if (isWalking) {
      walkPhaseRef.current += dt * Math.max(0.6, liveSpeed) * 6.8;
    } else if (forcedAnimation) {
      walkPhaseRef.current += dt * 3.2;
    }

    const phase = walkPhaseRef.current;
    const blend = strideBlendRef.current;
    const hipSwing = Math.sin(phase) * (minimalMode ? 0.38 : 0.56) * blend;
    const leftKneeBend = minimalMode ? 0 : Math.max(0, -Math.cos(phase)) * 0.65 * blend;
    const rightKneeBend = minimalMode ? 0 : Math.max(0, Math.cos(phase)) * 0.65 * blend;

    if (leftLegRef.current) leftLegRef.current.rotation.x = hipSwing;
    if (leftKneeRef.current) leftKneeRef.current.rotation.x = leftKneeBend;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -hipSwing;
    if (rightKneeRef.current) rightKneeRef.current.rotation.x = rightKneeBend;

    if (minimalMode) {
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, -hipSwing * 0.75, dt * 10);
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, hipSwing * 0.75, dt * 10);
      }
      return;
    }

    // 1. Upper body breathing + subtle walk bob/sway
    if (upperBodyRef.current) {
      const breatheScale = 1 + Math.sin(t * 2.3 + blinkPhaseOffset) * 0.014;
      upperBodyRef.current.scale.set(1, breatheScale, 1);

      const walkBob = Math.abs(Math.sin(phase)) * 0.024 * blend;
      const celebrateBob = nextState === 'celebrate' ? Math.abs(Math.sin(phase * 1.4)) * 0.03 : 0;
      upperBodyRef.current.position.y = 0.64 + walkBob + celebrateBob;

      let leanX = 0;
      const swayZ = Math.cos(phase) * 0.032 * blend;
      if (
        nextState === 'inspect_herbarium' ||
        nextState === 'tend_garden' ||
        nextState === 'sort_seeds'
      ) {
        leanX = 0.14;
      } else if (
        nextState === 'read_letter' ||
        nextState === 'write_notebook' ||
        nextState === 'sketch_fountain'
      ) {
        leanX = 0.08;
      } else if (isWalking) {
        leanX = 0.05;
      }

      upperBodyRef.current.rotation.x = THREE.MathUtils.lerp(
        upperBodyRef.current.rotation.x,
        leanX,
        dt * 6
      );
      upperBodyRef.current.rotation.z = THREE.MathUtils.lerp(
        upperBodyRef.current.rotation.z,
        swayZ,
        dt * 7
      );
    }

    // 2. Expressive Head Motion
    if (headRef.current) {
      let hx = Math.sin(t * 1.4 + blinkPhaseOffset) * 0.025;
      let hy = 0;
      let hz = Math.sin(t * 0.9 + blinkPhaseOffset) * 0.03;

      if (nextState === 'talking' || nextState === 'receivingBouquet') {
        hx = Math.sin(phase * 1.4) * 0.07;
        hz = accessories.tie ? 0.09 + Math.cos(phase * 0.8) * 0.04 : Math.cos(phase * 0.8) * 0.05;
      } else if (nextState === 'celebrate') {
        hx = -0.06 + Math.sin(phase * 1.6) * 0.07;
        hz = Math.sin(phase * 1.1) * 0.07;
      } else if (nextState === 'read_letter' || nextState === 'write_notebook') {
        hx = 0.22;
        hy = Math.sin(t * 1.4) * 0.1;
      } else if (nextState === 'sketch_fountain') {
        hx = -0.04 + Math.sin(t * 1.5) * 0.12;
        hy = Math.sin(t * 0.9) * 0.22;
      } else if (nextState === 'inspect_herbarium' || nextState === 'admire_flowers') {
        hx = 0.18;
        hy = Math.sin(t * 1.2) * 0.25;
      } else if (nextState === 'greeting') {
        hx = -0.05;
        hz = 0.07;
      }

      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, hx, dt * 7);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, hy, dt * 6);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, hz, dt * 6);
    }

    // 3. Compact Articulated Arms & Elbows
    let rx = Math.sin(t * 1.4 + blinkPhaseOffset) * 0.04;
    let rz = -0.18;
    let rElbow = -0.2;

    let lx = -Math.sin(t * 1.4 + blinkPhaseOffset) * 0.04;
    let lz = 0.18;
    let lElbow = -0.2;

    if (nextState === 'receivingBouquet') {
      rx = -0.7;
      rz = 0.2;
      rElbow = -0.62;
      lx = -0.7;
      lz = -0.2;
      lElbow = -0.62;
    } else if (nextState === 'celebrate') {
      rx = -0.62;
      rz = -2.25 + Math.sin(phase * 2.2) * 0.3;
      rElbow = -0.35;
      lx = -0.52;
      lz = 1.9 + Math.cos(phase * 2.2) * 0.24;
      lElbow = -0.35;
    } else if (nextState === 'greeting') {
      rx = -0.52;
      rz = -2.25 + Math.sin(t * 7.2) * 0.34;
      rElbow = -0.38 + Math.sin(t * 7.2) * 0.16;
      lx = 0.05;
      lz = 0.18;
      lElbow = -0.22;
    } else if (nextState === 'talking') {
      rx = -0.62 + Math.sin(t * 5.0) * 0.22;
      rz = -0.24 + Math.cos(t * 3.1) * 0.1;
      rElbow = -0.58 + Math.sin(t * 4.5) * 0.2;
      lx = -0.46 + Math.cos(t * 4.2) * 0.18;
      lz = 0.22;
      lElbow = -0.48;
    } else if (nextState === 'walk') {
      rx = -hipSwing * 0.85;
      rz = -0.18;
      rElbow = -0.24 - Math.max(0, hipSwing) * 0.38;
      lx = hipSwing * 0.85;
      lz = 0.18;
      lElbow = -0.24 - Math.max(0, -hipSwing) * 0.38;
    } else if (
      nextState === 'read_letter' ||
      nextState === 'write_notebook' ||
      nextState === 'sketch_fountain'
    ) {
      lx = -0.6;
      lz = 0.18;
      lElbow = -0.72;
      rx = -0.58 + Math.sin(t * 4.8) * 0.1;
      rz = 0.2 + Math.cos(t * 3.6) * 0.08;
      rElbow = -0.78 + Math.sin(t * 5.2) * 0.14;
    } else if (
      nextState === 'inspect_herbarium' ||
      nextState === 'tend_garden' ||
      nextState === 'sort_seeds'
    ) {
      rx = -0.68 + Math.sin(t * 2.8) * 0.18;
      rz = -0.18 + Math.sin(t * 1.9) * 0.12;
      rElbow = -0.55;
      lx = -0.56 + Math.cos(t * 2.5) * 0.14;
      lz = 0.18;
      lElbow = -0.52;
    }

    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rx, dt * 9);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rz, dt * 9);
    }
    if (rightElbowRef.current) {
      rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, rElbow, dt * 9);
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lx, dt * 9);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lz, dt * 9);
    }
    if (leftElbowRef.current) {
      leftElbowRef.current.rotation.x = THREE.MathUtils.lerp(leftElbowRef.current.rotation.x, lElbow, dt * 9);
    }
  });

  const activeProp = forcedAnimation === 'activity'
    ? activityType || 'read_letter'
    : activityIdRef
    ? activityIdRef.current
    : activityType;

  const bodyTree = (
    <group ref={rootRef} rotation={[0, facingY, 0]}>
      {/* === COMPACT STURDY LEGS WITH KNEE PIVOTS (Grounded at y = 0.00, Hip at y = 0.42) === */}
      <group ref={leftLegRef} position={[-0.095, 0.42, 0]}>
        <mesh position={[0, -0.09, 0]} castShadow>
          <cylinderGeometry args={[0.066, 0.06, 0.18, 10]} />
          <meshStandardMaterial color={palette.legs} roughness={0.85} />
        </mesh>
        <group ref={leftKneeRef} position={[0, -0.18, 0]}>
          <mesh position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.054, 0.15, 10]} />
            <meshStandardMaterial color={palette.legs} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.19, 0.035]} castShadow receiveShadow>
            <boxGeometry args={[0.145, 0.1, 0.22]} />
            <meshStandardMaterial color={palette.shoes} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.185, 0.11]} castShadow>
            <sphereGeometry args={[0.068, 8, 8]} />
            <meshStandardMaterial color={palette.shoes} roughness={0.86} />
          </mesh>
        </group>
      </group>

      <group ref={rightLegRef} position={[0.095, 0.42, 0]}>
        <mesh position={[0, -0.09, 0]} castShadow>
          <cylinderGeometry args={[0.066, 0.06, 0.18, 10]} />
          <meshStandardMaterial color={palette.legs} roughness={0.85} />
        </mesh>
        <group ref={rightKneeRef} position={[0, -0.18, 0]}>
          <mesh position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.058, 0.054, 0.15, 10]} />
            <meshStandardMaterial color={palette.legs} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.19, 0.035]} castShadow receiveShadow>
            <boxGeometry args={[0.145, 0.1, 0.22]} />
            <meshStandardMaterial color={palette.shoes} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.185, 0.11]} castShadow>
            <sphereGeometry args={[0.068, 8, 8]} />
            <meshStandardMaterial color={palette.shoes} roughness={0.86} />
          </mesh>
        </group>
      </group>

      {/* === SKIRT / TROUSER HIPS (y = 0.34 .. 0.66) === */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <cylinderGeometry
          args={[accessories.trousers ? 0.2 : 0.2, accessories.trousers ? 0.21 : 0.28, 0.32, 12]}
        />
        <meshStandardMaterial color={palette.skirt} roughness={0.86} />
      </mesh>

      {/* === UPPER BODY PIVOT AT WAIST (y = 0.64) === */}
      <group ref={upperBodyRef} position={[0, 0.64, 0]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.41, 0.36, 0.27]} />
          <meshStandardMaterial color={palette.shirt} roughness={0.84} />
        </mesh>
        <mesh position={[-0.22, 0.31, 0]} castShadow>
          <sphereGeometry args={[0.098, 10, 10]} />
          <meshStandardMaterial color={palette.shirt} roughness={0.84} />
        </mesh>
        <mesh position={[0.22, 0.31, 0]} castShadow>
          <sphereGeometry args={[0.098, 10, 10]} />
          <meshStandardMaterial color={palette.shirt} roughness={0.84} />
        </mesh>

        {/* Artisan Apron / Overalls (if present) */}
        {palette.apron && (
          <group>
            <mesh position={[0, 0.11, 0.142]} castShadow>
              <boxGeometry args={[0.33, 0.42, 0.03]} />
              <meshStandardMaterial color={palette.apron} roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.0, 0]}>
              <boxGeometry args={[0.44, 0.055, 0.3]} />
              <meshStandardMaterial color={palette.apronTrim || palette.apron} roughness={0.84} />
            </mesh>
            <mesh position={[-0.11, 0.33, 0.14]}>
              <boxGeometry args={[0.055, 0.11, 0.025]} />
              <meshStandardMaterial color={palette.apronTrim || palette.apron} roughness={0.84} />
            </mesh>
            <mesh position={[0.11, 0.33, 0.14]}>
              <boxGeometry args={[0.055, 0.11, 0.025]} />
              <meshStandardMaterial color={palette.apronTrim || palette.apron} roughness={0.84} />
            </mesh>
            <mesh position={[0, 0.06, 0.162]}>
              <boxGeometry args={[0.21, 0.11, 0.022]} />
              <meshStandardMaterial color={palette.apronTrim || palette.apron} roughness={0.85} />
            </mesh>
            {accessories.rosePin && (
              <mesh position={[0.09, 0.27, 0.165]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color="#c96f7b" roughness={0.65} />
              </mesh>
            )}
            {accessories.paintApron && (
              <group position={[0, 0.1, 0.162]}>
                <mesh position={[-0.07, 0.04, 0]}>
                  <boxGeometry args={[0.045, 0.032, 0.01]} />
                  <meshStandardMaterial color="#5d9ec4" roughness={0.7} />
                </mesh>
                <mesh position={[0.06, -0.02, 0]}>
                  <boxGeometry args={[0.05, 0.032, 0.01]} />
                  <meshStandardMaterial color="#d95b6b" roughness={0.7} />
                </mesh>
                <mesh position={[-0.01, -0.05, 0]}>
                  <boxGeometry args={[0.045, 0.032, 0.01]} />
                  <meshStandardMaterial color="#79a863" roughness={0.7} />
                </mesh>
              </group>
            )}
          </group>
        )}

        {/* Oliver's cream shirt V & terracotta tie */}
        {accessories.tie && (
          <group position={[0, 0.23, 0.14]}>
            <mesh>
              <boxGeometry args={[0.17, 0.24, 0.016]} />
              <meshStandardMaterial color="#f6efe2" roughness={0.85} />
            </mesh>
            <mesh position={[0, -0.02, 0.012]}>
              <boxGeometry args={[0.06, 0.21, 0.012]} />
              <meshStandardMaterial color="#c46b50" roughness={0.8} />
            </mesh>
          </group>
        )}

        {/* Violeta's cream cravat & silver-violet brooch */}
        {accessories.cravat && (
          <group position={[0, 0.24, 0.142]}>
            <mesh>
              <boxGeometry args={[0.15, 0.21, 0.02]} />
              <meshStandardMaterial color="#f7f1e6" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.03, 0.015]}>
              <sphereGeometry args={[0.034, 8, 8]} />
              <meshStandardMaterial color="#a382bd" roughness={0.4} metalness={0.3} />
            </mesh>
          </group>
        )}

        {/* Temporary received bouquet in hands */}
        {(receivingBouquet || forcedAnimation === 'receivingBouquet') && (
          <group position={[0, 0.22, 0.33]} rotation={[0.35, 0, 0]}>
            <mesh>
              <coneGeometry args={[0.12, 0.26, 8]} />
              <meshStandardMaterial color="#f2b8c6" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.15, 0]}>
              <dodecahedronGeometry args={[0.12, 0]} />
              <meshStandardMaterial color="#e85d6b" roughness={0.7} flatShading />
            </mesh>
            <mesh position={[0.06, 0.17, 0.04]}>
              <dodecahedronGeometry args={[0.08, 0]} />
              <meshStandardMaterial color="#ffe082" roughness={0.7} flatShading />
            </mesh>
          </group>
        )}

        {/* === LEFT COMPACT ARM + ELBOW + MITTEN HAND === */}
        <group ref={leftArmRef} position={[-0.255, 0.31, 0]}>
          <mesh position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.066, 0.06, 0.15, 10]} />
            <meshStandardMaterial color={palette.shirt} roughness={0.84} />
          </mesh>
          <group ref={leftElbowRef} position={[0, -0.15, 0]}>
            <mesh position={[0, -0.065, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.052, 0.13, 10]} />
              <meshStandardMaterial color={palette.skin} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.145, 0]} castShadow>
              <sphereGeometry args={[0.062, 10, 10]} />
              <meshStandardMaterial color={palette.skin} roughness={0.8} />
            </mesh>
            <mesh position={[0.04, -0.135, 0.035]}>
              <sphereGeometry args={[0.024, 6, 6]} />
              <meshStandardMaterial color={palette.skinShade} roughness={0.8} />
            </mesh>
            {!isMoving && !isTalking && activeProp === 'read_letter' && (
              <mesh position={[0.06, -0.15, 0.08]} rotation={[0.35, 0.2, 0]}>
                <boxGeometry args={[0.14, 0.016, 0.11]} />
                <meshStandardMaterial color="#fbf2dc" roughness={0.82} />
              </mesh>
            )}
            {!isMoving && !isTalking && (activeProp === 'write_notebook' || activeProp === 'inspect_herbarium' || activeProp === 'sketch_fountain') && (
              <mesh position={[0.07, -0.15, 0.08]} rotation={[0.35, 0.15, 0]}>
                <boxGeometry args={[0.15, 0.025, 0.18]} />
                <meshStandardMaterial
                  color={
                    activeProp === 'inspect_herbarium'
                      ? '#4c6b44'
                      : activeProp === 'sketch_fountain'
                      ? '#f5ebd8'
                      : '#7d5233'
                  }
                  roughness={0.85}
                />
              </mesh>
            )}
          </group>
        </group>

        {/* === RIGHT COMPACT ARM + ELBOW + MITTEN HAND === */}
        <group ref={rightArmRef} position={[0.255, 0.31, 0]}>
          <mesh position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.066, 0.06, 0.15, 10]} />
            <meshStandardMaterial color={palette.shirt} roughness={0.84} />
          </mesh>
          <group ref={rightElbowRef} position={[0, -0.15, 0]}>
            <mesh position={[0, -0.065, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.052, 0.13, 10]} />
              <meshStandardMaterial color={palette.skin} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.145, 0]} castShadow>
              <sphereGeometry args={[0.062, 10, 10]} />
              <meshStandardMaterial color={palette.skin} roughness={0.8} />
            </mesh>
            <mesh position={[-0.04, -0.135, 0.035]}>
              <sphereGeometry args={[0.024, 6, 6]} />
              <meshStandardMaterial color={palette.skinShade} roughness={0.8} />
            </mesh>
            {!isMoving && !isTalking && activeProp === 'tend_garden' && (
              <group position={[0, -0.18, 0.1]}>
                <mesh>
                  <cylinderGeometry args={[0.06, 0.07, 0.12, 8]} />
                  <meshStandardMaterial color="#c97b49" roughness={0.5} metalness={0.35} />
                </mesh>
                <mesh position={[0, 0.03, 0.08]} rotation={[0.7, 0, 0]}>
                  <cylinderGeometry args={[0.016, 0.022, 0.11, 6]} />
                  <meshStandardMaterial color="#d48c57" roughness={0.5} metalness={0.35} />
                </mesh>
              </group>
            )}
          </group>
        </group>

        {/* === NECK & EXPRESSIVE COZY HEAD (y = 0.58 -> world ~1.22) === */}
        <mesh position={[0, 0.39, 0]}>
          <cylinderGeometry args={[0.068, 0.078, 0.08, 10]} />
          <meshStandardMaterial color={palette.skinShade} roughness={0.8} />
        </mesh>

        <group ref={headRef} position={[0, 0.58, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.41, 0.38, 0.37]} />
            <meshStandardMaterial color={palette.skin} roughness={0.78} />
          </mesh>
          <mesh position={[-0.21, -0.02, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={palette.skinShade} roughness={0.8} />
          </mesh>
          <mesh position={[0.21, -0.02, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={palette.skinShade} roughness={0.8} />
          </mesh>

          {/* Sculpted Layered Hair */}
          <mesh position={[0, 0.17, -0.02]} castShadow>
            <boxGeometry args={[0.46, 0.14, 0.42]} />
            <meshStandardMaterial color={palette.hair} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.22, -0.02]} castShadow>
            <boxGeometry args={[0.36, 0.07, 0.34]} />
            <meshStandardMaterial color={palette.hairLight || palette.hair} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.02, -0.2]} castShadow>
            <boxGeometry args={[0.45, 0.42, 0.13]} />
            <meshStandardMaterial color={palette.hairDark} roughness={0.88} />
          </mesh>
          <mesh position={[-0.21, -0.04, -0.03]} castShadow>
            <boxGeometry args={[0.085, 0.36, 0.27]} />
            <meshStandardMaterial color={palette.hairDark} roughness={0.88} />
          </mesh>
          <mesh position={[0.21, -0.04, -0.03]} castShadow>
            <boxGeometry args={[0.085, 0.36, 0.27]} />
            <meshStandardMaterial color={palette.hairDark} roughness={0.88} />
          </mesh>
          <mesh position={[-0.07, 0.12, 0.19]}>
            <boxGeometry args={[0.23, 0.075, 0.04]} />
            <meshStandardMaterial color={palette.hairLight || palette.hair} roughness={0.88} />
          </mesh>
          <mesh position={[0.11, 0.13, 0.19]}>
            <boxGeometry args={[0.15, 0.06, 0.035]} />
            <meshStandardMaterial color={palette.hair} roughness={0.88} />
          </mesh>

          {accessories.bun && (
            <group position={[0, 0.21, -0.2]}>
              <mesh castShadow>
                <sphereGeometry args={[0.13, 10, 10]} />
                <meshStandardMaterial color={palette.hair} roughness={0.86} />
              </mesh>
              {accessories.rosePin && (
                <mesh position={[0.1, 0.03, 0.05]}>
                  <sphereGeometry args={[0.044, 8, 8]} />
                  <meshStandardMaterial color="#c96f7b" roughness={0.65} />
                </mesh>
              )}
            </group>
          )}

          {accessories.leafClip && (
            <mesh position={[0.17, 0.15, 0.18]} rotation={[0, 0, -0.35]}>
              <boxGeometry args={[0.08, 0.04, 0.024]} />
              <meshStandardMaterial color="#c8d6c2" roughness={0.35} metalness={0.45} />
            </mesh>
          )}

          {accessories.sunhat && (
            <group position={[0, 0.21, 0]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.42, 0.44, 0.05, 14]} />
                <meshStandardMaterial color="#e3be74" roughness={0.9} />
              </mesh>
              <mesh position={[0, 0.1, 0]} castShadow>
                <cylinderGeometry args={[0.24, 0.26, 0.17, 12]} />
                <meshStandardMaterial color="#edd08e" roughness={0.88} />
              </mesh>
              <mesh position={[0, 0.035, 0]}>
                <cylinderGeometry args={[0.265, 0.265, 0.05, 12]} />
                <meshStandardMaterial color="#587d47" roughness={0.85} />
              </mesh>
            </group>
          )}

          {accessories.beard && (
            <group position={[0, -0.11, 0.16]}>
              <mesh castShadow>
                <boxGeometry args={[0.32, 0.15, 0.13]} />
                <meshStandardMaterial color="#e6e3dc" roughness={0.9} />
              </mesh>
              <mesh position={[0, -0.09, 0.01]}>
                <boxGeometry args={[0.22, 0.09, 0.11]} />
                <meshStandardMaterial color="#dad6ce" roughness={0.9} />
              </mesh>
            </group>
          )}

          {accessories.beret && (
            <group position={[-0.03, 0.24, -0.01]} rotation={[0.08, 0, 0.24]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.27, 0.23, 0.1, 12]} />
                <meshStandardMaterial color="#c75c3e" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.065, 0]}>
                <cylinderGeometry args={[0.024, 0.024, 0.055, 6]} />
                <meshStandardMaterial color="#a8472c" roughness={0.88} />
              </mesh>
            </group>
          )}

          {/* Blinking Expressive Eyes */}
          <group ref={leftEyeRef} position={[-0.088, 0.0, 0.188]}>
            <mesh>
              <boxGeometry args={[0.055, 0.062, 0.012]} />
              <meshStandardMaterial color={palette.eyes} roughness={0.38} />
            </mesh>
            <mesh position={[-0.014, 0.018, 0.008]}>
              <boxGeometry args={[0.02, 0.02, 0.006]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
          </group>
          <group ref={rightEyeRef} position={[0.088, 0.0, 0.188]}>
            <mesh>
              <boxGeometry args={[0.055, 0.062, 0.012]} />
              <meshStandardMaterial color={palette.eyes} roughness={0.38} />
            </mesh>
            <mesh position={[-0.014, 0.018, 0.008]}>
              <boxGeometry args={[0.02, 0.02, 0.006]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
          </group>

          <mesh position={[-0.088, 0.062, 0.189]}>
            <boxGeometry args={[0.072, 0.016, 0.008]} />
            <meshStandardMaterial color={palette.hairDark} roughness={0.85} />
          </mesh>
          <mesh position={[0.088, 0.062, 0.189]}>
            <boxGeometry args={[0.072, 0.016, 0.008]} />
            <meshStandardMaterial color={palette.hairDark} roughness={0.85} />
          </mesh>
          <mesh position={[-0.125, -0.058, 0.187]}>
            <boxGeometry args={[0.058, 0.03, 0.008]} />
            <meshStandardMaterial color="#eb9b98" roughness={0.8} />
          </mesh>
          <mesh position={[0.125, -0.058, 0.187]}>
            <boxGeometry args={[0.058, 0.03, 0.008]} />
            <meshStandardMaterial color="#eb9b98" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.095, 0.188]}>
            <boxGeometry args={[0.1, 0.028, 0.008]} />
            <meshStandardMaterial color="#a85347" roughness={0.7} />
          </mesh>

          {accessories.glasses && (
            <group position={[0, 0.002, 0.205]}>
              <mesh position={[-0.088, 0, 0]}>
                <torusGeometry args={[0.056, 0.01, 8, 16]} />
                <meshStandardMaterial color="#9c784c" roughness={0.35} metalness={0.55} />
              </mesh>
              <mesh position={[0.088, 0, 0]}>
                <torusGeometry args={[0.056, 0.01, 8, 16]} />
                <meshStandardMaterial color="#9c784c" roughness={0.35} metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.005, 0]}>
                <boxGeometry args={[0.058, 0.012, 0.012]} />
                <meshStandardMaterial color="#9c784c" roughness={0.35} metalness={0.55} />
              </mesh>
            </group>
          )}
        </group>
      </group>

      {showDebugGizmos && (
        <group>
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.33, 0.36, 24]} />
            <meshBasicMaterial color="#4de398" />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshBasicMaterial color="#ff595e" />
          </mesh>
          <mesh position={[0, 0.64, 0.18]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color="#ffca3a" />
          </mesh>
          <mesh position={[0, 1.22, 0.22]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color="#1982c4" />
          </mesh>
        </group>
      )}
    </group>
  );

  if (!interactive) {
    return (
      <group position={position} scale={[heightScale, heightScale, heightScale]}>
        {bodyTree}
      </group>
    );
  }

  return (
    <group position={position} scale={[heightScale, heightScale, heightScale]}>
      {/* CRITICAL: Interactable stays at [0, 0, 0] so feet rest at exact floor y = 0 */}
      <Interactable
        id={id}
        prompt={prompt}
        subtitle={subtitle}
        position={[0, 0, 0]}
        onInteract={onInteract}
      >
        {bodyTree}
      </Interactable>
    </group>
  );
}
