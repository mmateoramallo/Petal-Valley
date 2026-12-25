import { useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { CharacterPortrait } from '../components/ui/CharacterPortrait.jsx';
import {
  getAllValleyResidents,
} from '../features/characters/characterCatalog.js';
import { getResidentAppearance } from '../features/npcs/npcAppearance.js';
import { RESIDENT_GARDEN_ROUTES } from '../features/npcs/npcBehavior.js';
import { AMELIA_ANIMATIONS, getAmeliaFrame2D } from '../game2d/ameliaSpritesheet.js';
import { getResidentFrame2D, RESIDENT_ANIMATIONS_2D } from '../game2d/residentSpritesheet.js';
import { AmeliaPilot3D } from '../game/objects/AmeliaPilot3D.jsx';
import { StylizedNpc3D } from '../game/objects/StylizedNpc3D.jsx';

const GALLERY_ANIMATIONS = [
  { id: 'idle', label: 'Idle (Reposo)' },
  { id: 'walk', label: 'Walk (Caminata)' },
  { id: 'greeting', label: 'Greeting (Saludo)' },
  { id: 'talking', label: 'Talking (Conversación)' },
  { id: 'working', label: 'Working (Trabajo)' },
  { id: 'activity', label: 'Activity (Actividad)' },
  { id: 'receivingBouquet', label: 'ReceivingBouquet' },
  { id: 'celebrate', label: 'Celebrate (Celebración)' },
];

const ANIM_TO_2D = {
  idle: 'idle',
  walk: 'walk',
  greeting: 'greet',
  talking: 'talk',
  working: 'work',
  activity: 'activity',
  receivingBouquet: 'receive',
  celebrate: 'celebrate',
};

function GalleryCameraRig({ yaw, pitch, distance }) {
  const { camera } = useThree();
  useEffect(() => {
    const targetY = 0.72;
    const cx = Math.sin(yaw) * Math.cos(pitch) * distance;
    const cy = targetY + Math.sin(pitch) * distance;
    const cz = Math.cos(yaw) * Math.cos(pitch) * distance;
    camera.position.set(cx, Math.max(0.25, cy), cz);
    camera.lookAt(0, targetY, 0);
  }, [camera, yaw, pitch, distance]);
  return null;
}

function Sprite2DPreview({ characterId, animationId, loopAnimation, manualPhase }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    const start = performance.now();

    const draw = (now) => {
      const c = canvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, c.width, c.height);

      const t = (now - start) / 1000;
      const mapped = ANIM_TO_2D[animationId] || 'idle';

      let sprite;
      if (characterId === 'amelia') {
        const action2d = AMELIA_ANIMATIONS[mapped] ? mapped : 'idle';
        const cfg = AMELIA_ANIMATIONS[action2d];
        const frameIdx = loopAnimation
          ? Math.floor(t * cfg.fps)
          : Math.floor((manualPhase / (Math.PI * 2)) * cfg.frames);
        sprite = getAmeliaFrame2D(action2d, frameIdx);
      } else {
        const action2d = RESIDENT_ANIMATIONS_2D[mapped] ? mapped : 'idle';
        const cfg = RESIDENT_ANIMATIONS_2D[action2d];
        const frameIdx = loopAnimation
          ? Math.floor(t * cfg.fps)
          : Math.floor((manualPhase / (Math.PI * 2)) * cfg.frames);
        sprite = getResidentFrame2D(characterId, 'down', action2d, frameIdx);
      }

      if (sprite) {
        ctx.drawImage(sprite, 16, 8, 96, 132);
      }

      if (loopAnimation) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [characterId, animationId, loopAnimation, manualPhase]);

  return (
    <canvas
      ref={canvasRef}
      width={128}
      height={148}
      style={{
        width: 128,
        height: 148,
        background: '#f5ebd6',
        border: '2px solid #8a6b48',
        borderRadius: 10,
        imageRendering: 'pixelated',
      }}
    />
  );
}

/**
 * Galería de diagnóstico de personajes exclusiva de desarrollo (`?debug=npcs`).
 * No se incluye ni se monta en builds de producción (`import.meta.env.DEV`).
 */
