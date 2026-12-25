import { useMemo } from 'react';
import { BOTANICAL_MARKET_POSITION } from '../../constants/gameConfig.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';

/**
 * Puesto artesanal del Mercado Botánico de Amelia en el invernadero 3D.
 * Ubicado en X = +2.95, Z = -4.70 (simétrico al tablón Cartas del valle, mirando hacia +Z).
 */
export function BotanicalMarket({ position = BOTANICAL_MARKET_POSITION }) {
  const openModal = useGameStore((s) => s.openModal);

  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const woodLight = useMemo(() => getPixelTexture('woodLight', { repeatX: 2, repeatY: 1 }), []);
  const terracotta = useMemo(() => getPixelTexture('terracotta'), []);

  return (
    <group position={position}>
      <Interactable
        id="botanical-market"
        prompt="[E] Visitar Mercado Botánico"
        subtitle="Semillas, regaderas y papelería · Amelia"
        onInteract={() => openModal('market')}
      >
        {/* Wooden counter body */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.32, 0.9, 0.62]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>
        {/* Countertop surface */}
        <mesh position={[0, 0.93, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[1.4, 0.08, 0.7]} />
          <meshStandardMaterial map={woodLight} roughness={0.82} />
        </mesh>

        {/* Left & right awning support posts */}
        <mesh position={[-0.6, 1.48, -0.22]} castShadow>
          <boxGeometry args={[0.09, 1.15, 0.09]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        <mesh position={[0.6, 1.48, -0.22]} castShadow>
          <boxGeometry args={[0.09, 1.15, 0.09]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>

        {/* Striped sage & cream pitched awning */}
        <group position={[0, 2.06, 0.04]} rotation={[0.24, 0, 0]}>
          {[-0.56, -0.28, 0, 0.28, 0.56].map((ax, idx) => (
            <mesh key={idx} position={[ax, 0, 0]} castShadow>
              <boxGeometry args={[0.28, 0.06, 0.86]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#5d8752' : '#f7eed9'}
                roughness={0.85}
              />
            </mesh>
          ))}
        </group>

        {/* Small hanging wooden sign */}
        <mesh position={[0, 1.78, 0.25]} castShadow>
          <boxGeometry args={[0.62, 0.18, 0.05]} />
          <meshStandardMaterial color="#fbf3e4" roughness={0.88} />
        </mesh>
        <mesh position={[0, 1.78, 0.28]}>
          <boxGeometry args={[0.48, 0.04, 0.015]} />
          <meshStandardMaterial color="#5d8752" roughness={0.8} />
        </mesh>

        {/* Display: Seed packets (left) */}
        <mesh position={[-0.44, 1.07, 0.08]} rotation={[-0.2, 0.12, 0]} castShadow>
          <boxGeometry args={[0.16, 0.2, 0.03]} />
          <meshStandardMaterial color="#fdf4e3" roughness={0.85} />
        </mesh>
        <mesh position={[-0.44, 1.08, 0.1]} rotation={[-0.2, 0.12, 0]}>
          <boxGeometry args={[0.09, 0.09, 0.01]} />
          <meshStandardMaterial color="#f2a4b8" roughness={0.75} />
        </mesh>

        <mesh position={[-0.24, 1.07, 0.06]} rotation={[-0.2, -0.08, 0]} castShadow>
          <boxGeometry args={[0.16, 0.2, 0.03]} />
          <meshStandardMaterial color="#fdf4e3" roughness={0.85} />
        </mesh>
        <mesh position={[-0.24, 1.08, 0.08]} rotation={[-0.2, -0.08, 0]}>
          <boxGeometry args={[0.09, 0.09, 0.01]} />
          <meshStandardMaterial color="#7da8e3" roughness={0.75} />
        </mesh>

        {/* Display: Copper Watering Can (center) */}
        <group position={[0.05, 1.09, 0.02]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.09, 0.11, 0.22, 8]} />
            <meshStandardMaterial color="#c97b49" roughness={0.45} metalness={0.45} />
          </mesh>
          <mesh position={[0.13, 0.04, 0]} rotation={[0, 0, -0.65]} castShadow>
            <cylinderGeometry args={[0.02, 0.03, 0.2, 6]} />
            <meshStandardMaterial color="#e8b44c" roughness={0.4} metalness={0.5} />
          </mesh>
        </group>

        {/* Display: Wrapping paper rolls & ribbon spools (right) */}
        <mesh position={[0.38, 1.12, -0.05]} rotation={[0.12, 0, 0.08]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.34, 8]} />
          <meshStandardMaterial color="#2c3d63" roughness={0.75} />
        </mesh>
        <mesh position={[0.48, 1.11, 0.04]} rotation={[-0.08, 0, -0.05]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 0.32, 8]} />
          <meshStandardMaterial color="#e8f0e4" roughness={0.8} />
        </mesh>
        <mesh position={[0.32, 1.02, 0.16]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.09, 8]} />
          <meshStandardMaterial color="#e8b948" roughness={0.5} />
        </mesh>

        {/* Small decorative terracotta pot in front */}
        <mesh position={[-0.5, 0.14, 0.4]} castShadow>
          <cylinderGeometry args={[0.11, 0.08, 0.24, 8]} />
          <meshStandardMaterial map={terracotta} roughness={0.88} />
        </mesh>
        <mesh position={[-0.5, 0.28, 0.4]}>
          <boxGeometry args={[0.14, 0.1, 0.14]} />
          <meshStandardMaterial color="#5d8752" roughness={0.85} />
        </mesh>
      </Interactable>
    </group>
  );
}
