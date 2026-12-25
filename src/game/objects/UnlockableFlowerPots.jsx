import { useMemo, useState } from 'react';
import { UNLOCKABLE_POTS_CONFIG } from '../../constants/gameConfig.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { WaterSplashParticles } from '../effects/WaterSplashParticles.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';
import { PixelFlower } from './PixelFlower.jsx';

/**
 * Macetas cerámicas desbloqueables junto a la entrada soleada del invernadero 3D.
 * Aparecen automáticamente al adquirir Peonía Rosa o Hortensia Azul en el Mercado Botánico.
 */
export function UnlockableFlowerPots() {
  const unlockedSpecies = useProgressionStore((s) => s.unlockedSpecies);
  const terracotta = useMemo(() => getPixelTexture('terracotta'), []);
  const soil = useMemo(() => getPixelTexture('soil'), []);
  const [splashEvents, setSplashEvents] = useState([]);

  const visiblePots = UNLOCKABLE_POTS_CONFIG.filter((pot) =>
    (unlockedSpecies || []).includes(pot.species)
  );

  if (visiblePots.length === 0) return null;

  const triggerSplash = (pos) => {
    const key = `${Date.now()}-${Math.random()}`;
    setSplashEvents((prev) => [...prev.slice(-4), { key, pos }]);
  };

  return (
    <group>
      {visiblePots.map((pot) => (
        <group key={pot.id} position={pot.position}>
          {/* Glazed terracotta pot */}
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.3, 0.22, 0.48, 10]} />
            <meshStandardMaterial map={terracotta} roughness={0.84} />
          </mesh>
          {/* Decorative rim */}
          <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.33, 0.31, 0.08, 10]} />
            <meshStandardMaterial
              color={pot.species === 'peony' ? '#e8b4c2' : '#9eb8de'}
              roughness={0.65}
            />
          </mesh>
          {/* Potting soil disk */}
          <mesh position={[0, 0.47, 0]} receiveShadow>
            <cylinderGeometry args={[0.27, 0.27, 0.04, 10]} />
            <meshStandardMaterial map={soil} roughness={0.95} />
          </mesh>

          <PixelFlower
            id={pot.id}
            species={pot.species}
            position={[0, 0.49, 0]}
            scale={pot.scale}
            onWateredEffect={() => triggerSplash([pot.position[0], 0.72, pot.position[2]])}
          />
        </group>
      ))}

      {splashEvents.map((ev) => (
        <WaterSplashParticles
          key={ev.key}
          position={ev.pos}
          onComplete={() => setSplashEvents((prev) => prev.filter((item) => item.key !== ev.key))}
        />
      ))}
    </group>
  );
}
