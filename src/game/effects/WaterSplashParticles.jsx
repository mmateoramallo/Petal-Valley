import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/useGameStore.js';

const dummy = new THREE.Object3D();

/**
 * Lightweight InstancedMesh water droplet burst triggered when watering a plant.
 * Respects the active graphics profile's maxParticles budget.
 */
export function WaterSplashParticles({ burstPosition, burstKey }) {
  const meshRef = useRef(null);
  const getResolvedGraphics = useGameStore((s) => s.getResolvedGraphics);
  const maxCount = Math.min(20, getResolvedGraphics().maxParticles);

  const particlesRef = useRef([]);
  const activeRef = useRef(false);
  const elapsedRef = useRef(0);

  const geometry = useMemo(() => new THREE.BoxGeometry(0.04, 0.06, 0.04), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#76c7f0',
        emissive: '#4fa8d6',
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.85,
      }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useEffect(() => {
    if (!burstKey || !burstPosition) return;
    const list = [];
    for (let i = 0; i < maxCount; i++) {
      const angle = (i / maxCount) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 0.5 + Math.random() * 0.9;
      list.push({
        x: burstPosition[0],
        y: burstPosition[1] + 0.55,
        z: burstPosition[2],
        vx: Math.cos(angle) * speed,
        vy: 1.1 + Math.random() * 1.1,
        vz: Math.sin(angle) * speed,
      });
    }
    particlesRef.current = list;
    elapsedRef.current = 0;
    activeRef.current = true;
  }, [burstKey, burstPosition, maxCount]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !activeRef.current) return;

    const dt = Math.min(delta, 0.05);
    elapsedRef.current += dt;

    if (elapsedRef.current > 0.85) {
      activeRef.current = false;
      for (let i = 0; i < maxCount; i++) {
        dummy.scale.set(0, 0, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      return;
    }

    const list = particlesRef.current;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      p.vy -= 5.5 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;

      const s = Math.max(0, 1 - elapsedRef.current / 0.85);
      dummy.position.set(p.x, Math.max(0.52, p.y), p.z);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, maxCount]}
      frustumCulled={false}
    />
  );
}
