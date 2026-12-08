import { useMemo } from 'react';
import { useGameStore } from '../../stores/useGameStore.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';
import { PixelFlower } from './PixelFlower.jsx';

/**
 * Focal bouquet crafting table at the end of the central aisle (X=0, Z=-4.7).
 * Opens the Bouquet Studio modal on interaction.
 */
export function BouquetWorkbench({ position = [0, 0, -4.7] }) {
  const openModal = useGameStore((s) => s.openModal);
  const woodLight = useMemo(() => getPixelTexture('woodLight', { repeatX: 2, repeatY: 1 }), []);
  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const terracotta = useMemo(() => getPixelTexture('terracotta'), []);

  return (
    <group position={position}>
      <Interactable
        id="bouquet-workbench"
        prompt="[E] Preparar ramo"
        subtitle="Mesa de creación de ramos"
        onInteract={() => openModal('bouquet')}
      >
        <mesh position={[0, 0.88, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.5, 0.1, 1.05]} />
          <meshStandardMaterial map={woodLight} roughness={0.82} />
        </mesh>

        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.25, 0.06, 0.85]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>

        {[
          [-1.1, 0.43, -0.4],
          [1.1, 0.43, -0.4],
          [-1.1, 0.43, 0.4],
          [1.1, 0.43, 0.4],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow receiveShadow>
            <boxGeometry args={[0.12, 0.86, 0.12]} />
            <meshStandardMaterial map={woodBeam} roughness={0.9} />
          </mesh>
        ))}

        <mesh position={[-0.85, 0.99, -0.18]} rotation={[0, 0.15, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.48, 8]} />
          <meshStandardMaterial color="#f2b8c6" roughness={0.75} />
        </mesh>
        <mesh position={[-0.82, 0.99, 0.04]} rotation={[0, -0.1, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.48, 8]} />
          <meshStandardMaterial color="#d8bfa0" roughness={0.8} />
        </mesh>
        <mesh position={[-0.86, 1.08, -0.07]} rotation={[0, 0.05, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.46, 8]} />
          <meshStandardMaterial color="#9fc49e" roughness={0.78} />
        </mesh>

        <mesh position={[0.85, 0.99, 0.2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 0.12, 8]} />
          <meshStandardMaterial color="#f7f1e3" roughness={0.65} />
        </mesh>
        <mesh position={[0.66, 0.98, 0.25]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.1, 8]} />
          <meshStandardMaterial color="#e07a5f" roughness={0.65} />
        </mesh>

        <mesh position={[0, 0.935, 0.04]} receiveShadow>
          <boxGeometry args={[0.92, 0.015, 0.62]} />
          <meshStandardMaterial color="#7b9971" roughness={0.92} />
        </mesh>

        <mesh position={[0.88, 1.06, -0.22]} castShadow>
          <cylinderGeometry args={[0.1, 0.075, 0.26, 8]} />
          <meshStandardMaterial map={terracotta} roughness={0.85} />
        </mesh>
      </Interactable>

      <group position={[0.88, 1.15, -0.22]}>
        <PixelFlower
          id="workbench-sample-rose"
          species="rose"
          position={[-0.04, 0, 0.02]}
          scale={0.65}
          decorative
        />
        <PixelFlower
          id="workbench-sample-daisy"
          species="daisy"
          position={[0.05, 0, -0.03]}
          scale={0.6}
          decorative
        />
      </group>

      <group position={[0, 2.75, 0]}>
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[0.04, 1.1, 0.04]} />
          <meshStandardMaterial color="#3b281c" roughness={0.8} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.34, 0.28]} />
          <meshStandardMaterial color="#4a3324" roughness={0.7} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.2, 0.24, 0.2]} />
          <meshStandardMaterial
            color="#ffe5a3"
            emissive="#ffba5c"
            emissiveIntensity={1.6}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}
