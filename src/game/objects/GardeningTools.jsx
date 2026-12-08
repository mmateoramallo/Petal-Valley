import { useMemo } from 'react';
import { useGameStore } from '../../stores/useGameStore.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';
import { PixelFlower } from './PixelFlower.jsx';

/**
 * Reusable rustic wooden shelf unit with terracotta pots, tools, and decorative plants.
 */
export function WoodenShelf({ id, position = [0, 0, 0], rotationY = 0, variant = 'pots' }) {
  const showNotice = useGameStore((s) => s.showNotice);
  const woodLight = useMemo(() => getPixelTexture('woodLight', { repeatX: 2, repeatY: 1 }), []);
  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const terracotta = useMemo(() => getPixelTexture('terracotta'), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Vertical posts */}
      {[
        [-1.35, 0.95, -0.25],
        [1.35, 0.95, -0.25],
        [-1.35, 0.95, 0.25],
        [1.35, 0.95, 0.25],
      ].map(([px, py, pz], i) => (
        <mesh key={i} position={[px, py, pz]} castShadow receiveShadow>
          <boxGeometry args={[0.09, 1.9, 0.09]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
      ))}

      {/* 3 horizontal shelves */}
      {[0.3, 1.05, 1.75].map((sy, idx) => (
        <mesh key={idx} position={[0, sy, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.06, 0.58]} />
          <meshStandardMaterial map={woodLight} roughness={0.85} />
        </mesh>
      ))}

      {/* Decorative terracotta pots & tools */}
      {variant === 'pots' && (
        <>
          <mesh position={[-0.85, 0.47, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.1, 0.26, 8]} />
            <meshStandardMaterial map={terracotta} roughness={0.85} />
          </mesh>
          <mesh position={[-0.48, 0.45, 0.05]} castShadow>
            <cylinderGeometry args={[0.12, 0.09, 0.22, 8]} />
            <meshStandardMaterial map={terracotta} roughness={0.85} />
          </mesh>
          <PixelFlower id={`${id}-pot-1`} species="lavender" position={[-0.85, 1.08, 0]} scale={0.78} decorative />
          <PixelFlower id={`${id}-pot-2`} species="daisy" position={[0.65, 1.08, 0]} scale={0.72} decorative />
          <mesh position={[0.65, 1.19, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.095, 0.22, 8]} />
            <meshStandardMaterial map={terracotta} roughness={0.85} />
          </mesh>
          <mesh position={[-0.2, 1.9, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.1, 0.24, 8]} />
            <meshStandardMaterial map={terracotta} roughness={0.85} />
          </mesh>
          <PixelFlower id={`${id}-pot-3`} species="tulip" position={[-0.2, 1.78, 0]} scale={0.75} decorative />
        </>
      )}

      {variant === 'tools' && (
        <>
          <Interactable
            id={`${id}-tools`}
            prompt="[E] Examinar herramientas"
            subtitle="Pala de mano y tijeras de podar"
            position={[0.2, 1.12, 0]}
            onInteract={() =>
              showNotice(
                'Herramientas de Jardinería',
                'Una pala de mano rústica, tijeras de poda y sobres de semillas listos para el cuidado diario.'
              )
            }
          >
            {/* Hand trowel */}
            <mesh position={[-0.18, 0.02, 0.05]} rotation={[Math.PI / 2, 0, 0.3]} castShadow>
              <cylinderGeometry args={[0.02, 0.02, 0.16, 6]} />
              <meshStandardMaterial color="#8c5832" roughness={0.8} />
            </mesh>
            <mesh position={[-0.24, 0.02, -0.06]} rotation={[Math.PI / 2, 0, 0.3]} castShadow>
              <boxGeometry args={[0.08, 0.14, 0.015]} />
              <meshStandardMaterial color="#8e9aa0" roughness={0.45} metalness={0.5} />
            </mesh>
            {/* Seed packets */}
            <mesh position={[0.25, 0.04, 0]} rotation={[0, -0.2, 0]} castShadow>
              <boxGeometry args={[0.14, 0.06, 0.18]} />
              <meshStandardMaterial color="#efe1c6" roughness={0.9} />
            </mesh>
            <mesh position={[0.42, 0.04, 0.04]} rotation={[0, 0.15, 0]} castShadow>
              <boxGeometry args={[0.14, 0.06, 0.18]} />
              <meshStandardMaterial color="#f2c6b4" roughness={0.9} />
            </mesh>
          </Interactable>

          <mesh position={[-0.85, 0.47, 0]} castShadow>
            <cylinderGeometry args={[0.15, 0.11, 0.26, 8]} />
            <meshStandardMaterial map={terracotta} roughness={0.85} />
          </mesh>
          <PixelFlower id={`${id}-tool-pot`} species="rose" position={[0.9, 1.78, 0]} scale={0.72} decorative />
          <mesh position={[0.9, 1.9, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.09, 0.22, 8]} />
            <meshStandardMaterial map={terracotta} roughness={0.85} />
          </mesh>
        </>
      )}
    </group>
  );
}
