import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { NPC_COLLISION_RADIUS } from '../../features/npcs/npcBehavior.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { Interactable } from '../interactions/Interactable.jsx';

const _worldPos = new THREE.Vector3();

function lerpAngle(current, target, alpha) {
  const diff = Math.atan2(Math.sin(target - current), Math.cos(target - current));
  return current + diff * alpha;
}

export const AMELIA_PALETTE = {
  skin: '#f6d2b6',
  skinShade: '#e6b796',
  hair: '#6e472d',
  hairDark: '#54331f',
  hairLight: '#875a3c',
  eyes: '#3d5238',
  blouse: '#f7eedc',
  blouseShade: '#eadbc0',
  apron: '#668f5c',
  apronTrim: '#517348',
  skirt: '#7d644c',
  legs: '#d9c5a9',
  shoes: '#5c3b23',
};

function PilotBody({
  id = 'npc-amelia',
  position = [0, 0, 0],
  facingY = 0,
  isTalking = false,
  forcedAnimation = null, // null = live shopkeeper AI; string = gallery override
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

  const seedPropRef = useRef(null);
  const notebookPropRef = useRef(null);
  const bouquetPropRef = useRef(null);

  const greetUntilRef = useRef(0);
  const celebrateUntilRef = useRef(0);
  const lastBuyTsRef = useRef(0);
  const wasNearRef = useRef(false);
  const phaseRef = useRef(0);
  const lastDebugEmitRef = useRef(0);

  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const lastActionEvent = useGameStore((s) => s.lastActionEvent);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(Math.max(delta, 0), 0.05);
    const t = clock.getElapsedTime();
    if (!rootRef.current) return;

    let nextState = 'idle';

    if (forcedAnimation) {
      nextState = forcedAnimation;
      if (loopAnimation) {
        phaseRef.current += dt * (nextState === 'walk' ? 6.2 : 3.2);
      } else {
        phaseRef.current = manualPhase;
      }
    } else {
      rootRef.current.getWorldPosition(_worldPos);
      const dx = camera.position.x - _worldPos.x;
      const dz = camera.position.z - _worldPos.z;
      const dist = Math.hypot(dx, dz);

      const isNear = dist < 3.45;
      if (isNear && !wasNearRef.current && !isTalking) {
        greetUntilRef.current = t + 1.9;
      }
      wasNearRef.current = isNear;

      if (
        lastActionEvent?.type === 'marketBuy' &&
        lastActionEvent.timestamp !== lastBuyTsRef.current
      ) {
        lastBuyTsRef.current = lastActionEvent.timestamp;
        celebrateUntilRef.current = t + 2.2;
      }

      if (t < celebrateUntilRef.current) {
        nextState = 'celebrate';
      } else if (isTalking) {
        nextState = 'talking';
      } else if (t < greetUntilRef.current && dist < 4.2) {
        nextState = 'greeting';
      } else {
        const cycle = (t * 0.25) % 4;
        if (cycle < 1.4) nextState = 'working'; // sorting seed packets
        else if (cycle < 2.6) nextState = 'activity'; // checking inventory notebook
        else nextState = 'idle';
      }

      phaseRef.current = t * 3.0;

      // Keep feet planted at x = 0 (zero foot-sliding behind the counter!)
      rootRef.current.position.x = 0;

      let targetYaw = facingY;
      if (isTalking || nextState === 'greeting' || nextState === 'celebrate' || dist < 3.6) {
        const lookYaw = Math.atan2(dx, dz);
        targetYaw = Math.max(-0.85, Math.min(0.85, lookYaw));
      }
      rootRef.current.rotation.y = lerpAngle(
        rootRef.current.rotation.y,
        targetYaw,
        reduceAnimations ? 1 : Math.min(1, dt * 6.0)
      );
    }

    const p = phaseRef.current;

    if (onDebugUpdate && t - lastDebugEmitRef.current > 0.08) {
      lastDebugEmitRef.current = t;
      onDebugUpdate({
        state: nextState,
        phase: p,
      });
    }

    // Show/hide work & bouquet props cleanly without React re-renders
    if (seedPropRef.current) {
      seedPropRef.current.visible = nextState === 'working';
    }
    if (notebookPropRef.current) {
      notebookPropRef.current.visible = nextState === 'activity';
    }
    if (bouquetPropRef.current) {
      bouquetPropRef.current.visible = nextState === 'receivingBouquet';
    }

    const minimalMode = reduceAnimations && !forcedAnimation;

    // Blinking every ~3.6s (skip only in minimalMode)
    if (!minimalMode) {
      const blinkCycle = (t + 0.7) % 3.6;
      const blinkScaleY = blinkCycle > 3.46 && blinkCycle < 3.58 ? 0.12 : 1.0;
      if (leftEyeRef.current) leftEyeRef.current.scale.y = blinkScaleY;
      if (rightEyeRef.current) rightEyeRef.current.scale.y = blinkScaleY;
    }

    // 1. Legs & knees ALWAYS animate during walk (even when reduceAnimations is active!)
    const isWalk = nextState === 'walk';
    const hipSwing = isWalk ? Math.sin(p) * (minimalMode ? 0.38 : 0.56) : 0;
    const lKnee = isWalk && !minimalMode ? Math.max(0, -Math.cos(p)) * 0.65 : 0;
    const rKnee = isWalk && !minimalMode ? Math.max(0, Math.cos(p)) * 0.65 : 0;

    if (leftLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, hipSwing, dt * 12);
    }
    if (leftKneeRef.current) {
      leftKneeRef.current.rotation.x = THREE.MathUtils.lerp(leftKneeRef.current.rotation.x, lKnee, dt * 12);
    }
    if (rightLegRef.current) {
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -hipSwing, dt * 12);
    }
    if (rightKneeRef.current) {
      rightKneeRef.current.rotation.x = THREE.MathUtils.lerp(rightKneeRef.current.rotation.x, rKnee, dt * 12);
    }

    if (minimalMode) {
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, isWalk ? -hipSwing * 0.7 : 0, dt * 10);
      }
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, isWalk ? hipSwing * 0.7 : 0, dt * 10);
      }
      return;
    }

    // 2. Upper body breathing, walk bob & posture lean (origin stays at waist y = 0.64)
    if (upperBodyRef.current) {
      const breathe = 1 + Math.sin(t * 2.4) * 0.016;
      upperBodyRef.current.scale.set(1, breathe, 1);

      const bob = isWalk
        ? Math.abs(Math.sin(p)) * 0.026
        : nextState === 'celebrate'
        ? Math.abs(Math.sin(p * 1.4)) * 0.032
        : 0;
      upperBodyRef.current.position.y = 0.64 + bob;

      const leanX =
        nextState === 'working'
          ? 0.14
          : nextState === 'activity'
          ? 0.09
          : nextState === 'walk'
          ? 0.05
          : 0;
      const swayZ = isWalk ? Math.cos(p) * 0.035 : 0;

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

    // 3. Expressive head motion
    if (headRef.current) {
      let hx = Math.sin(t * 1.3) * 0.025;
      let hy = 0;
      let hz = Math.sin(t * 0.9) * 0.03;

      if (nextState === 'talking' || nextState === 'receivingBouquet') {
        hx = Math.sin(p * 1.5) * 0.08;
        hz = Math.cos(p * 0.8) * 0.06;
      } else if (nextState === 'celebrate') {
        hx = -0.06 + Math.sin(p * 1.8) * 0.07;
        hz = Math.sin(p * 1.2) * 0.08;
      } else if (nextState === 'greeting') {
        hx = -0.06;
        hz = 0.08;
      } else if (nextState === 'working' || nextState === 'activity') {
        hx = 0.22;
        hy = Math.sin(p * 0.5) * 0.18;
      }

      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, hx, dt * 7);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, hy, dt * 6);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, hz, dt * 6);
    }

    // 4. Compact articulated arms & elbows
    let rx = Math.sin(t * 1.5) * 0.05;
    let rz = -0.18;
    let rElb = -0.22;

    let lx = -Math.sin(t * 1.5) * 0.05;
    let lz = 0.18;
    let lElb = -0.22;

    if (nextState === 'walk') {
      rx = -hipSwing * 0.85;
      rz = -0.18;
      rElb = -0.25 - Math.max(0, hipSwing) * 0.4;
      lx = hipSwing * 0.85;
      lz = 0.18;
      lElb = -0.25 - Math.max(0, -hipSwing) * 0.4;
    } else if (nextState === 'greeting') {
      rx = -0.55;
      rz = -2.25 + Math.sin(p * 2.2) * 0.36;
      rElb = -0.4 + Math.sin(p * 2.2) * 0.18;
      lx = 0.06;
      lz = 0.2;
      lElb = -0.25;
    } else if (nextState === 'celebrate') {
      rx = -0.65;
      rz = -2.3 + Math.sin(p * 2.4) * 0.3;
      rElb = -0.35;
      lx = -0.55;
      lz = 1.9 + Math.cos(p * 2.4) * 0.25;
      lElb = -0.35;
    } else if (nextState === 'talking') {
      rx = -0.65 + Math.sin(p * 1.5) * 0.24;
      rz = -0.26 + Math.cos(p * 1.0) * 0.12;
      rElb = -0.6 + Math.sin(p * 1.4) * 0.22;
      lx = -0.48 + Math.cos(p * 1.3) * 0.2;
      lz = 0.24;
      lElb = -0.5;
    } else if (nextState === 'working') {
      // Sorting seed packets above the counter
      rx = -0.78 + Math.sin(p * 1.1) * 0.18;
      rz = 0.14 + Math.cos(p * 0.9) * 0.1;
      rElb = -0.65;
      lx = -0.72 + Math.cos(p * 1.1) * 0.12;
      lz = -0.1;
      lElb = -0.65;
    } else if (nextState === 'activity') {
      // Holding notebook in left hand, writing with right
      lx = -0.62;
      lz = 0.16;
      lElb = -0.75;
      rx = -0.6 + Math.sin(p * 1.8) * 0.1;
      rz = 0.2 + Math.cos(p * 1.5) * 0.08;
      rElb = -0.82 + Math.sin(p * 2.0) * 0.14;
    } else if (nextState === 'receivingBouquet') {
      rx = -0.72;
      rz = 0.22;
      rElb = -0.65;
      lx = -0.72;
      lz = -0.22;
      lElb = -0.65;
    }

    if (rightArmRef.current) {
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rx, dt * 9);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rz, dt * 9);
    }
    if (rightElbowRef.current) {
      rightElbowRef.current.rotation.x = THREE.MathUtils.lerp(rightElbowRef.current.rotation.x, rElb, dt * 9);
    }
    if (leftArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lx, dt * 9);
      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lz, dt * 9);
    }
    if (leftElbowRef.current) {
      leftElbowRef.current.rotation.x = THREE.MathUtils.lerp(leftElbowRef.current.rotation.x, lElb, dt * 9);
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={[0, facingY, 0]}>
      {/* === COMPACT STURDY LEGS & CHUNKY BOOTS (Total leg height 0.42m, feet at y = 0.00!) === */}
      <group ref={leftLegRef} position={[-0.095, 0.42, 0]}>
        <mesh position={[0, -0.09, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.062, 0.18, 10]} />
          <meshStandardMaterial color={AMELIA_PALETTE.legs} roughness={0.85} />
        </mesh>
        <group ref={leftKneeRef} position={[0, -0.18, 0]}>
          <mesh position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.056, 0.15, 10]} />
            <meshStandardMaterial color={AMELIA_PALETTE.legs} roughness={0.85} />
          </mesh>
          {/* Chunky rounded boot: bottom at -0.24 -> 0.42 - 0.18 - 0.24 = 0.00 */}
          <mesh position={[0, -0.19, 0.035]} castShadow receiveShadow>
            <boxGeometry args={[0.145, 0.1, 0.22]} />
            <meshStandardMaterial color={AMELIA_PALETTE.shoes} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.185, 0.11]} castShadow>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color={AMELIA_PALETTE.shoes} roughness={0.86} />
          </mesh>
        </group>
      </group>

      <group ref={rightLegRef} position={[0.095, 0.42, 0]}>
        <mesh position={[0, -0.09, 0]} castShadow>
          <cylinderGeometry args={[0.068, 0.062, 0.18, 10]} />
          <meshStandardMaterial color={AMELIA_PALETTE.legs} roughness={0.85} />
        </mesh>
        <group ref={rightKneeRef} position={[0, -0.18, 0]}>
          <mesh position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.056, 0.15, 10]} />
            <meshStandardMaterial color={AMELIA_PALETTE.legs} roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.19, 0.035]} castShadow receiveShadow>
            <boxGeometry args={[0.145, 0.1, 0.22]} />
            <meshStandardMaterial color={AMELIA_PALETTE.shoes} roughness={0.86} />
          </mesh>
          <mesh position={[0, -0.185, 0.11]} castShadow>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color={AMELIA_PALETTE.shoes} roughness={0.86} />
          </mesh>
        </group>
      </group>

      {/* === FLARED COZY SKIRT (y = 0.34 .. 0.66) === */}
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.29, 0.32, 12]} />
        <meshStandardMaterial color={AMELIA_PALETTE.skirt} roughness={0.86} />
      </mesh>

      {/* === UPPER BODY PIVOT AT WAIST (y = 0.64) === */}
      <group ref={upperBodyRef} position={[0, 0.64, 0]}>
        {/* Rounded cozy torso */}
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.41, 0.36, 0.27]} />
          <meshStandardMaterial color={AMELIA_PALETTE.blouse} roughness={0.84} />
        </mesh>
        {/* Puffed blouse shoulders */}
        <mesh position={[-0.22, 0.31, 0]} castShadow>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color={AMELIA_PALETTE.blouse} roughness={0.84} />
        </mesh>
        <mesh position={[0.22, 0.31, 0]} castShadow>
          <sphereGeometry args={[0.1, 10, 10]} />
          <meshStandardMaterial color={AMELIA_PALETTE.blouse} roughness={0.84} />
        </mesh>
        {/* Soft collar */}
        <mesh position={[0, 0.36, 0.02]}>
          <cylinderGeometry args={[0.11, 0.14, 0.05, 10]} />
          <meshStandardMaterial color={AMELIA_PALETTE.blouseShade} roughness={0.85} />
        </mesh>

        {/* Sage-green layered botanical apron */}
        <mesh position={[0, 0.11, 0.142]} castShadow>
          <boxGeometry args={[0.33, 0.42, 0.03]} />
          <meshStandardMaterial color={AMELIA_PALETTE.apron} roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.0, 0]}>
          <boxGeometry args={[0.44, 0.055, 0.3]} />
          <meshStandardMaterial color={AMELIA_PALETTE.apronTrim} roughness={0.84} />
        </mesh>
        <mesh position={[-0.11, 0.33, 0.14]}>
          <boxGeometry args={[0.055, 0.11, 0.025]} />
          <meshStandardMaterial color={AMELIA_PALETTE.apronTrim} roughness={0.84} />
        </mesh>
        <mesh position={[0.11, 0.33, 0.14]}>
          <boxGeometry args={[0.055, 0.11, 0.025]} />
          <meshStandardMaterial color={AMELIA_PALETTE.apronTrim} roughness={0.84} />
        </mesh>
        {/* Front pocket + seed packet */}
        <mesh position={[0, 0.06, 0.162]}>
          <boxGeometry args={[0.21, 0.11, 0.022]} />
          <meshStandardMaterial color={AMELIA_PALETTE.apronTrim} roughness={0.85} />
        </mesh>
        <mesh position={[0.03, 0.12, 0.168]} rotation={[0, 0, -0.1]}>
          <boxGeometry args={[0.08, 0.075, 0.015]} />
          <meshStandardMaterial color="#f5d076" roughness={0.8} />
        </mesh>

        {/* Received bouquet prop */}
        <group ref={bouquetPropRef} position={[0, 0.22, 0.33]} rotation={[0.35, 0, 0]} visible={false}>
          <mesh>
            <coneGeometry args={[0.12, 0.26, 8]} />
            <meshStandardMaterial color="#f2b8c6" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <dodecahedronGeometry args={[0.12, 0]} />
            <meshStandardMaterial color="#e85d6b" roughness={0.7} flatShading />
          </mesh>
        </group>

        {/* === LEFT COMPACT ROUNDED ARM + ELBOW + MITTEN HAND === */}
        <group ref={leftArmRef} position={[-0.255, 0.31, 0]}>
          <mesh position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.062, 0.15, 10]} />
            <meshStandardMaterial color={AMELIA_PALETTE.blouse} roughness={0.84} />
          </mesh>
          <group ref={leftElbowRef} position={[0, -0.15, 0]}>
            <mesh position={[0, -0.065, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.052, 0.13, 10]} />
              <meshStandardMaterial color={AMELIA_PALETTE.skin} roughness={0.82} />
            </mesh>
            {/* Rounded hand + thumb */}
            <mesh position={[0, -0.145, 0]} castShadow>
              <sphereGeometry args={[0.064, 10, 10]} />
              <meshStandardMaterial color={AMELIA_PALETTE.skin} roughness={0.8} />
            </mesh>
            <mesh position={[0.04, -0.135, 0.035]}>
              <sphereGeometry args={[0.025, 6, 6]} />
              <meshStandardMaterial color={AMELIA_PALETTE.skinShade} roughness={0.8} />
            </mesh>
            {/* Notebook prop in left hand */}
            <group ref={notebookPropRef} position={[0.07, -0.15, 0.08]} rotation={[0.35, 0.15, 0]} visible={false}>
              <mesh>
                <boxGeometry args={[0.16, 0.025, 0.19]} />
                <meshStandardMaterial color="#6e4b32" roughness={0.86} />
              </mesh>
              <mesh position={[0, 0.014, 0]}>
                <boxGeometry args={[0.14, 0.01, 0.17]} />
                <meshStandardMaterial color="#fbf4e2" roughness={0.9} />
              </mesh>
            </group>
          </group>
        </group>

        {/* === RIGHT COMPACT ROUNDED ARM + ELBOW + MITTEN HAND === */}
        <group ref={rightArmRef} position={[0.255, 0.31, 0]}>
          <mesh position={[0, -0.075, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.062, 0.15, 10]} />
            <meshStandardMaterial color={AMELIA_PALETTE.blouse} roughness={0.84} />
          </mesh>
          <group ref={rightElbowRef} position={[0, -0.15, 0]}>
            <mesh position={[0, -0.065, 0]} castShadow>
              <cylinderGeometry args={[0.056, 0.052, 0.13, 10]} />
              <meshStandardMaterial color={AMELIA_PALETTE.skin} roughness={0.82} />
            </mesh>
            <mesh position={[0, -0.145, 0]} castShadow>
              <sphereGeometry args={[0.064, 10, 10]} />
              <meshStandardMaterial color={AMELIA_PALETTE.skin} roughness={0.8} />
            </mesh>
            <mesh position={[-0.04, -0.135, 0.035]}>
              <sphereGeometry args={[0.025, 6, 6]} />
              <meshStandardMaterial color={AMELIA_PALETTE.skinShade} roughness={0.8} />
            </mesh>
            {/* Seed packet prop in right hand */}
            <group ref={seedPropRef} position={[-0.05, -0.15, 0.06]} rotation={[0.45, -0.2, 0]} visible={false}>
              <mesh>
                <boxGeometry args={[0.11, 0.018, 0.14]} />
                <meshStandardMaterial color="#fbf2da" roughness={0.84} />
              </mesh>
              <mesh position={[0, 0.012, 0]}>
                <boxGeometry args={[0.06, 0.008, 0.06]} />
                <meshStandardMaterial color="#f2a4b8" roughness={0.75} />
              </mesh>
            </group>
          </group>
        </group>

        {/* === NECK & LARGE EXPRESSIVE COZY HEAD (y = 0.56 -> world ~1.20) === */}
        <mesh position={[0, 0.39, 0]}>
          <cylinderGeometry args={[0.068, 0.078, 0.08, 10]} />
          <meshStandardMaterial color={AMELIA_PALETTE.skinShade} roughness={0.8} />
        </mesh>

        <group ref={headRef} position={[0, 0.58, 0]}>
          {/* Rounded cozy head */}
          <mesh castShadow>
            <boxGeometry args={[0.41, 0.38, 0.37]} />
            <meshStandardMaterial color={AMELIA_PALETTE.skin} roughness={0.78} />
          </mesh>
          {/* Soft rounded cheeks/ears */}
          <mesh position={[-0.21, -0.02, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={AMELIA_PALETTE.skinShade} roughness={0.8} />
          </mesh>
          <mesh position={[0.21, -0.02, 0]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={AMELIA_PALETTE.skinShade} roughness={0.8} />
          </mesh>

          {/* Sculpted Layered Chestnut Hair */}
          <mesh position={[0, 0.17, -0.02]} castShadow>
            <boxGeometry args={[0.46, 0.14, 0.42]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hair} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.22, -0.02]} castShadow>
            <boxGeometry args={[0.36, 0.07, 0.34]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hairLight} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.02, -0.2]} castShadow>
            <boxGeometry args={[0.45, 0.42, 0.13]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hairDark} roughness={0.88} />
          </mesh>
          {/* Side framing curls */}
          <mesh position={[-0.21, -0.04, -0.03]} castShadow>
            <boxGeometry args={[0.085, 0.36, 0.27]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hairDark} roughness={0.88} />
          </mesh>
          <mesh position={[0.21, -0.04, -0.03]} castShadow>
            <boxGeometry args={[0.085, 0.36, 0.27]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hairDark} roughness={0.88} />
          </mesh>
          {/* Soft swept bangs */}
          <mesh position={[-0.07, 0.12, 0.19]}>
            <boxGeometry args={[0.23, 0.075, 0.04]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hairLight} roughness={0.88} />
          </mesh>
          <mesh position={[0.11, 0.13, 0.19]}>
            <boxGeometry args={[0.15, 0.06, 0.035]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hair} roughness={0.88} />
          </mesh>

          {/* Floral Hair Accessory */}
          <group position={[0.18, 0.16, 0.175]}>
            <mesh>
              <sphereGeometry args={[0.056, 10, 10]} />
              <meshStandardMaterial color="#f2a2b4" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.044]}>
              <sphereGeometry args={[0.024, 8, 8]} />
              <meshStandardMaterial color="#ffe082" roughness={0.6} />
            </mesh>
            <mesh position={[0.055, -0.022, -0.01]} rotation={[0, 0, -0.4]}>
              <boxGeometry args={[0.065, 0.035, 0.024]} />
              <meshStandardMaterial color="#6fa35b" roughness={0.75} />
            </mesh>
          </group>

          {/* Blinking Expressive Eyes */}
          <group ref={leftEyeRef} position={[-0.088, 0.0, 0.188]}>
            <mesh>
              <boxGeometry args={[0.055, 0.062, 0.012]} />
              <meshStandardMaterial color={AMELIA_PALETTE.eyes} roughness={0.38} />
            </mesh>
            <mesh position={[-0.014, 0.018, 0.008]}>
              <boxGeometry args={[0.02, 0.02, 0.006]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
          </group>
          <group ref={rightEyeRef} position={[0.088, 0.0, 0.188]}>
            <mesh>
              <boxGeometry args={[0.055, 0.062, 0.012]} />
              <meshStandardMaterial color={AMELIA_PALETTE.eyes} roughness={0.38} />
            </mesh>
            <mesh position={[-0.014, 0.018, 0.008]}>
              <boxGeometry args={[0.02, 0.02, 0.006]} />
              <meshStandardMaterial color="#ffffff" roughness={0.2} />
            </mesh>
          </group>

          {/* Warm eyebrows, rosy cheeks & friendly smile */}
          <mesh position={[-0.088, 0.062, 0.189]}>
            <boxGeometry args={[0.072, 0.016, 0.008]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hairDark} roughness={0.85} />
          </mesh>
          <mesh position={[0.088, 0.062, 0.189]}>
            <boxGeometry args={[0.072, 0.016, 0.008]} />
            <meshStandardMaterial color={AMELIA_PALETTE.hairDark} roughness={0.85} />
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

          {/* Small Round Brass Glasses */}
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
        </group>
      </group>

      {/* Optional Dev Debug Gizmos (pivots + collision ring) */}
      {showDebugGizmos && (
        <group>
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[NPC_COLLISION_RADIUS - 0.03, NPC_COLLISION_RADIUS, 24]} />
            <meshBasicMaterial color="#4de398" />
          </mesh>
          {/* Pivot markers: feet (0,0), waist (0,0.64), head (0,1.22) */}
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
}

/**
 * Amelia Pilot 3D — Compact cozy low-poly shopkeeper model.
 * Can be rendered standalone in the Dev Gallery (`interactive={false}`)
 * or inside `BotanicalMarketScene` (`interactive={true}`).
 */
export function AmeliaPilot3D({
  id = 'npc-amelia',
  prompt = '[E] Hablar con Amelia',
  subtitle = 'Comerciante botánica · Mercado Botánico',
  position = [0, 0, -2.75],
  facingY = 0,
  onInteract,
  isTalking = false,
  interactive = true,
  forcedAnimation = null,
  loopAnimation = true,
  manualPhase = 0,
  showDebugGizmos = false,
  onDebugUpdate = null,
}) {
  if (!interactive) {
    return (
      <PilotBody
        id={id}
        position={position}
        facingY={facingY}
        isTalking={isTalking}
        forcedAnimation={forcedAnimation}
        loopAnimation={loopAnimation}
        manualPhase={manualPhase}
        showDebugGizmos={showDebugGizmos}
        onDebugUpdate={onDebugUpdate}
      />
    );
  }

  return (
    <group position={position}>
      <Interactable
        id={id}
        prompt={prompt}
        subtitle={subtitle}
        position={[0, 0, 0]}
        onInteract={onInteract}
      >
        <PilotBody
          id={id}
          position={[0, 0, 0]}
          facingY={facingY}
          isTalking={isTalking}
          forcedAnimation={forcedAnimation}
          loopAnimation={loopAnimation}
          manualPhase={manualPhase}
          showDebugGizmos={showDebugGizmos}
          onDebugUpdate={onDebugUpdate}
        />
      </Interactable>
    </group>
  );
}
