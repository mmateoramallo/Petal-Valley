import { useMemo, useState } from 'react';
import { WaterSplashParticles } from '../effects/WaterSplashParticles.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';
import { PixelFlower } from './PixelFlower.jsx';

/**
 * Raised rustic wooden planter bed filled with soil and interactive flowers.
 */
export function PlanterBed({ id, position = [0, 0, 0], flowers = [] }) {
  const woodBeam = useMemo(() => getPixelTexture('woodBeam', { repeatX: 2, repeatY: 1 }), []);
  const soilTex = useMemo(() => getPixelTexture('soil', { repeatX: 3, repeatY: 3 }), []);

  const [burstState, setBurstState] = useState({ pos: null, key: 0 });

  const handleWateredEffect = (flowerLocalPos) => {
    setBurstState((prev) => ({
      pos: flowerLocalPos,
      key: prev.key + 1,
    }));
  };

  return (
    <group position={position}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.48, 1.9]} />
        <meshStandardMaterial map={woodBeam} roughness={0.9} />
      </mesh>

      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.08, 0.06, 1.98]} />
        <meshStandardMaterial map={woodBeam} roughness={0.88} />
      </mesh>

      <mesh position={[0, 0.515, 0]} receiveShadow>
        <boxGeometry args={[1.84, 0.04, 1.74]} />
        <meshStandardMaterial map={soilTex} roughness={0.95} />
      </mesh>

      {flowers.map((f, index) => (
        <PixelFlower
          key={f.id}
          id={f.id}
          species={f.species}
          position={[f.x, 0.52, f.z]}
          scale={f.scale ?? 1}
          rotationY={f.rotationY ?? index * 0.6}
          onWateredEffect={handleWateredEffect}
        />
      ))}

      <WaterSplashParticles
        burstPosition={burstState.pos}
        burstKey={burstState.key}
      />
    </group>
  );
}
