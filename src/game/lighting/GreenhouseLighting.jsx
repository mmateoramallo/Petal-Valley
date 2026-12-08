import { useGameStore } from '../../stores/useGameStore.js';

export function GreenhouseLighting() {
  const graphicsProfile = useGameStore((s) => s.graphicsProfile);
  const getResolvedGraphics = useGameStore((s) => s.getResolvedGraphics);
  const profile = getResolvedGraphics(graphicsProfile);

  return (
    <>
      <color attach="background" args={['#b7dff2']} />
      <fog attach="fog" args={['#dfefe6', 18, Math.min(45, profile.farClip)]} />

      <hemisphereLight
        args={['#fff5dc', '#7a5c43', 0.85]}
        position={[0, 8, 0]}
      />

      <ambientLight intensity={0.35} color="#fff3e0" />

      <directionalLight
        position={[8, 12, 6]}
        intensity={1.65}
        color="#fff1cf"
        castShadow={profile.shadows}
        shadow-mapSize-width={profile.shadowMapSize}
        shadow-mapSize-height={profile.shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
      />

      <pointLight
        position={[0, 2.55, -4.6]}
        intensity={2.2}
        distance={6.5}
        decay={2}
        color="#ffbe73"
      />

      {profile.ambientEffects && (
        <pointLight
          position={[0, 2.6, 5.8]}
          intensity={1.3}
          distance={5.5}
          decay={2}
          color="#ffc987"
        />
      )}
    </>
  );
}
