import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/useGameStore.js';

/**
 * Cielo azul suave, colinas verdes lejanas del valle y nubes estilizadas livianas.
 * Garantiza explícitamente `scene.background` para evitar cualquier fondo blanco
 * al cambiar de escena en Three.js.
 */
export function ValleySkyHorizon({
  skyColor = '#8ec8ed',
  fogColor = '#cde5f0',
  farFog = 62,
}) {
  const { scene } = useThree();
  const cloudsRef = useRef(null);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);

  useEffect(() => {
    const prevBg = scene.background;
    scene.background = new THREE.Color(skyColor);
    return () => {
      scene.background = prevBg;
    };
  }, [scene, skyColor]);

  useFrame(({ clock }) => {
    if (!cloudsRef.current || reduceAnimations) return;
    cloudsRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.03) * 5;
  });

  const hills = [
    [-24, 0, -28, 18, 6.2, '#78ab63'],
    [0, 0, -32, 22, 7.6, '#6c9e58'],
    [26, 0, -26, 19, 6.5, '#7eb068'],
    [-30, 0, 4, 17, 5.4, '#73a65e'],
    [30, 0, 6, 18, 5.8, '#79ac64'],
    [-16, 0, 30, 20, 6.4, '#6e9e5a'],
    [18, 0, 29, 20, 6.0, '#78ab63'],
  ];

  const clouds = [
    [-16, 15, -22, 5.4],
    [4, 16.5, -25, 6.2],
    [19, 14.5, -18, 4.8],
    [-20, 14, 12, 5.0],
    [16, 15.5, 16, 5.6],
  ];

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[fogColor, 26, farFog]} />

      {/* Distant rolling green valley hills forming a warm natural horizon */}
      <group>
        {hills.map(([hx, hy, hz, hr, hh, col], i) => (
          <mesh key={i} position={[hx, hy - 0.5, hz]} scale={[1, hh / hr, 0.72]}>
            <sphereGeometry args={[hr, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color={col} roughness={1} flatShading />
          </mesh>
        ))}
      </group>

      {/* Stylized puffy clouds drifting across the valley sky */}
      <group ref={cloudsRef}>
        {clouds.map(([x, y, z, w], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh>
              <boxGeometry args={[w, 0.95, 2.2]} />
              <meshStandardMaterial color="#ffffff" roughness={1} />
            </mesh>
            <mesh position={[w * 0.22, 0.58, 0]}>
              <boxGeometry args={[w * 0.52, 0.78, 1.75]} />
              <meshStandardMaterial color="#fffbf2" roughness={1} />
            </mesh>
            <mesh position={[-w * 0.26, 0.35, 0.15]}>
              <boxGeometry args={[w * 0.38, 0.62, 1.55]} />
              <meshStandardMaterial color="#f7fbff" roughness={1} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}