export function NpcDebugGallery() {
  const residents = getAllValleyResidents();
  const [selectedId, setSelectedId] = useState('amelia');
  const [animationId, setAnimationId] = useState('idle');
  const [loopAnimation, setLoopAnimation] = useState(true);
  const [manualPhase, setManualPhase] = useState(0);
  const [showDebugGizmos, setShowDebugGizmos] = useState(true);
  const [camYaw, setCamYaw] = useState(0.35);
  const [camPitch, setCamPitch] = useState(0.18);
  const [camDistance, setCamDistance] = useState(2.35);
  const [liveDebug, setLiveDebug] = useState({ state: 'idle', phase: 0 });
  const dragRef = useRef(null);

  const selectedChar = residents.find((c) => c.id === selectedId) || residents[0];
  const appearance = getResidentAppearance(selectedId);
  const routeActivity = RESIDENT_GARDEN_ROUTES[selectedId]?.stops?.[0]?.activity || 'read_letter';

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#f7efe0',
        color: '#3b2818',
        padding: 18,
        fontFamily: 'system-ui, sans-serif',
        display: 'grid',
        gridTemplateColumns: '320px 1fr',
        gap: 16,
      }}
    >
      {/* Left Control Panel */}
      <aside
        style={{
          background: '#fffaf0',
          border: '2px solid #c9b28d',
          borderRadius: 14,
          padding: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#6b8759', textTransform: 'uppercase' }}>
            Modo Desarrollo (?debug=npcs)
          </div>
          <h2 style={{ margin: '2px 0 4px', fontSize: 20 }}>Galería de Personajes</h2>
          <a href="?" style={{ fontSize: 12, color: '#5d8752' }}>
            ← Volver al juego normal
          </a>
        </div>

        {/* Character Selector */}
        <div>
          <strong style={{ fontSize: 13 }}>Personaje</strong>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
            {residents.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                style={{
                  padding: '6px 8px',
                  borderRadius: 8,
                  border: selectedId === c.id ? '2px solid #5d8752' : '1px solid #cbb796',
                  background: selectedId === c.id ? '#e7f2df' : '#fdf7eb',
                  fontWeight: selectedId === c.id ? 700 : 500,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                {c.name} {c.id === 'amelia' ? '★ Piloto' : ''}
              </button>
            ))}
          </div>
        </div>

        {/* Animation Selector */}
        <div>
          <strong style={{ fontSize: 13 }}>Animación</strong>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 5, marginTop: 6 }}>
            {GALLERY_ANIMATIONS.map((anim) => (
              <button
                key={anim.id}
                type="button"
                onClick={() => setAnimationId(anim.id)}
                style={{
                  padding: '5px 8px',
                  borderRadius: 7,
                  border: animationId === anim.id ? '2px solid #c27a52' : '1px solid #d7c7aa',
                  background: animationId === anim.id ? '#fceee3' : '#fffdf8',
                  fontWeight: animationId === anim.id ? 700 : 400,
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: 12,
                }}
              >
                {anim.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loop, Phase & Gizmos */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              type="checkbox"
              checked={loopAnimation}
              onChange={(e) => setLoopAnimation(e.target.checked)}
            />
            Reproducir en bucle
          </label>

          {!loopAnimation && (
            <label>
              Fase manual ({manualPhase.toFixed(2)} rad):
              <input
                type="range"
                min={0}
                max={Math.PI * 2}
                step={0.05}
                value={manualPhase}
                onChange={(e) => setManualPhase(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </label>
          )}

          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              type="checkbox"
              checked={showDebugGizmos}
              onChange={(e) => setShowDebugGizmos(e.target.checked)}
            />
            Mostrar pivotes y colisionador
          </label>

          <label>
            Zoom ({camDistance.toFixed(2)} m):
            <input
              type="range"
              min={1.4}
              max={4.2}
              step={0.05}
              value={camDistance}
              onChange={(e) => setCamDistance(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </label>
        </div>

        {/* Live Telemetry */}
        <div
          style={{
            background: '#efe4ce',
            borderRadius: 8,
            padding: 8,
            fontSize: 12,
            lineHeight: 1.5,
          }}
        >
          <div>
            <strong>Modelo 3D:</strong>{' '}
            {selectedId === 'amelia' ? 'AmeliaPilot3D (Rediseño Cozy)' : 'StylizedNpc3D (Base actual)'}
          </div>
          <div>
            <strong>Estado activo:</strong> {liveDebug.state}
          </div>
          <div>
            <strong>Fase:</strong> {liveDebug.phase.toFixed(2)} rad
          </div>
        </div>
      </aside>

      {/* Right Viewport: 3D Orbit + 2D Comparison */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div
          style={{
            height: 460,
            borderRadius: 16,
            overflow: 'hidden',
            border: '2px solid #c9b28d',
            background: '#cfe7f7',
            position: 'relative',
            cursor: 'grab',
          }}
          onPointerDown={(e) => {
            dragRef.current = { x: e.clientX, y: e.clientY, yaw: camYaw, pitch: camPitch };
          }}
          onPointerMove={(e) => {
            if (!dragRef.current) return;
            const dx = e.clientX - dragRef.current.x;
            const dy = e.clientY - dragRef.current.y;
            setCamYaw(dragRef.current.yaw - dx * 0.012);
            setCamPitch(Math.max(-0.2, Math.min(0.85, dragRef.current.pitch + dy * 0.008)));
          }}
          onPointerUp={() => {
            dragRef.current = null;
          }}
          onPointerLeave={() => {
            dragRef.current = null;
          }}
          onWheel={(e) => {
            setCamDistance((d) => Math.max(1.4, Math.min(4.2, d + e.deltaY * 0.002)));
          }}
        >
          <Canvas shadows camera={{ fov: 46, near: 0.1, far: 40 }}>
            <color attach="background" args={['#cfe7f7']} />
            <ambientLight intensity={0.85} />
            <directionalLight position={[3, 5, 4]} intensity={1.1} castShadow />
            <GalleryCameraRig yaw={camYaw} pitch={camPitch} distance={camDistance} />

            {/* Ground turntable */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[1.4, 32]} />
              <meshStandardMaterial color="#d8c39e" roughness={0.9} />
            </mesh>
            <gridHelper args={[4, 16, '#8a6b48', '#c7b593']} position={[0, 0.002, 0]} />

            {selectedId === 'amelia' ? (
              <AmeliaPilot3D
                interactive={false}
                position={[0, 0, 0]}
                facingY={0}
                forcedAnimation={animationId}
                loopAnimation={loopAnimation}
                manualPhase={manualPhase}
                showDebugGizmos={showDebugGizmos}
                onDebugUpdate={setLiveDebug}
              />
            ) : (
              appearance && (
                <StylizedNpc3D
                  id={`gallery-${selectedId}`}
                  interactive={false}
                  position={[0, 0, 0]}
                  facingY={0}
                  heightScale={appearance.heightScale}
                  palette={appearance.palette}
                  accessories={appearance.accessories}
                  activityType={routeActivity}
                  forcedAnimation={animationId}
                  loopAnimation={loopAnimation}
                  manualPhase={manualPhase}
                  showDebugGizmos={showDebugGizmos}
                  onDebugUpdate={setLiveDebug}
                />
              )
            )}
          </Canvas>
          <div
            style={{
              position: 'absolute',
              bottom: 10,
              left: 12,
              background: 'rgba(255, 250, 240, 0.88)',
              padding: '4px 10px',
              borderRadius: 8,
              fontSize: 12,
            }}
          >
            Arrastra para rotar 360° · Rueda del ratón para zoom
          </div>
        </div>

        {/* 2D vs Portrait Comparison Row */}
        <section
          style={{
            background: '#fffaf0',
            border: '2px solid #c9b28d',
            borderRadius: 14,
            padding: 14,
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Sprite 2D ({ANIM_TO_2D[animationId]})</div>
            <Sprite2DPreview
              characterId={selectedId}
              animationId={animationId}
              loopAnimation={loopAnimation}
              manualPhase={manualPhase}
            />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6 }}>Retrato Oficial</div>
            <CharacterPortrait characterId={selectedId} expression="happy" size={112} />
          </div>
          <div style={{ flex: 1, minWidth: 220, fontSize: 13, lineHeight: 1.5 }}>
            <strong>{selectedChar.name}</strong> — {selectedChar.epithet}
            <p style={{ margin: '6px 0 0', color: '#5c4632' }}>{selectedChar.bio}</p>
          </div>
        </section>
      </main>
    </div>
  );
}
