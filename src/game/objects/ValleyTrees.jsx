import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../stores/useGameStore.js';
import { getPixelTexture } from '../materials/pixelTextures.js';

/**
 * Tres variantes de árboles volumétricos frondosos para el Jardín del Valle:
 * - 'lush': Árbol frondoso tradicional con copa multicapa densa y ramas visibles.
 * - 'garden': Árbol pequeño de jardín con copa redondeada y tonos verde oliva/esmeralda.
 * - 'blossom': Árbol ornamental con flores suaves en tonos rosa pastel y crema.
 *
 * Sin hojas flotantes desconectadas: todas las masas de follaje son sólidas,
 * superpuestas y conectadas al tronco y ramas.
 */
export function ValleyTree({ position = [0, 0, 0], scale = 1, variant = 'lush' }) {
  const crownRef = useRef(null);
  const trunkTex = useMemo(() => getPixelTexture('woodBeam'), []);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const phase = useMemo(() => position[0] * 0.7 + position[2] * 0.5, [position]);

  useFrame(({ clock }) => {
    if (!crownRef.current || reduceAnimations) return;
    const t = clock.getElapsedTime();
    crownRef.current.rotation.z = Math.sin(t * 0.9 + phase) * 0.022;
    crownRef.current.rotation.x = Math.cos(t * 0.7 + phase) * 0.016;
  });

  if (variant === 'garden') {
    return (
      <group position={position} scale={scale}>
        {/* Tapered cedar trunk */}
        <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.16, 0.25, 1.7, 7]} />
          <meshStandardMaterial map={trunkTex} roughness={0.94} />
        </mesh>
        {/* Connected short branches */}
        <mesh position={[-0.22, 1.48, 0.05]} rotation={[0, 0, 0.65]} castShadow>
          <cylinderGeometry args={[0.06, 0.09, 0.55, 6]} />
          <meshStandardMaterial map={trunkTex} roughness={0.94} />
        </mesh>
        <mesh position={[0.2, 1.52, -0.06]} rotation={[0, 0, -0.6]} castShadow>
          <cylinderGeometry args={[0.06, 0.09, 0.52, 6]} />
          <meshStandardMaterial map={trunkTex} roughness={0.94} />
        </mesh>
        {/* Dense rounded overlapping foliage clusters */}
        <group ref={crownRef} position={[0, 2.05, 0]}>
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.02, 1]} />
            <meshStandardMaterial color="#497d3b" roughness={0.92} flatShading />
          </mesh>
          <mesh position={[-0.58, -0.1, 0.28]} castShadow>
            <dodecahedronGeometry args={[0.68, 1]} />
            <meshStandardMaterial color="#3c6b31" roughness={0.92} flatShading />
          </mesh>
          <mesh position={[0.56, -0.06, -0.25]} castShadow>
            <dodecahedronGeometry args={[0.72, 1]} />
            <meshStandardMaterial color="#5c9649" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0.05, 0.68, 0.12]} castShadow>
            <dodecahedronGeometry args={[0.66, 1]} />
            <meshStandardMaterial color="#73b05c" roughness={0.88} flatShading />
          </mesh>
        </group>
      </group>
    );
  }

  if (variant === 'blossom') {
    return (
      <group position={position} scale={scale}>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.3, 2.1, 7]} />
          <meshStandardMaterial map={trunkTex} roughness={0.94} />
        </mesh>
        <mesh position={[-0.28, 1.82, 0.08]} rotation={[0, 0, 0.58]} castShadow>
          <cylinderGeometry args={[0.07, 0.11, 0.72, 6]} />
          <meshStandardMaterial map={trunkTex} roughness={0.94} />
        </mesh>
        <mesh position={[0.28, 1.88, -0.1]} rotation={[0, 0, -0.55]} castShadow>
          <cylinderGeometry args={[0.07, 0.11, 0.7, 6]} />
          <meshStandardMaterial map={trunkTex} roughness={0.94} />
        </mesh>
        <group ref={crownRef} position={[0, 2.55, 0]}>
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[1.22, 1]} />
            <meshStandardMaterial color="#588f4a" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[-0.78, -0.08, 0.32]} castShadow>
            <dodecahedronGeometry args={[0.82, 1]} />
            <meshStandardMaterial color="#4a7d3e" roughness={0.92} flatShading />
          </mesh>
          <mesh position={[0.76, -0.05, -0.28]} castShadow>
            <dodecahedronGeometry args={[0.84, 1]} />
            <meshStandardMaterial color="#6ca65b" roughness={0.9} flatShading />
          </mesh>
          <mesh position={[0.12, 0.78, 0.1]} castShadow>
            <dodecahedronGeometry args={[0.82, 1]} />
            <meshStandardMaterial color="#7cb868" roughness={0.88} flatShading />
          </mesh>
          {/* Soft pastel pink & cream blossom clusters nestled into the canopy */}
          {[
            [-0.7, 0.42, 0.65, '#f7c1d0'],
            [0.65, 0.55, 0.52, '#ffd9e4'],
            [0.05, 0.92, 0.58, '#fff2e6'],
            [-0.4, 0.18, -0.82, '#f7c1d0'],
            [0.82, 0.1, 0.48, '#ffd9e4'],
            [-0.95, -0.05, -0.22, '#fff2e6'],
          ].map(([bx, by, bz, col], i) => (
            <mesh key={i} position={[bx, by, bz]}>
              <dodecahedronGeometry args={[0.36, 0]} />
              <meshStandardMaterial color={col} roughness={0.82} flatShading />
            </mesh>
          ))}
        </group>
      </group>
    );
  }

  // Default: 'lush' classic full-canopy oak/valley tree
  return (
    <group position={position} scale={scale}>
      {/* Sturdy tapered trunk with root flare */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.4, 0.42, 7]} />
        <meshStandardMaterial map={trunkTex} roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.3, 2.2, 7]} />
        <meshStandardMaterial map={trunkTex} roughness={0.95} />
      </mesh>
      {/* Connected primary limbs */}
      <mesh position={[-0.36, 2.1, 0.1]} rotation={[0, 0, 0.62]} castShadow>
        <cylinderGeometry args={[0.08, 0.13, 0.85, 6]} />
        <meshStandardMaterial map={trunkTex} roughness={0.95} />
      </mesh>
      <mesh position={[0.34, 2.15, -0.14]} rotation={[0, 0, -0.58]} castShadow>
        <cylinderGeometry args={[0.08, 0.13, 0.82, 6]} />
        <meshStandardMaterial map={trunkTex} roughness={0.95} />
      </mesh>
      <mesh position={[0.04, 2.12, 0.32]} rotation={[0.55, 0, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 0.72, 6]} />
        <meshStandardMaterial map={trunkTex} roughness={0.95} />
      </mesh>

      {/* Rich 6-cluster overlapping volumetric foliage canopy */}
      <group ref={crownRef} position={[0, 2.95, 0]}>
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1.38, 1]} />
          <meshStandardMaterial color="#467a39" roughness={0.92} flatShading />
        </mesh>
        <mesh position={[-0.9, -0.14, 0.34]} castShadow>
          <dodecahedronGeometry args={[0.94, 1]} />
          <meshStandardMaterial color="#38662e" roughness={0.93} flatShading />
        </mesh>
        <mesh position={[0.92, -0.1, -0.28]} castShadow>
          <dodecahedronGeometry args={[0.96, 1]} />
          <meshStandardMaterial color="#579147" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[0.18, -0.12, 0.86]} castShadow>
          <dodecahedronGeometry args={[0.88, 1]} />
          <meshStandardMaterial color="#4e853f" roughness={0.91} flatShading />
        </mesh>
        <mesh position={[-0.24, -0.08, -0.82]} castShadow>
          <dodecahedronGeometry args={[0.9, 1]} />
          <meshStandardMaterial color="#3c6b31" roughness={0.93} flatShading />
        </mesh>
        <mesh position={[0.05, 0.92, 0.08]} castShadow>
          <dodecahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial color="#6ea858" roughness={0.88} flatShading />
        </mesh>
      </group>
    </group>
  );
}
