import { useMemo } from 'react';
import { BOTANICAL_MARKET_POSITION } from '../../constants/gameConfig.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';
import { PixelFlower } from './PixelFlower.jsx';

/**
 * Pequeño rincón decorativo con macetas y cartel direccional que sustituye
 * el antiguo puesto vacío dentro del invernadero, orientando hacia el nuevo
 * edificio independiente del Mercado Botánico en el Jardín del Valle.
 */
export function MarketSignCorner({ position = BOTANICAL_MARKET_POSITION }) {
  const showNotice = useGameStore((s) => s.showNotice);
  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const woodLight = useMemo(() => getPixelTexture('woodLight'), []);
  const terracotta = useMemo(() => getPixelTexture('terracotta'), []);

  return (
    <group position={position}>
      <Interactable
        id="market-sign-corner"
        prompt="[E] Leer cartel del mercado"
        subtitle="Dirección al Mercado Botánico de Amelia"
        onInteract={() =>
          showNotice(
            'Mercado Botánico de Amelia',
            'Amelia abrió su tienda independiente saliendo por la puerta sur, cruzando la plaza del Jardín del Valle.'
          )
        }
      >
        {/* Wooden post & directional arrow sign */}
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[0.1, 1.44, 0.1]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        <mesh position={[0.04, 1.26, 0.04]} rotation={[0, -0.18, 0]} castShadow>
          <boxGeometry args={[0.68, 0.24, 0.05]} />
          <meshStandardMaterial map={woodLight} roughness={0.85} />
        </mesh>
        <mesh position={[0.04, 1.26, 0.072]} rotation={[0, -0.18, 0]}>
          <boxGeometry args={[0.56, 0.14, 0.01]} />
          <meshStandardMaterial color="#fbf3e4" roughness={0.9} />
        </mesh>
        <mesh position={[0.04, 1.26, 0.08]} rotation={[0, -0.18, 0]}>
          <boxGeometry args={[0.42, 0.035, 0.008]} />
          <meshStandardMaterial color="#5d8752" roughness={0.8} />
        </mesh>

        {/* Terracotta accent pots at base */}
        <mesh position={[-0.24, 0.16, 0.12]} castShadow>
          <cylinderGeometry args={[0.14, 0.1, 0.32, 8]} />
          <meshStandardMaterial map={terracotta} roughness={0.86} />
        </mesh>
        <mesh position={[0.25, 0.13, 0.14]} castShadow>
          <cylinderGeometry args={[0.12, 0.09, 0.26, 8]} />
          <meshStandardMaterial map={terracotta} roughness={0.86} />
        </mesh>
      </Interactable>

      <PixelFlower
        id="sign-corner-lavender"
        species="lavender"
        position={[-0.24, 0.3, 0.12]}
        scale={0.62}
        decorative
      />
      <PixelFlower
        id="sign-corner-daisy"
        species="daisy"
        position={[0.25, 0.24, 0.14]}
        scale={0.55}
        decorative
      />
    </group>
  );
}
