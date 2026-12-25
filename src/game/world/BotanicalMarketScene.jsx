import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useGameStore } from '../../stores/useGameStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';
import { getWoodenSignTexture } from '../materials/signTextures.js';
import { AmeliaNPC3D } from '../objects/AmeliaNPC3D.jsx';
import { PixelFlower } from '../objects/PixelFlower.jsx';

/**
 * Escena 3D del interior independiente del Mercado Botánico de Amelia (`botanical_market`).
 * Tienda artesanal con mostrador, estanterías de semillas, herramientas, papelería,
 * cintas, iluminación cálida y Amelia físicamente presente detrás del mostrador.
 */
export function BotanicalMarketScene() {
  const { scene } = useThree();
  const transitionToZone = useGameStore((s) => s.transitionToZone);
  const openModal = useGameStore((s) => s.openModal);
  const getResolvedGraphics = useGameStore((s) => s.getResolvedGraphics);
  const profile = getResolvedGraphics();

  useEffect(() => {
    const prevBg = scene.background;
    scene.background = new THREE.Color('#e8dec8');
    return () => {
      scene.background = prevBg;
    };
  }, [scene]);

  const woodFloor = useMemo(() => getPixelTexture('woodFloor', { repeatX: 5, repeatY: 6 }), []);
  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const woodLight = useMemo(() => getPixelTexture('woodLight', { repeatX: 3, repeatY: 2 }), []);
  const rugTex = useMemo(() => getPixelTexture('rug', { repeatX: 1, repeatY: 2 }), []);
  const terracotta = useMemo(() => getPixelTexture('terracotta'), []);
  const glassTex = useMemo(() => getPixelTexture('glass', { repeatX: 2, repeatY: 1 }), []);
  const ameliaCounterSignTex = useMemo(
    () =>
      getWoodenSignTexture('Mercado de Amelia', {
        bgColor: '#fbf4e4',
        textColor: '#3b2414',
        accentColor: '#5d8752',
        fontSize: 44,
      }),
    []
  );

  return (
    <>
      <color attach="background" args={['#e8dec8']} />
      <hemisphereLight args={['#fff5dc', '#7d5a3b', 0.92]} position={[0, 6, 0]} />
      <ambientLight intensity={0.45} color="#fff2d6" />
      <pointLight position={[0, 2.9, -1.6]} intensity={2.4} distance={9} decay={2} color="#ffc982" />
      <pointLight position={[0, 2.8, 2.4]} intensity={1.7} distance={8} decay={2} color="#ffd79e" />
      {profile.shadows && (
        <directionalLight
          position={[4, 8, 5]}
          intensity={0.9}
          color="#fff1cf"
          castShadow
          shadow-mapSize-width={profile.shadowMapSize}
          shadow-mapSize-height={profile.shadowMapSize}
        />
      )}

      {/* Honey-oak wooden floor (9.4m x 10.2m) */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.4, 10.2]} />
        <meshStandardMaterial map={woodFloor} roughness={0.85} />
      </mesh>

      {/* Cozy woven runner rug along the shop center */}
      <mesh position={[0, 0.012, 1.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.2, 5.2]} />
        <meshStandardMaterial map={rugTex} roughness={0.94} />
      </mesh>

      {/* Walls: North, South, Left, Right + Timber Ceiling */}
      {/* North back wall (Z = -5.0) */}
      <group position={[0, 0, -5.0]}>
        <mesh position={[0, 1.8, 0]} receiveShadow>
          <boxGeometry args={[9.4, 3.6, 0.2]} />
          <meshStandardMaterial color="#efe3cc" roughness={0.9} />
        </mesh>
        {/* Lower timber wainscoting */}
        <mesh position={[0, 0.55, 0.06]}>
          <boxGeometry args={[9.4, 1.1, 0.14]} />
          <meshStandardMaterial map={woodLight} roughness={0.86} />
        </mesh>
        {/* Back sunlit multi-paned windows with timber frames, sills & sage curtains */}
        {[-2.3, 2.3].map((wx, i) => (
          <group key={i} position={[wx, 2.1, 0.14]}>
            <mesh>
              <boxGeometry args={[1.72, 1.42, 0.08]} />
              <meshStandardMaterial map={woodBeam} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <boxGeometry args={[1.52, 1.22, 0.04]} />
              <meshStandardMaterial color="#dff2fc" emissive="#fff5d6" emissiveIntensity={0.32} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0, 0.07]}>
              <boxGeometry args={[0.07, 1.22, 0.04]} />
              <meshStandardMaterial map={woodBeam} roughness={0.86} />
            </mesh>
            <mesh position={[0, 0, 0.07]}>
              <boxGeometry args={[1.52, 0.07, 0.04]} />
              <meshStandardMaterial map={woodBeam} roughness={0.86} />
            </mesh>
            <mesh position={[-0.62, 0, 0.06]}>
              <boxGeometry args={[0.28, 1.28, 0.05]} />
              <meshStandardMaterial color="#6d9163" roughness={0.88} />
            </mesh>
            <mesh position={[0.62, 0, 0.06]}>
              <boxGeometry args={[0.28, 1.28, 0.05]} />
              <meshStandardMaterial color="#6d9163" roughness={0.88} />
            </mesh>
            <mesh position={[0, -0.72, 0.08]} castShadow>
              <boxGeometry args={[1.82, 0.1, 0.2]} />
              <meshStandardMaterial map={woodLight} roughness={0.84} />
            </mesh>
          </group>
        ))}
        {/* Botanical framed print & wall shelf behind Amelia */}
        <mesh position={[0, 2.25, 0.12]}>
          <boxGeometry args={[1.38, 1.15, 0.06]} />
          <meshStandardMaterial map={woodBeam} roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.25, 0.16]}>
          <boxGeometry args={[1.16, 0.94, 0.02]} />
          <meshStandardMaterial color="#fbf4e4" roughness={0.9} />
        </mesh>
        <mesh position={[0, 2.22, 0.18]}>
          <boxGeometry args={[0.08, 0.48, 0.015]} />
          <meshStandardMaterial color="#5d8752" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.48, 0.18]}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshStandardMaterial color="#f2a4b8" roughness={0.75} />
        </mesh>
        {/* Back apothecary shelf with dried lavender jars */}
        <mesh position={[0, 1.28, 0.24]} castShadow>
          <boxGeometry args={[2.6, 0.08, 0.34]} />
          <meshStandardMaterial map={woodLight} roughness={0.84} />
        </mesh>
        {[-0.9, -0.45, 0.45, 0.9].map((jx, i) => (
          <mesh key={i} position={[jx, 1.44, 0.24]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.24, 8]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#d8b68c' : '#9b72cf'} roughness={0.72} />
          </mesh>
        ))}
      </group>

      {/* Left & Right walls (X = ±4.7) */}
      {[-4.7, 4.7].map((wx, i) => (
        <group key={i} position={[wx, 0, 0]}>
          <mesh position={[0, 1.8, 0]} receiveShadow>
            <boxGeometry args={[0.2, 3.6, 10.2]} />
            <meshStandardMaterial color="#f2e6cf" roughness={0.9} />
          </mesh>
          <mesh position={[i === 0 ? 0.06 : -0.06, 0.55, 0]}>
            <boxGeometry args={[0.14, 1.1, 10.2]} />
            <meshStandardMaterial map={woodLight} roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Ceiling & exposed wooden rafters */}
      <mesh position={[0, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.6, 10.4]} />
        <meshStandardMaterial color="#c99f70" roughness={0.92} />
      </mesh>
      {[-3.2, -1.0, 1.2, 3.4].map((rz, idx) => (
        <mesh key={idx} position={[0, 3.46, rz]}>
          <boxGeometry args={[9.4, 0.18, 0.2]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
      ))}

      {/* Warm hanging shop lanterns */}
      {[-1.5, 1.5].map((lx, idx) => (
        <group key={idx} position={[lx, 2.85, -1.6]}>
          <mesh position={[0, 0.35, 0]}>
            <boxGeometry args={[0.04, 0.7, 0.04]} />
            <meshStandardMaterial color="#4a3324" roughness={0.8} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.24, 0.28, 0.24]} />
            <meshStandardMaterial
              color="#ffe5a3"
              emissive="#ffba5c"
              emissiveIntensity={1.4}
              roughness={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* ============================================================
          CENTRAL ARTISAN COUNTER & EXHIBITED PRODUCTS (Z = -1.85)
          ============================================================ */}
      <group position={[0, 0, -1.85]}>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.7, 0.92, 0.82]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.95, 0.02]} castShadow receiveShadow>
          <boxGeometry args={[3.86, 0.09, 0.94]} />
          <meshStandardMaterial map={woodLight} roughness={0.82} />
        </mesh>
        {/* Small wooden counter plaque with Amelia's name */}
        <mesh position={[0, 0.62, 0.42]}>
          <planeGeometry args={[1.45, 0.34]} />
          <meshStandardMaterial
            map={ameliaCounterSignTex}
            roughness={0.88}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>

        {/* Exhibited Seed Packets: Peony & Hydrangea (left of counter) */}
        {[
          [-1.35, '#f2a4b8'],
          [-1.08, '#f2a4b8'],
          [-0.78, '#7da8e3'],
          [-0.52, '#7da8e3'],
        ].map(([sx, col], i) => (
          <group key={i} position={[sx, 1.09, 0.12]} rotation={[-0.22, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.19, 0.23, 0.035]} />
              <meshStandardMaterial color="#fdf5e6" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.02, 0.02]}>
              <boxGeometry args={[0.11, 0.11, 0.01]} />
              <meshStandardMaterial color={col} roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Exhibited Copper & Botanical Watering Cans (right of counter) */}
        <group position={[0.82, 1.12, 0.05]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.1, 0.12, 0.24, 8]} />
            <meshStandardMaterial color="#c97b49" roughness={0.38} metalness={0.5} />
          </mesh>
          <mesh position={[0.14, 0.04, 0]} rotation={[0, 0, -0.65]}>
            <cylinderGeometry args={[0.02, 0.032, 0.22, 6]} />
            <meshStandardMaterial color="#e8b44c" roughness={0.4} metalness={0.5} />
          </mesh>
        </group>
        <group position={[1.38, 1.13, 0.02]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.11, 0.13, 0.26, 8]} />
            <meshStandardMaterial color="#3f7a5c" roughness={0.48} metalness={0.25} />
          </mesh>
          <mesh position={[0.15, 0.05, 0]} rotation={[0, 0, -0.65]}>
            <cylinderGeometry args={[0.025, 0.036, 0.24, 6]} />
            <meshStandardMaterial color="#e5b84b" roughness={0.38} metalness={0.5} />
          </mesh>
        </group>

        {/* Exhibited Silk Ribbon Spools */}
        {[
          [0.28, '#8ab082'],
          [0.44, '#a88bd1'],
          [0.6, '#e8b948'],
        ].map(([rx, col], i) => (
          <mesh key={i} position={[rx, 1.04, 0.22]} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 0.1, 8]} />
            <meshStandardMaterial color={col} roughness={0.45} />
          </mesh>
        ))}
      </group>

      {/* AMELIA PHYSICALLY PRESENT BEHIND THE COUNTER (Grounded at y = 0.00) */}
      <AmeliaNPC3D position={[0, 0, -2.72]} />

      {/* ============================================================
          LEFT SHELF: SEEDS, POTS & LIVE PEONY / HYDRANGEA DISPLAYS
          ============================================================ */}
      <group position={[-4.05, 0, -0.1]}>
        <Interactable
          id="market-seeds-shelf"
          prompt="[E] Explorar catálogo del mercado"
          subtitle="Semillas, herramientas y papelería"
          onInteract={() => openModal('market')}
        >
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 1.9, 4.2]} />
            <meshStandardMaterial map={woodBeam} roughness={0.9} />
          </mesh>
          {[0.45, 1.05, 1.65].map((sy, idx) => (
            <mesh key={idx} position={[0.08, sy, 0]} castShadow>
              <boxGeometry args={[0.78, 0.07, 4.0]} />
              <meshStandardMaterial map={woodLight} roughness={0.85} />
            </mesh>
          ))}
        </Interactable>
        {/* Terracotta pots & showcase Peony + Hydrangea */}
        {[-1.3, -0.4, 0.5, 1.4].map((pz, idx) => (
          <group key={idx} position={[0.14, 1.72, pz]}>
            <mesh position={[0, 0.11, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.09, 0.22, 8]} />
              <meshStandardMaterial map={terracotta} roughness={0.85} />
            </mesh>
            <PixelFlower
              id={`mkt-shelf-fl-${idx}`}
              species={idx % 2 === 0 ? 'peony' : 'hydrangea'}
              position={[0, 0.22, 0]}
              scale={0.62}
              decorative
            />
          </group>
        ))}
      </group>

      {/* ============================================================
          RIGHT SHELF: STATIONERY PAPER ROLLS & RIBBONS DISPLAY
          ============================================================ */}
      <group position={[4.05, 0, -0.1]}>
        <Interactable
          id="market-stationery-shelf"
          prompt="[E] Explorar papelería y herramientas"
          subtitle="Envoltorios, cintas y regaderas"
          onInteract={() => openModal('market')}
        >
          <mesh position={[0, 0.95, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 1.9, 4.2]} />
            <meshStandardMaterial map={woodBeam} roughness={0.9} />
          </mesh>
          {/* Wrapping paper rolls (Vintage Floral, Celestial, Watercolor) */}
          {[
            [-1.4, '#f7ebd5'],
            [-1.1, '#2c3d63'],
            [-0.8, '#e8f0e4'],
            [-0.5, '#f2b8c6'],
            [0.6, '#8ab082'],
            [0.9, '#a88bd1'],
            [1.2, '#e8b948'],
          ].map(([pz, col], idx) => (
            <mesh key={idx} position={[-0.22, 1.32, pz]} rotation={[0, 0, 0.12]} castShadow>
              <cylinderGeometry args={[0.06, 0.06, 0.58, 8]} />
              <meshStandardMaterial color={col} roughness={0.72} />
            </mesh>
          ))}
        </Interactable>
      </group>

      {/* ============================================================
          SOUTH WALL & EXIT DOOR BACK TO VILLAGE GARDEN (Z = +5.0)
          ============================================================ */}
      <group position={[0, 0, 5.0]}>
        <mesh position={[-2.9, 1.8, 0]}>
          <boxGeometry args={[3.6, 3.6, 0.2]} />
          <meshStandardMaterial color="#efe3cc" roughness={0.9} />
        </mesh>
        <mesh position={[2.9, 1.8, 0]}>
          <boxGeometry args={[3.6, 3.6, 0.2]} />
          <meshStandardMaterial color="#efe3cc" roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.1, 0]}>
          <boxGeometry args={[2.4, 1.0, 0.2]} />
          <meshStandardMaterial color="#efe3cc" roughness={0.9} />
        </mesh>

        <Interactable
          id="exit-market"
          prompt="[E] Salir al jardín del valle"
          subtitle="Regresar a la plaza exterior"
          position={[0, 1.25, -0.05]}
          onInteract={() => {
            audioManager.playSfx('doorTransition');
            transitionToZone('village_garden', 'from_market');
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[1.9, 2.5, 0.14]} />
            <meshStandardMaterial map={woodBeam} roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.45, -0.05]}>
            <boxGeometry args={[1.45, 1.05, 0.06]} />
            <meshStandardMaterial map={glassTex} transparent opacity={0.55} roughness={0.18} />
          </mesh>
          <mesh position={[0.64, -0.1, -0.1]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#e5b14c" roughness={0.35} metalness={0.6} />
          </mesh>
        </Interactable>
      </group>
    </>
  );
}
