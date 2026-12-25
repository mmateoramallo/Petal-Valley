import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  COLLECTION_POTS_CONFIG,
  FLOWER_SPECIES,
} from '../../constants/gameConfig.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';
import { getWoodenSignTexture } from '../materials/signTextures.js';
import { PixelFlower } from '../objects/PixelFlower.jsx';
import { ValleySkyHorizon } from './ValleySkyHorizon.jsx';

/**
 * Escena 3D del Jardín de Colección (`collection_garden`).
 * Zona botánica artesanal al sur del Jardín del Valle para cultivar las 8 especies
 * desbloqueables de la Fase 9 sin saturar el invernadero original.
 */
export function CollectionGardenScene() {
  const { scene } = useThree();
  const transitionToZone = useGameStore((s) => s.transitionToZone);
  const showNotice = useGameStore((s) => s.showNotice);
  const plants = useGardenStore((s) => s.plants);

  const grassTex = useMemo(() => getPixelTexture('grass', { repeatX: 20, repeatY: 20 }), []);
  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const woodLight = useMemo(() => getPixelTexture('woodLight', { repeatX: 2, repeatY: 1 }), []);
  const terracotta = useMemo(() => getPixelTexture('terracotta'), []);
  const signTex = useMemo(
    () => getWoodenSignTexture('Jardín de Colección', { fontSize: 42 }),
    []
  );
  const exitSignTex = useMemo(
    () => getWoodenSignTexture('← Jardín del Valle', { fontSize: 40 }),
    []
  );

  useEffect(() => {
    const prevBg = scene.background;
    scene.background = new THREE.Color('#b7dff2');
    return () => {
      scene.background = prevBg;
    };
  }, [scene]);

  return (
    <>
      <color attach="background" args={['#b7dff2']} />
      <fog attach="fog" args={['#c8e8f5', 22, 62]} />

      <ambientLight intensity={0.78} color="#fff6e6" />
      <hemisphereLight args={['#dff3ff', '#749c56', 0.65]} />
      <directionalLight
        position={[9, 15, 10]}
        intensity={1.15}
        color="#fff1d4"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <ValleySkyHorizon />

      {/* Ground meadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[52, 52]} />
        <meshStandardMaterial map={grassTex} roughness={0.96} />
      </mesh>

      {/* Stone cross-pathways */}
      {[
        [0, 5.4, 1.5, 1.0],
        [0, 3.8, 1.4, 1.0],
        [0, 2.2, 1.4, 1.0],
        [0, 0.4, 1.5, 1.1],
        [0, -1.4, 1.4, 1.0],
        [0, -3.2, 1.4, 1.0],
        [-1.6, -2.4, 1.2, 0.9],
        [1.6, -2.4, 1.2, 0.9],
        [-1.6, 2.0, 1.2, 0.9],
        [1.6, 2.0, 1.2, 0.9],
      ].map(([sx, sz, sw, sd], idx) => (
        <mesh key={idx} position={[sx, 0.02, sz]} receiveShadow>
          <boxGeometry args={[sw, 0.04, sd]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#d8d0c0' : '#ccc3b2'} roughness={0.95} />
        </mesh>
      ))}

      {/* Low wooden perimeter fences */}
      {[-6.5, -4.2, -1.9, 1.9, 4.2, 6.5].map((fx, idx) => (
        <group key={`fence-n-${idx}`} position={[fx, 0, -7.2]}>
          <mesh position={[0, 0.38, 0]} castShadow>
            <boxGeometry args={[0.14, 0.76, 0.14]} />
            <meshStandardMaterial map={woodBeam} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[2.2, 0.1, 0.08]} />
            <meshStandardMaterial map={woodLight} roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Raised wooden beds & ornamental tree planters */}
      {[
        { pos: [-3.95, 0, -2.4], size: [2.4, 0.42, 2.9] },
        { pos: [-3.95, 0, 2.2], size: [2.4, 0.42, 2.9] },
        { pos: [3.95, 0, -2.4], size: [2.4, 0.42, 2.9] },
        { pos: [3.95, 0, 1.4], size: [2.4, 0.42, 1.5] },
        { pos: [-2.2, 0, -5.3], size: [1.35, 0.45, 1.35] },
        { pos: [2.2, 0, -5.3], size: [1.35, 0.45, 1.35] },
      ].map((bed, idx) => (
        <group key={`col-bed-${idx}`} position={bed.pos}>
          <mesh position={[0, bed.size[1] / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={bed.size} />
            <meshStandardMaterial map={woodBeam} roughness={0.88} />
          </mesh>
          <mesh position={[0, bed.size[1] - 0.03, 0]} receiveShadow>
            <boxGeometry args={[bed.size[0] - 0.2, 0.08, bed.size[2] - 0.2]} />
            <meshStandardMaterial color="#4e3422" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* North Resting Bench & Botanical Signboard */}
      <group position={[0, 0, -5.75]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[1.8, 0.1, 0.56]} />
          <meshStandardMaterial map={woodLight} roughness={0.85} />
        </mesh>
        <mesh position={[-0.75, 0.22, 0]}>
          <boxGeometry args={[0.14, 0.44, 0.46]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        <mesh position={[0.75, 0.22, 0]}>
          <boxGeometry args={[0.14, 0.44, 0.46]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
      </group>

      <group position={[0, 0, -6.75]}>
        <mesh position={[-1.0, 0.9, 0]}>
          <boxGeometry args={[0.14, 1.8, 0.14]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        <mesh position={[1.0, 0.9, 0]}>
          <boxGeometry args={[0.14, 1.8, 0.14]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.55, 0]} castShadow>
          <boxGeometry args={[2.5, 0.55, 0.14]} />
          <meshStandardMaterial map={woodBeam} roughness={0.86} />
        </mesh>
        <mesh position={[0, 1.55, 0.08]}>
          <planeGeometry args={[2.34, 0.44]} />
          <meshStandardMaterial map={signTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
        </mesh>
      </group>

      {/* 16 Collection Stations (unlocked -> PixelFlower; locked -> ceramic reserved pot) */}
      {COLLECTION_POTS_CONFIG.map((pot) => {
        const plant = plants[pot.id];
        const info = FLOWER_SPECIES[pot.species];
        const bedY = 0.43;

        if (plant) {
          return (
            <group key={pot.id} position={[pot.position[0], bedY, pot.position[2]]}>
              <PixelFlower
                id={pot.id}
                species={pot.species}
                position={[0, 0, 0]}
                scale={pot.scale}
              />
            </group>
          );
        }

        return (
          <Interactable
            key={pot.id}
            id={`locked-${pot.id}`}
            prompt={`[E] Espacio reservado (${info?.shortName || pot.species})`}
            subtitle="Disponible en el Mercado Botánico de Amelia"
            position={[pot.position[0], bedY, pot.position[2]]}
            onInteract={() =>
              showNotice(
                info?.name || 'Nueva especie',
                `Adquiere sus semillas en el Mercado Botánico de Amelia para cultivar ${info?.shortName || 'esta variedad'} aquí.`,
                pot.species
              )
            }
          >
            <mesh position={[0, 0.12, 0]} castShadow>
              <cylinderGeometry args={[0.24, 0.19, 0.24, 10]} />
              <meshStandardMaterial map={terracotta} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.21, 0.21, 0.04, 10]} />
              <meshStandardMaterial color="#573a26" roughness={0.95} />
            </mesh>
          </Interactable>
        );
      })}

      {/* South Archway Exit back to Village Garden */}
      <group position={[0, 0, 7.0]}>
        <mesh position={[-1.05, 1.3, 0]} castShadow>
          <boxGeometry args={[0.18, 2.6, 0.18]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>
        <mesh position={[1.05, 1.3, 0]} castShadow>
          <boxGeometry args={[0.18, 2.6, 0.18]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>
        <mesh position={[0, 2.55, 0]} castShadow>
          <boxGeometry args={[2.5, 0.22, 0.28]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>
        <Interactable
          id="exit-collection"
          prompt="[E] Volver al Jardín del Valle"
          subtitle="Regresar a la plaza central"
          position={[0, 1.2, -0.2]}
          onInteract={() => {
            audioManager.playSfx('doorTransition');
            transitionToZone('village_garden', 'from_collection');
          }}
        >
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[1.9, 0.44, 0.1]} />
            <meshStandardMaterial map={woodLight} roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.85, -0.06]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.76, 0.36]} />
            <meshStandardMaterial map={exitSignTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
          </mesh>
        </Interactable>
      </group>
    </>
  );
}
