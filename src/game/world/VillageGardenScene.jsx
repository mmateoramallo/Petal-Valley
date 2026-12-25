import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../stores/useGameStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';
import { getWoodenSignTexture } from '../materials/signTextures.js';
import { PixelFlower } from '../objects/PixelFlower.jsx';
import { ValleyResidents3D } from '../objects/ValleyResidents3D.jsx';
import { ValleyTree } from '../objects/ValleyTrees.jsx';
import { ValleySkyHorizon } from './ValleySkyHorizon.jsx';

function GardenBench({ position = [0, 0, 0], rotationY = 0 }) {
  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const woodLight = useMemo(() => getPixelTexture('woodLight'), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.82, 0.09, 0.58]} />
        <meshStandardMaterial map={woodLight} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.84, -0.24]} rotation={[-0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.82, 0.34, 0.08]} />
        <meshStandardMaterial map={woodLight} roughness={0.85} />
      </mesh>
      {/* Armrests */}
      {[-0.86, 0.86].map((ax, i) => (
        <mesh key={i} position={[ax, 0.66, -0.02]} castShadow>
          <boxGeometry args={[0.1, 0.08, 0.56]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
      ))}
      {[
        [-0.76, 0.24, -0.18],
        [0.76, 0.24, -0.18],
        [-0.76, 0.24, 0.18],
        [0.76, 0.24, 0.18],
      ].map(([lx, ly, lz], i) => (
        <mesh key={i} position={[lx, ly, lz]} castShadow>
          <boxGeometry args={[0.1, 0.48, 0.1]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function PlazaFountain({ position = [0, 0, -0.2] }) {
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const getResolvedGraphics = useGameStore((s) => s.getResolvedGraphics);
  const waterRef = useRef(null);
  const rippleRef = useRef(null);
  const dropsRef = useRef(null);

  const allowAnim = !reduceAnimations && getResolvedGraphics().decorativeAnimations;

  useFrame(({ clock }) => {
    if (!allowAnim) return;
    const t = clock.getElapsedTime();
    if (waterRef.current) {
      waterRef.current.position.y = 0.64 + Math.sin(t * 2.6) * 0.014;
    }
    if (rippleRef.current) {
      const p = (t * 0.75) % 1;
      const s = 0.35 + p * 0.82;
      rippleRef.current.scale.set(s, s, 1);
      rippleRef.current.material.opacity = (1 - p) * 0.65;
    }
    if (dropsRef.current) {
      dropsRef.current.children.forEach((child, idx) => {
        const phase = (t * 1.45 + idx * 0.16) % 1;
        const angle = (idx / 8) * Math.PI * 2;
        const radius = 0.14 + phase * 0.62;
        child.position.set(
          Math.cos(angle) * radius,
          1.58 + Math.sin(phase * Math.PI) * 0.36 - phase * 0.92,
          Math.sin(angle) * radius
        );
        const s = 1 - phase * 0.45;
        child.scale.set(s, s, s);
      });
    }
  });

  return (
    <group position={position}>
      {/* Stepped octagonal stone base */}
      <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.64, 1.72, 0.18, 8]} />
        <meshStandardMaterial color="#b8b0a2" roughness={0.94} />
      </mesh>
      {/* Main carved stone basin wall */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.38, 1.48, 0.56, 8]} />
        <meshStandardMaterial color="#cfc7b9" roughness={0.9} />
      </mesh>
      {/* Carved stone coping rim */}
      <mesh position={[0, 0.74, 0]} castShadow>
        <cylinderGeometry args={[1.46, 1.42, 0.12, 8]} />
        <meshStandardMaterial color="#e2dbd0" roughness={0.86} />
      </mesh>
      {/* Turquoise sunlit water pool */}
      <mesh ref={waterRef} position={[0, 0.64, 0]}>
        <cylinderGeometry args={[1.2, 1.2, 0.1, 8]} />
        <meshStandardMaterial
          color="#5ec2de"
          emissive="#25677d"
          emissiveIntensity={0.22}
          roughness={0.18}
          metalness={0.12}
        />
      </mesh>
      {/* Expanding water ripple ring */}
      <mesh ref={rippleRef} position={[0, 0.71, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.85, 0.95, 16]} />
        <meshStandardMaterial color="#dcf8ff" transparent opacity={0.5} roughness={0.2} />
      </mesh>
      {/* Tiered stone pedestal & upper bowl */}
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.36, 0.88, 8]} />
        <meshStandardMaterial color="#c9c1b4" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.54, 0.26, 0.2, 8]} />
        <meshStandardMaterial color="#e2dbd0" roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.62, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.04, 8]} />
        <meshStandardMaterial color="#7dd7f0" roughness={0.18} />
      </mesh>
      {/* Finial spout */}
      <mesh position={[0, 1.76, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.14, 0.28, 8]} />
        <meshStandardMaterial color="#cfc7b9" roughness={0.88} />
      </mesh>
      {/* Animated water arc droplets */}
      {allowAnim && (
        <group ref={dropsRef}>
          {Array.from({ length: 8 }).map((_, idx) => (
            <mesh key={idx}>
              <boxGeometry args={[0.075, 0.075, 0.075]} />
              <meshStandardMaterial color="#d4f6ff" roughness={0.2} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function GardenButterflies() {
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const getResolvedGraphics = useGameStore((s) => s.getResolvedGraphics);
  const groupRef = useRef(null);

  const allow = !reduceAnimations && getResolvedGraphics().ambientEffects;

  useFrame(({ clock }) => {
    if (!allow || !groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((b, idx) => {
      const a = t * (0.55 + idx * 0.12) + idx * 1.9;
      b.position.x = Math.cos(a) * (3.2 + idx * 1.1);
      b.position.z = -1.2 + Math.sin(a * 1.2) * (2.6 + idx * 0.6);
      b.position.y = 1.25 + Math.sin(t * 3.5 + idx) * 0.25;
      b.rotation.y = -a;
    });
  });

  if (!allow) return null;

  const colors = ['#ffe57f', '#ffd1dc', '#fff8e7', '#b8e0ff'];
  return (
    <group ref={groupRef}>
      {colors.map((c, idx) => (
        <group key={idx}>
          <mesh position={[-0.07, 0, 0]} rotation={[0, 0, 0.35]}>
            <boxGeometry args={[0.12, 0.02, 0.14]} />
            <meshStandardMaterial color={c} roughness={0.6} />
          </mesh>
          <mesh position={[0.07, 0, 0]} rotation={[0, 0, -0.35]}>
            <boxGeometry args={[0.12, 0.02, 0.14]} />
            <meshStandardMaterial color={c} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Escena 3D rediseñada del Jardín Exterior y Plaza de Petal Valley (`village_garden`).
 * Usa Fragment raíz (`<>`) para garantizar `scene.background` azul cielo y niebla correcta.
 */
export function VillageGardenScene() {
  const transitionToZone = useGameStore((s) => s.transitionToZone);
  const showNotice = useGameStore((s) => s.showNotice);
  const getResolvedGraphics = useGameStore((s) => s.getResolvedGraphics);
  const profile = getResolvedGraphics();

  const grassTex = useMemo(() => getPixelTexture('grass', { repeatX: 28, repeatY: 28 }), []);
  const woodBeam = useMemo(() => getPixelTexture('woodBeam'), []);
  const woodLight = useMemo(() => getPixelTexture('woodLight', { repeatX: 2, repeatY: 1 }), []);
  const glassTex = useMemo(() => getPixelTexture('glass', { repeatX: 3, repeatY: 2 }), []);
  const terracotta = useMemo(() => getPixelTexture('terracotta'), []);

  const greenhouseSignTex = useMemo(
    () => getWoodenSignTexture('Petal Valley', { fontSize: 54 }),
    []
  );
  const marketSignTex = useMemo(
    () => getWoodenSignTexture('Mercado Botánico', { fontSize: 48 }),
    []
  );
  const leftArrowTex = useMemo(
    () =>
      getWoodenSignTexture('← Invernadero', {
        bgColor: '#e8cfa6',
        textColor: '#3b2414',
        accentColor: '#7a4f31',
        fontSize: 46,
      }),
    []
  );
  const rightArrowTex = useMemo(
    () =>
      getWoodenSignTexture('Mercado Botánico →', {
        bgColor: '#edd7b2',
        textColor: '#3b2414',
        accentColor: '#5d8752',
        fontSize: 40,
      }),
    []
  );
  const collectionGateTex = useMemo(
    () =>
      getWoodenSignTexture('Jardín de Colección ↓', {
        bgColor: '#e9dec8',
        textColor: '#3b2414',
        accentColor: '#5d8752',
        fontSize: 38,
      }),
    []
  );

  const stoneSteps = [
    [-4.4, -5.5, 1.55, 0.88],
    [-4.0, -4.4, 1.42, 0.85],
    [-3.1, -3.4, 1.38, 0.85],
    [-2.0, -2.5, 1.38, 0.85],
    [4.6, -5.3, 1.55, 0.88],
    [4.1, -4.2, 1.42, 0.85],
    [3.1, -3.2, 1.38, 0.85],
    [2.0, -2.4, 1.38, 0.85],
    [0, 2.2, 1.62, 0.92],
    [-0.1, 3.4, 1.52, 0.9],
    [0.12, 4.6, 1.52, 0.9],
    [0, 5.8, 1.52, 0.9],
    [0, 7.0, 1.52, 0.9],
    [-2.5, 0.4, 1.32, 0.85],
    [2.5, 0.4, 1.32, 0.85],
  ];

  return (
    <>
      <ValleySkyHorizon
        skyColor="#8ec8ed"
        fogColor="#cde5f0"
        farFog={Math.max(46, Math.min(72, profile.farClip + 14))}
      />

      <hemisphereLight args={['#fff6df', '#628a49', 0.95]} position={[0, 12, 0]} />
      <ambientLight intensity={0.36} color="#fff4e0" />
      <directionalLight
        position={[10, 15, 9]}
        intensity={1.72}
        color="#fff1cf"
        castShadow={profile.shadows}
        shadow-mapSize-width={profile.shadowMapSize}
        shadow-mapSize-height={profile.shadowMapSize}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        shadow-bias={-0.0005}
      />

      {/* Sunlit Meadow Ground */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[76, 76]} />
        <meshStandardMaterial map={grassTex} roughness={0.98} />
      </mesh>

      {/* Circular Stone Plaza */}
      <mesh position={[0, 0.015, -0.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.45, 16]} />
        <meshStandardMaterial color="#d8d0c0" roughness={0.94} />
      </mesh>
      <mesh position={[0, 0.02, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.22, 3.48, 16]} />
        <meshStandardMaterial color="#b9ae9a" roughness={0.95} />
      </mesh>

      {/* Stone Stepping Paths */}
      {stoneSteps.map(([sx, sz, sw, sd], i) => (
        <mesh key={i} position={[sx, 0.02, sz]} receiveShadow>
          <boxGeometry args={[sw, 0.04, sd]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#dbd3c5' : '#cfc6b6'} roughness={0.95} />
        </mesh>
      ))}

      {/* ============================================================
          BUILDING 1: REDESIGNED GREENHOUSE EXTERIOR (North-West, X=-4.4)
          Solid stone plinth, warm interior foliage backdrop behind tinted
          multi-pane glass, structural mullions, lanterns & Petal Valley sign!
          ============================================================ */}
      <group position={[-4.4, 0, -8.3]}>
        {/* Carved stone foundation plinth */}
        <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.7, 0.32, 4.1]} />
          <meshStandardMaterial color="#b5ada0" roughness={0.94} />
        </mesh>
        {/* Warm wooden wainscoting base */}
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.5, 0.86, 3.9]} />
          <meshStandardMaterial map={woodLight} roughness={0.86} />
        </mesh>
        {/* Window sill trim */}
        <mesh position={[0, 1.18, 0.04]} castShadow>
          <boxGeometry args={[7.64, 0.1, 4.02]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>

        {/* Warm cozy interior depth silhouette behind the glass (so it never looks hollow!) */}
        <mesh position={[0, 2.2, -0.35]}>
          <boxGeometry args={[6.8, 2.0, 2.8]} />
          <meshStandardMaterial color="#587c52" roughness={0.95} />
        </mesh>
        <mesh position={[-2.2, 1.7, 0.85]}>
          <dodecahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial color="#6ea858" roughness={0.9} flatShading />
        </mesh>
        <mesh position={[2.2, 1.7, 0.85]}>
          <dodecahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial color="#6ea858" roughness={0.9} flatShading />
        </mesh>

        {/* Tinted multi-pane glass enclosure (proper depthWrite=false) */}
        <mesh position={[0, 2.22, 0]}>
          <boxGeometry args={[7.35, 2.05, 3.78]} />
          <meshStandardMaterial
            map={glassTex}
            color="#d4f1fc"
            transparent
            opacity={0.62}
            depthWrite={false}
            roughness={0.14}
            metalness={0.08}
          />
        </mesh>

        {/* Structural Timber Pillars & Horizontal Mullion Bars */}
        {[-3.68, -2.4, -1.16, 1.16, 2.4, 3.68].map((px, i) => (
          <mesh key={i} position={[px, 1.72, 1.9]} castShadow>
            <boxGeometry args={[i === 0 || i === 5 ? 0.26 : 0.14, 3.25, 0.2]} />
            <meshStandardMaterial map={woodBeam} roughness={0.9} />
          </mesh>
        ))}
        {/* Horizontal transoms & top eave beam */}
        <mesh position={[0, 2.25, 1.92]} castShadow>
          <boxGeometry args={[7.6, 0.1, 0.16]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.28, 1.92]} castShadow>
          <boxGeometry args={[7.8, 0.22, 0.24]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>

        {/* Pitched Glass Roof with Exposed Timber Rafters & Ridge Cap */}
        <mesh position={[-1.92, 3.92, 0]} rotation={[0, 0, 0.34]} castShadow>
          <boxGeometry args={[4.25, 0.12, 4.15]} />
          <meshStandardMaterial
            map={glassTex}
            color="#c7ecfa"
            transparent
            opacity={0.68}
            depthWrite={false}
            roughness={0.14}
          />
        </mesh>
        <mesh position={[1.92, 3.92, 0]} rotation={[0, 0, -0.34]} castShadow>
          <boxGeometry args={[4.25, 0.12, 4.15]} />
          <meshStandardMaterial
            map={glassTex}
            color="#c7ecfa"
            transparent
            opacity={0.68}
            depthWrite={false}
            roughness={0.14}
          />
        </mesh>
        {[-1.9, 0, 1.9].map((rz, idx) => (
          <group key={idx} position={[0, 0, rz]}>
            <mesh position={[-1.92, 3.95, 0]} rotation={[0, 0, 0.34]} castShadow>
              <boxGeometry args={[4.3, 0.16, 0.16]} />
              <meshStandardMaterial map={woodBeam} roughness={0.9} />
            </mesh>
            <mesh position={[1.92, 3.95, 0]} rotation={[0, 0, -0.34]} castShadow>
              <boxGeometry args={[4.3, 0.16, 0.16]} />
              <meshStandardMaterial map={woodBeam} roughness={0.9} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 4.65, 0]} castShadow>
          <boxGeometry args={[0.28, 0.28, 4.3]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>

        {/* "Petal Valley" Wooden Signboard above Entrance (Real Legible Text) */}
        <mesh position={[0, 3.0, 2.08]} castShadow>
          <boxGeometry args={[2.55, 0.52, 0.1]} />
          <meshStandardMaterial map={woodBeam} roughness={0.86} />
        </mesh>
        <mesh position={[0, 3.0, 2.14]}>
          <planeGeometry args={[2.42, 0.44]} />
          <meshStandardMaterial map={greenhouseSignTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
        </mesh>

        {/* Warm Brass Entrance Lanterns flanking the door */}
        {[-1.36, 1.36].map((lx, i) => (
          <group key={i} position={[lx, 2.25, 2.08]}>
            <mesh>
              <boxGeometry args={[0.16, 0.24, 0.16]} />
              <meshStandardMaterial color="#4a3324" roughness={0.7} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.11, 0.16, 0.18]} />
              <meshStandardMaterial color="#ffe5a3" emissive="#ffba5c" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}

        {/* Lush Hanging Ivy & Window Flower Boxes */}
        {[-3.4, 3.4].map((ix, i) => (
          <group key={i} position={[ix, 3.0, 2.02]}>
            <mesh>
              <dodecahedronGeometry args={[0.32, 0]} />
              <meshStandardMaterial color="#4e853f" roughness={0.9} flatShading />
            </mesh>
            <mesh position={[0, -0.32, 0.02]}>
              <dodecahedronGeometry args={[0.22, 0]} />
              <meshStandardMaterial color="#67a153" roughness={0.9} flatShading />
            </mesh>
          </group>
        ))}

        {[-2.42, 2.42].map((fx, i) => (
          <mesh key={i} position={[fx, 1.18, 2.1]} castShadow>
            <boxGeometry args={[1.8, 0.3, 0.36]} />
            <meshStandardMaterial map={woodBeam} roughness={0.9} />
          </mesh>
        ))}
        <PixelFlower id="ext-gh-fl1" species="rose" position={[-2.8, 1.32, 2.1]} scale={0.72} decorative />
        <PixelFlower id="ext-gh-fl2" species="daisy" position={[-2.1, 1.32, 2.1]} scale={0.68} decorative />
        <PixelFlower id="ext-gh-fl3" species="tulip" position={[2.1, 1.32, 2.1]} scale={0.72} decorative />
        <PixelFlower id="ext-gh-fl4" species="sunflower" position={[2.8, 1.32, 2.1]} scale={0.74} decorative />

        {/* Interactive Paneled Double Door into Greenhouse */}
        <Interactable
          id="enter-greenhouse"
          prompt="[E] Entrar al Invernadero"
          subtitle="Tu florería y jardín interior"
          position={[0, 1.25, 1.98]}
          onInteract={() => {
            audioManager.playSfx('doorTransition');
            transitionToZone('greenhouse', 'from_garden');
          }}
        >
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[2.1, 2.48, 0.16]} />
            <meshStandardMaterial map={woodBeam} roughness={0.86} />
          </mesh>
          <mesh position={[-0.48, 0.42, 0.06]}>
            <boxGeometry args={[0.74, 1.05, 0.06]} />
            <meshStandardMaterial color="#dff5fd" emissive="#fff3cc" emissiveIntensity={0.18} roughness={0.2} />
          </mesh>
          <mesh position={[0.48, 0.42, 0.06]}>
            <boxGeometry args={[0.74, 1.05, 0.06]} />
            <meshStandardMaterial color="#dff5fd" emissive="#fff3cc" emissiveIntensity={0.18} roughness={0.2} />
          </mesh>
          <mesh position={[0.65, -0.1, 0.12]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#e5b14c" roughness={0.35} metalness={0.6} />
          </mesh>
        </Interactable>
      </group>

      {/* ============================================================
          BUILDING 2: REDESIGNED BOTANICAL MARKET EXTERIOR (NE, X=+4.6)
          ============================================================ */}
      <group position={[4.6, 0, -8.1]}>
        {/* Stone plinth & warm timber shop body */}
        <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.3, 4.1]} />
          <meshStandardMaterial color="#b5ada0" roughness={0.94} />
        </mesh>
        <mesh position={[0, 1.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.15, 2.85, 3.85]} />
          <meshStandardMaterial map={woodLight} roughness={0.86} />
        </mesh>
        {/* Corner & decorative half-timber beams */}
        {[-3.05, -1.05, 1.05, 3.05].map((px, i) => (
          <mesh key={i} position={[px, 1.62, 1.94]} castShadow>
            <boxGeometry args={[0.2, 2.95, 0.18]} />
            <meshStandardMaterial map={woodBeam} roughness={0.9} />
          </mesh>
        ))}
        {/* Pitched Sage-Green Roof with timber eaves */}
        <mesh position={[-1.7, 3.72, 0]} rotation={[0, 0, 0.38]} castShadow>
          <boxGeometry args={[3.95, 0.2, 4.4]} />
          <meshStandardMaterial color="#4e7845" roughness={0.88} />
        </mesh>
        <mesh position={[1.7, 3.72, 0]} rotation={[0, 0, -0.38]} castShadow>
          <boxGeometry args={[3.95, 0.2, 4.4]} />
          <meshStandardMaterial color="#4e7845" roughness={0.88} />
        </mesh>
        <mesh position={[0, 4.48, 0]} castShadow>
          <boxGeometry args={[0.3, 0.3, 4.5]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        {/* Striped Sage & Cream Artisanal Awning */}
        <group position={[0, 2.58, 2.34]} rotation={[0.28, 0, 0]}>
          {[-2.0, -1.2, -0.4, 0.4, 1.2, 2.0].map((ax, idx) => (
            <mesh key={idx} position={[ax, 0, 0]} castShadow>
              <boxGeometry args={[0.8, 0.08, 1.15]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#5d8752' : '#f7eed9'} roughness={0.85} />
            </mesh>
          ))}
        </group>
        {/* Framed "Mercado Botánico" Shop Signboard (Real Legible Text) */}
        <mesh position={[0, 3.24, 2.04]} castShadow>
          <boxGeometry args={[2.9, 0.56, 0.12]} />
          <meshStandardMaterial map={woodBeam} roughness={0.86} />
        </mesh>
        <mesh position={[0, 3.24, 2.11]}>
          <planeGeometry args={[2.76, 0.46]} />
          <meshStandardMaterial map={marketSignTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
        </mesh>
        {/* Multi-paned Warm Shop Windows with Curtains & Flower Boxes */}
        {[-2.02, 2.02].map((wx, i) => (
          <group key={i} position={[wx, 1.62, 1.98]}>
            <mesh>
              <boxGeometry args={[1.38, 1.15, 0.1]} />
              <meshStandardMaterial map={woodBeam} roughness={0.88} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <boxGeometry args={[1.18, 0.96, 0.05]} />
              <meshStandardMaterial color="#fff1c7" emissive="#ffd98a" emissiveIntensity={0.28} roughness={0.25} />
            </mesh>
            {/* Window crossbars & curtains */}
            <mesh position={[0, 0, 0.07]}>
              <boxGeometry args={[0.06, 0.96, 0.04]} />
              <meshStandardMaterial map={woodBeam} roughness={0.88} />
            </mesh>
            <mesh position={[0, 0, 0.07]}>
              <boxGeometry args={[1.18, 0.06, 0.04]} />
              <meshStandardMaterial map={woodBeam} roughness={0.88} />
            </mesh>
            <mesh position={[-0.46, 0, 0.06]}>
              <boxGeometry args={[0.22, 0.94, 0.04]} />
              <meshStandardMaterial color="#6d9163" roughness={0.88} />
            </mesh>
            <mesh position={[0.46, 0, 0.06]}>
              <boxGeometry args={[0.22, 0.94, 0.04]} />
              <meshStandardMaterial color="#6d9163" roughness={0.88} />
            </mesh>
            <mesh position={[0, -0.64, 0.14]} castShadow>
              <boxGeometry args={[1.45, 0.2, 0.3]} />
              <meshStandardMaterial map={woodBeam} roughness={0.9} />
            </mesh>
          </group>
        ))}

        {/* Flanking Peony & Hydrangea Terracotta Pots */}
        {[-1.32, 1.32].map((px, i) => (
          <group key={i} position={[px, 0, 2.22]}>
            <mesh position={[0, 0.22, 0]} castShadow>
              <cylinderGeometry args={[0.22, 0.16, 0.44, 8]} />
              <meshStandardMaterial map={terracotta} roughness={0.86} />
            </mesh>
            <PixelFlower
              id={`ext-mkt-pot-${i}`}
              species={i === 0 ? 'peony' : 'hydrangea'}
              position={[0, 0.42, 0]}
              scale={0.76}
              decorative
            />
          </group>
        ))}

        {/* Interactive Market Shop Door */}
        <Interactable
          id="enter-market"
          prompt="[E] Entrar al Mercado Botánico"
          subtitle="Tienda artesanal de Amelia"
          position={[0, 1.24, 1.98]}
          onInteract={() => {
            audioManager.playSfx('shopBell');
            transitionToZone('botanical_market', 'from_garden');
          }}
        >
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[1.52, 2.38, 0.16]} />
            <meshStandardMaterial color="#6e4527" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.42, 0.05]}>
            <boxGeometry args={[1.08, 0.96, 0.08]} />
            <meshStandardMaterial color="#fff1cc" emissive="#ffd98a" emissiveIntensity={0.22} roughness={0.25} />
          </mesh>
          <mesh position={[0.5, -0.1, 0.11]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#e5b14c" roughness={0.35} metalness={0.6} />
          </mesh>
        </Interactable>
      </group>

      {/* Central Multi-Tiered Stone Fountain */}
      <PlazaFountain position={[0, 0, -0.2]} />

      {/* Artisanal Garden Benches */}
      <GardenBench position={[-4.2, 0, 0.6]} rotationY={Math.PI / 2} />
      <GardenBench position={[4.2, 0, 0.6]} rotationY={-Math.PI / 2} />

      {/* Directional Wooden Signpost with Real Inscribed Planks */}
      <group position={[-0.2, 0, -3.4]}>
        <Interactable
          id="garden-signpost"
          prompt="[E] Leer cartel del jardín"
          subtitle="← Invernadero · Mercado Botánico →"
          onInteract={() =>
            showNotice(
              'Plaza de Petal Valley',
              '← Invernadero (a la izquierda) · Mercado Botánico → (a la derecha).'
            )
          }
        >
          <mesh position={[0, 0.9, 0]} castShadow>
            <boxGeometry args={[0.14, 1.8, 0.14]} />
            <meshStandardMaterial map={woodBeam} roughness={0.9} />
          </mesh>
          {/* Left plank: ← Invernadero */}
          <group position={[-0.48, 1.54, 0.02]} rotation={[0, 0.12, 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.08, 0.28, 0.07]} />
              <meshStandardMaterial map={woodLight} roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[1.02, 0.24]} />
              <meshStandardMaterial map={leftArrowTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.02, 0.24]} />
              <meshStandardMaterial map={leftArrowTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
          </group>
          {/* Right plank: Mercado Botánico → */}
          <group position={[0.54, 1.2, 0.02]} rotation={[0, -0.12, 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.22, 0.28, 0.07]} />
              <meshStandardMaterial map={woodLight} roughness={0.85} />
            </mesh>
            <mesh position={[0, 0, 0.04]}>
              <planeGeometry args={[1.16, 0.24]} />
              <meshStandardMaterial map={rightArrowTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
            <mesh position={[0, 0, -0.04]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[1.16, 0.24]} />
              <meshStandardMaterial map={rightArrowTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
            </mesh>
          </group>
        </Interactable>
      </group>

      {/* Rustic Perimeter Split-Rail Wooden Fences */}
      {[
        [-11.8, 0, 0, 0.16, 0.85, 20.5],
        [11.8, 0, 0, 0.16, 0.85, 20.5],
        [-6.4, 0, 10.3, 10.8, 0.85, 0.16],
        [6.4, 0, 10.3, 10.8, 0.85, 0.16],
      ].map(([fx, fy, fz, fw, fh, fd], idx) => (
        <mesh key={idx} position={[fx, fy + 0.45, fz]} castShadow>
          <boxGeometry args={[fw, fh, fd]} />
          <meshStandardMaterial map={woodBeam} roughness={0.92} />
        </mesh>
      ))}

      {/* Lush Rounded Bushes & Natural Wildflower Clusters */}
      {[
        [-7.5, 0, -5.2, 'rose'],
        [-1.1, 0, -5.8, 'daisy'],
        [1.1, 0, -5.8, 'tulip'],
        [8.4, 0, -5.2, 'peony'],
        [-6.4, 0, 4.2, 'lavender'],
        [6.4, 0, 4.2, 'hydrangea'],
        [-3.2, 0, 7.2, 'sunflower'],
        [3.2, 0, 7.2, 'chrysanthemum'],
      ].map(([bx, by, bz, sp], idx) => (
        <group key={idx} position={[bx, by, bz]}>
          <mesh position={[0, 0.34, 0]} castShadow>
            <dodecahedronGeometry args={[0.56, 1]} />
            <meshStandardMaterial color="#4a803c" roughness={0.92} flatShading />
          </mesh>
          <mesh position={[-0.36, 0.24, 0.2]} castShadow>
            <dodecahedronGeometry args={[0.38, 1]} />
            <meshStandardMaterial color="#619950" roughness={0.9} flatShading />
          </mesh>
          <PixelFlower
            id={`garden-bush-fl-${idx}`}
            species={sp}
            position={[0.55, 0, 0.35]}
            scale={0.78}
            decorative
          />
        </group>
      ))}

      {/* Scattered Natural Daisies & Meadow Wildflowers */}
      {[
        [-6.2, 0, -2.4, 'daisy'],
        [-7.8, 0, 2.2, 'daisy'],
        [6.6, 0, -2.2, 'daisy'],
        [7.4, 0, 2.4, 'chrysanthemum'],
        [-2.2, 0, 4.8, 'daisy'],
        [2.4, 0, 5.2, 'lavender'],
      ].map(([wx, wy, wz, sp], idx) => (
        <PixelFlower
          key={idx}
          id={`meadow-wild-${idx}`}
          species={sp}
          position={[wx, wy, wz]}
          scale={0.62}
          decorative
        />
      ))}

      {/* Lush 3-Variant Perimeter Meadow Trees */}
      <ValleyTree position={[-9.6, 0, 6.8]} scale={1.08} variant="lush" />
      <ValleyTree position={[9.6, 0, 6.8]} scale={1.05} variant="blossom" />
      <ValleyTree position={[-9.8, 0, -1.0]} scale={1.12} variant="lush" />
      <ValleyTree position={[9.8, 0, -1.0]} scale={1.04} variant="garden" />
      <ValleyTree position={[-11.0, 0, -7.8]} scale={1.18} variant="blossom" />
      <ValleyTree position={[10.8, 0, -7.5]} scale={1.15} variant="lush" />
      <ValleyTree position={[-6.0, 0, 12.2]} scale={1.12} variant="garden" />
      <ValleyTree position={[6.0, 0, 12.2]} scale={1.15} variant="lush" />

      <GardenButterflies />
      <ValleyResidents3D zoneId="village_garden" />

      {/* South Wooden Archway Portal to Collection Garden */}
      <group position={[0, 0, 9.2]}>
        <mesh position={[-1.1, 1.3, 0]} castShadow>
          <boxGeometry args={[0.18, 2.6, 0.18]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>
        <mesh position={[1.1, 1.3, 0]} castShadow>
          <boxGeometry args={[0.18, 2.6, 0.18]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>
        <mesh position={[0, 2.55, 0]} castShadow>
          <boxGeometry args={[2.6, 0.22, 0.28]} />
          <meshStandardMaterial map={woodBeam} roughness={0.88} />
        </mesh>
        <Interactable
          id="enter-collection"
          prompt="[E] Entrar al Jardín de Colección"
          subtitle="Cultivos especiales y cerezos ornamentales"
          position={[0, 1.2, -0.25]}
          onInteract={() => {
            audioManager.playSfx('doorTransition');
            transitionToZone('collection_garden', 'from_garden');
          }}
        >
          <mesh position={[0, 0.85, 0]}>
            <boxGeometry args={[2.0, 0.44, 0.1]} />
            <meshStandardMaterial map={woodLight} roughness={0.86} />
          </mesh>
          <mesh position={[0, 0.85, -0.06]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.86, 0.36]} />
            <meshStandardMaterial map={collectionGateTex} roughness={0.88} polygonOffset polygonOffsetFactor={-1} />
          </mesh>
        </Interactable>
      </group>
    </>
  );
}
