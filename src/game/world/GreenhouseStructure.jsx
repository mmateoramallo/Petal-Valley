import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '../../stores/useGameStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';

const ROOF_SLOPE_ANGLE = Math.atan2(2.2, 5.5); // ~0.3805 rad
const ROOF_SLOPE_WIDTH = Math.hypot(5.5, 2.2); // ~5.92m

function OutdoorTree({ position = [0, 0, 0], scale = 1 }) {
  const leafTex = useMemo(() => getPixelTexture('leaf'), []);
  const trunkTex = useMemo(() => getPixelTexture('woodBeam'), []);

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[0.45, 2.2, 0.45]} />
        <meshStandardMaterial map={trunkTex} roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.7, 0]} castShadow>
        <boxGeometry args={[2.0, 1.6, 2.0]} />
        <meshStandardMaterial map={leafTex} alphaTest={0.4} roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.8, 0]} castShadow>
        <boxGeometry args={[1.35, 1.1, 1.35]} />
        <meshStandardMaterial map={leafTex} alphaTest={0.4} roughness={0.9} />
      </mesh>
    </group>
  );
}

function DriftingClouds() {
  const cloudsRef = useRef(null);

  useFrame(({ clock }) => {
    if (!cloudsRef.current) return;
    cloudsRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.04) * 4;
  });

  const cloudPositions = [
    [-8, 13, -12, 3.8],
    [6, 14, -15, 4.5],
    [-12, 13.5, 6, 3.5],
    [10, 12.5, 9, 4.2],
  ];

  return (
    <group ref={cloudsRef}>
      {cloudPositions.map(([x, y, z, w], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh>
            <boxGeometry args={[w, 0.75, 1.8]} />
            <meshStandardMaterial color="#ffffff" roughness={1} />
          </mesh>
          <mesh position={[w * 0.25, 0.45, 0]}>
            <boxGeometry args={[w * 0.55, 0.6, 1.4]} />
            <meshStandardMaterial color="#fffaf2" roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function GreenhouseStructure() {
  const transitionToZone = useGameStore((s) => s.transitionToZone);

  const woodFloor = useMemo(() => getPixelTexture('woodFloor', { repeatX: 6, repeatY: 8 }), []);
  const woodBeam = useMemo(() => getPixelTexture('woodBeam', { repeatX: 1, repeatY: 3 }), []);
  const woodWall = useMemo(() => getPixelTexture('woodLight', { repeatX: 6, repeatY: 1 }), []);
  const rugTex = useMemo(() => getPixelTexture('rug', { repeatX: 1, repeatY: 3 }), []);
  const glassTex = useMemo(() => getPixelTexture('glass', { repeatX: 4, repeatY: 2 }), []);
  const grassTex = useMemo(() => getPixelTexture('grass', { repeatX: 24, repeatY: 24 }), []);

  const pillarZPositions = [-7.5, -3.75, 0, 3.75, 7.5];

  return (
    <group>
      {/* Exterior meadow ground */}
      <mesh position={[0, -0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[52, 52]} />
        <meshStandardMaterial map={grassTex} roughness={0.98} />
      </mesh>

      {/* Exterior trees & bushes visible through the windows */}
      <OutdoorTree position={[-8.6, 0, -4.5]} scale={1.15} />
      <OutdoorTree position={[-9.2, 0, 2.8]} scale={0.95} />
      <OutdoorTree position={[8.8, 0, -2.5]} scale={1.1} />
      <OutdoorTree position={[8.4, 0, 4.6]} scale={0.9} />
      <OutdoorTree position={[-3.2, 0, -10.8]} scale={1.2} />
      <OutdoorTree position={[3.8, 0, -10.5]} scale={1.05} />
      <DriftingClouds />

      {/* Interior rustic wooden floor */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11, 15]} />
        <meshStandardMaterial map={woodFloor} roughness={0.85} />
      </mesh>

      {/* Cozy woven runner rug along the central aisle */}
      <mesh position={[0, 0.012, 0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.1, 9.2]} />
        <meshStandardMaterial map={rugTex} roughness={0.95} />
      </mesh>

      {/* LEFT & RIGHT WALLS (wainscoting + glass windows + timber pillars) */}
      {[-5.5, 5.5].map((wallX, sideIdx) => (
        <group key={sideIdx} position={[wallX, 0, 0]}>
          {/* Lower wooden wainscoting */}
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.18, 1.1, 15]} />
            <meshStandardMaterial map={woodWall} roughness={0.88} />
          </mesh>
          {/* Window sill */}
          <mesh position={[0, 1.13, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.26, 0.08, 15]} />
            <meshStandardMaterial map={woodBeam} roughness={0.85} />
          </mesh>
          {/* Top wall beam */}
          <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.2, 15.2]} />
            <meshStandardMaterial map={woodBeam} roughness={0.88} />
          </mesh>
          {/* Large glass window panels */}
          <mesh position={[0, 2.25, 0]}>
            <boxGeometry args={[0.04, 2.15, 14.8]} />
            <meshStandardMaterial
              map={glassTex}
              transparent
              opacity={0.42}
              roughness={0.15}
              metalness={0.05}
            />
          </mesh>
          {/* Timber vertical columns */}
          {pillarZPositions.map((pz, pIdx) => (
            <mesh key={pIdx} position={[0, 1.75, pz]} castShadow receiveShadow>
              <boxGeometry args={[0.24, 3.5, 0.24]} />
              <meshStandardMaterial map={woodBeam} roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}

      {/* BACK WALL (Z = -7.5) */}
      <group position={[0, 0, -7.5]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[11, 1.1, 0.18]} />
          <meshStandardMaterial map={woodWall} roughness={0.88} />
        </mesh>
        {/* Left & right solid corners */}
        <mesh position={[-4.1, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 2.3, 0.18]} />
          <meshStandardMaterial map={woodWall} roughness={0.88} />
        </mesh>
        <mesh position={[4.1, 2.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 2.3, 0.18]} />
          <meshStandardMaterial map={woodWall} roughness={0.88} />
        </mesh>
        {/* Center back glass window */}
        <mesh position={[0, 2.25, 0]}>
          <boxGeometry args={[5.4, 2.2, 0.04]} />
          <meshStandardMaterial map={glassTex} transparent opacity={0.42} roughness={0.15} />
        </mesh>
        {/* Mullion crossbars */}
        <mesh position={[0, 2.25, 0]} castShadow>
          <boxGeometry args={[0.12, 2.3, 0.14]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
        <mesh position={[0, 3.4, 0]} castShadow>
          <boxGeometry args={[11.2, 0.2, 0.24]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>
      </group>

      {/* FRONT WALL & ENTRANCE DOOR (Z = +7.5) */}
      <group position={[0, 0, 7.5]}>
        {/* Left & right lower walls */}
        <mesh position={[-3.3, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 1.1, 0.18]} />
          <meshStandardMaterial map={woodWall} roughness={0.88} />
        </mesh>
        <mesh position={[3.3, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 1.1, 0.18]} />
          <meshStandardMaterial map={woodWall} roughness={0.88} />
        </mesh>
        {/* Front glass windows flanking the door */}
        <mesh position={[-3.3, 2.25, 0]}>
          <boxGeometry args={[4.2, 2.2, 0.04]} />
          <meshStandardMaterial map={glassTex} transparent opacity={0.42} roughness={0.15} />
        </mesh>
        <mesh position={[3.3, 2.25, 0]}>
          <boxGeometry args={[4.2, 2.2, 0.04]} />
          <meshStandardMaterial map={glassTex} transparent opacity={0.42} roughness={0.15} />
        </mesh>
        {/* Top lintel */}
        <mesh position={[0, 3.05, 0]} castShadow>
          <boxGeometry args={[11.2, 0.9, 0.22]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>

        {/* Interactive Entrance / Exit Door to Village Garden */}
        <Interactable
          id="entrance-door"
          prompt="[E] Salir al jardín del valle"
          subtitle="Jardín exterior y Mercado Botánico"
          position={[0, 1.3, 0]}
          onInteract={() => {
            audioManager.playSfx('doorTransition');
            transitionToZone('village_garden', 'from_greenhouse');
          }}
        >
          {/* Door frame */}
          <mesh position={[-1.02, 0, 0]} castShadow>
            <boxGeometry args={[0.14, 2.6, 0.24]} />
            <meshStandardMaterial map={woodBeam} roughness={0.88} />
          </mesh>
          <mesh position={[1.02, 0, 0]} castShadow>
            <boxGeometry args={[0.14, 2.6, 0.24]} />
            <meshStandardMaterial map={woodBeam} roughness={0.88} />
          </mesh>
          {/* Wooden door panels */}
          <mesh position={[0, -0.65, 0]} castShadow>
            <boxGeometry args={[1.9, 1.2, 0.1]} />
            <meshStandardMaterial map={woodBeam} roughness={0.85} />
          </mesh>
          {/* Glass upper door window */}
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.7, 1.1, 0.05]} />
            <meshStandardMaterial map={glassTex} transparent opacity={0.45} roughness={0.15} />
          </mesh>
          {/* Brass handle */}
          <mesh position={[0.72, -0.1, -0.09]}>
            <sphereGeometry args={[0.06, 8, 8]} />
            <meshStandardMaterial color="#d4a24c" roughness={0.35} metalness={0.65} />
          </mesh>
        </Interactable>
      </group>

      {/* PITCHED GLASS ROOF & EXPOSED TIMBER RAFTERS */}
      <group>
        {/* Central ridge beam */}
        <mesh position={[0, 5.6, 0]} castShadow>
          <boxGeometry args={[0.24, 0.24, 15.4]} />
          <meshStandardMaterial map={woodBeam} roughness={0.9} />
        </mesh>

        {/* Left glass roof slope */}
        <mesh
          position={[-2.75, 4.5, 0]}
          rotation={[0, 0, ROOF_SLOPE_ANGLE]}
        >
          <boxGeometry args={[ROOF_SLOPE_WIDTH, 0.05, 15.0]} />
          <meshStandardMaterial map={glassTex} transparent opacity={0.35} roughness={0.12} />
        </mesh>

        {/* Right glass roof slope */}
        <mesh
          position={[2.75, 4.5, 0]}
          rotation={[0, 0, -ROOF_SLOPE_ANGLE]}
        >
          <boxGeometry args={[ROOF_SLOPE_WIDTH, 0.05, 15.0]} />
          <meshStandardMaterial map={glassTex} transparent opacity={0.35} roughness={0.12} />
        </mesh>

        {/* Exposed timber roof trusses */}
        {pillarZPositions.map((rz, idx) => (
          <group key={idx} position={[0, 0, rz]}>
            <mesh
              position={[-2.75, 4.5, 0]}
              rotation={[0, 0, ROOF_SLOPE_ANGLE]}
              castShadow
            >
              <boxGeometry args={[ROOF_SLOPE_WIDTH + 0.15, 0.18, 0.2]} />
              <meshStandardMaterial map={woodBeam} roughness={0.9} />
            </mesh>
            <mesh
              position={[2.75, 4.5, 0]}
              rotation={[0, 0, -ROOF_SLOPE_ANGLE]}
              castShadow
            >
              <boxGeometry args={[ROOF_SLOPE_WIDTH + 0.15, 0.18, 0.2]} />
              <meshStandardMaterial map={woodBeam} roughness={0.9} />
            </mesh>
            {/* Horizontal tie beam */}
            <mesh position={[0, 3.45, 0]} castShadow>
              <boxGeometry args={[11.0, 0.16, 0.18]} />
              <meshStandardMaterial map={woodBeam} roughness={0.9} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
