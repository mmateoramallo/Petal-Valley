import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ORDER_BOARD_POSITION } from '../../constants/gameConfig.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';

/**
 * Tablón físico artesanal «Cartas del valle» en el invernadero 3D.
 * Ubicado en X = -2.95, Z = -4.70 (a la izquierda del Taller Botánico, mirando hacia +Z).
 */
export function OrderBoard({ position = ORDER_BOARD_POSITION }) {
  const openModal = useGameStore((s) => s.openModal);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const hasNotification = useProgressionStore((s) => s.hasBoardNotification());
  const activeOrder = useProgressionStore((s) => s.activeOrder);

  const envelopeRef = useRef(null);

  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const woodLight = useMemo(() => getPixelTexture('woodLight', { repeatX: 2, repeatY: 1 }), []);
  const leafTex = useMemo(() => getPixelTexture('leaf'), []);

  useFrame(({ clock }) => {
    if (!envelopeRef.current || reduceAnimations) return;
    const t = clock.getElapsedTime();
    envelopeRef.current.position.y = 2.18 + Math.sin(t * 2.4) * 0.055;
    envelopeRef.current.rotation.y = Math.sin(t * 1.4) * 0.16;
  });

  const subtitle = activeOrder
    ? `Encargo activo: ${activeOrder.title}`
    : hasNotification
      ? 'Nuevas cartas disponibles'
      : 'Tablón de encargos florales';

  return (
    <group position={position}>
      <Interactable
        id="order-board"
        prompt="[E] Leer Cartas del valle"
        subtitle={subtitle}
        onInteract={() => openModal('orders')}
      >
        {/* Left & right vertical timber posts */}
        <mesh position={[-0.56, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.11, 1.84, 0.11]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        <mesh position={[0.56, 0.92, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.11, 1.84, 0.11]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>

        {/* Base wooden feet */}
        <mesh position={[-0.56, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.08, 0.42]} />
          <meshStandardMaterial map={woodBeam} roughness={0.92} />
        </mesh>
        <mesh position={[0.56, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 0.08, 0.42]} />
          <meshStandardMaterial map={woodBeam} roughness={0.92} />
        </mesh>

        {/* Main outer wooden frame */}
        <mesh position={[0, 1.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 0.94, 0.1]} />
          <meshStandardMaterial map={woodLight} roughness={0.85} />
        </mesh>

        {/* Small protective pitched wooden roof trim */}
        <mesh position={[0, 1.9, 0.03]} rotation={[0.14, 0, 0]} castShadow>
          <boxGeometry args={[1.44, 0.08, 0.24]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>

        {/* Cork / warm linen backing surface */}
        <mesh position={[0, 1.38, 0.052]} receiveShadow>
          <boxGeometry args={[1.14, 0.76, 0.02]} />
          <meshStandardMaterial color="#cfa97e" roughness={0.95} />
        </mesh>

        {/* Pinned Cream Letter (left) */}
        <mesh position={[-0.33, 1.44, 0.068]} rotation={[0, 0, 0.04]}>
          <boxGeometry args={[0.26, 0.34, 0.01]} />
          <meshStandardMaterial color="#fbf3e4" roughness={0.9} />
        </mesh>
        {/* Rose wax seal */}
        <mesh position={[-0.27, 1.33, 0.076]}>
          <cylinderGeometry args={[0.028, 0.028, 0.01, 10]} />
          <meshStandardMaterial color="#b55665" roughness={0.5} />
        </mesh>

        {/* Pinned Envelope (center) */}
        <mesh position={[0.02, 1.48, 0.068]} rotation={[0, 0, -0.03]}>
          <boxGeometry args={[0.3, 0.22, 0.01]} />
          <meshStandardMaterial color="#f5ead4" roughness={0.88} />
        </mesh>
        {/* Sage wax seal */}
        <mesh position={[0.02, 1.47, 0.076]}>
          <cylinderGeometry args={[0.028, 0.028, 0.01, 10]} />
          <meshStandardMaterial color="#6d8f58" roughness={0.5} />
        </mesh>

        {/* Pinned Warm Note (right) */}
        <mesh position={[0.36, 1.44, 0.068]} rotation={[0, 0, -0.05]}>
          <boxGeometry args={[0.22, 0.28, 0.01]} />
          <meshStandardMaterial color="#fcecc9" roughness={0.9} />
        </mesh>
        {/* Blue pin */}
        <mesh position={[0.36, 1.55, 0.078]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#5d7fa3" roughness={0.4} />
        </mesh>

        {/* Lower pinned card */}
        <mesh position={[0.04, 1.18, 0.068]} rotation={[0, 0, 0.02]}>
          <boxGeometry args={[0.34, 0.16, 0.01]} />
          <meshStandardMaterial color="#fdf6ec" roughness={0.9} />
        </mesh>

        {/* Botanical vine accents on upper corners */}
        <mesh position={[-0.6, 1.82, 0.08]}>
          <boxGeometry args={[0.2, 0.14, 0.08]} />
          <meshStandardMaterial map={leafTex} alphaTest={0.4} roughness={0.9} />
        </mesh>
        <mesh position={[-0.63, 1.66, 0.07]}>
          <boxGeometry args={[0.12, 0.2, 0.06]} />
          <meshStandardMaterial map={leafTex} alphaTest={0.4} roughness={0.9} />
        </mesh>
        <mesh position={[0.6, 1.82, 0.08]}>
          <boxGeometry args={[0.18, 0.12, 0.08]} />
          <meshStandardMaterial map={leafTex} alphaTest={0.4} roughness={0.9} />
        </mesh>
        {/* Tiny flower blossoms on the vine */}
        <mesh position={[-0.56, 1.84, 0.125]}>
          <boxGeometry args={[0.06, 0.06, 0.04]} />
          <meshStandardMaterial color="#f2b8c6" roughness={0.7} />
        </mesh>
        <mesh position={[0.57, 1.84, 0.125]}>
          <boxGeometry args={[0.06, 0.06, 0.04]} />
          <meshStandardMaterial color="#ffe082" roughness={0.7} />
        </mesh>
      </Interactable>

      {/* Gentle floating envelope indicator when new letters/orders await */}
      {hasNotification && (
        <group ref={envelopeRef} position={[0, 2.18, 0.06]}>
          <mesh>
            <boxGeometry args={[0.26, 0.18, 0.035]} />
            <meshStandardMaterial
              color="#fff8ea"
              emissive="#ffe2b0"
              emissiveIntensity={0.28}
              roughness={0.7}
            />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <cylinderGeometry args={[0.032, 0.032, 0.012, 10]} />
            <meshStandardMaterial color="#c95b6b" roughness={0.45} />
          </mesh>
        </group>
      )}
    </group>
  );
}
