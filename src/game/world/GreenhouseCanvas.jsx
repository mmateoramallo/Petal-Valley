import { Suspense, lazy, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useGameStore } from '../../stores/useGameStore.js';
import { InteractionRaycaster } from '../interactions/InteractionRaycaster.jsx';
import { FirstPersonController } from '../player/FirstPersonController.jsx';
import { HeldBouquet3D } from '../player/HeldBouquet3D.jsx';
import { HeldWateringCan } from '../player/HeldWateringCan.jsx';
import { GreenhouseScene } from './GreenhouseScene.jsx';

const VillageGardenScene = lazy(() =>
  import('./VillageGardenScene.jsx').then((m) => ({ default: m.VillageGardenScene }))
);
const BotanicalMarketScene = lazy(() =>
  import('./BotanicalMarketScene.jsx').then((m) => ({ default: m.BotanicalMarketScene }))
);
const CollectionGardenScene = lazy(() =>
  import('./CollectionGardenScene.jsx').then((m) => ({ default: m.CollectionGardenScene }))
);

function DevDiagnosticsProbe() {
  const { gl } = useThree();
  const showDiagnostics = useGameStore((s) => s.showDiagnostics);
  const updateDiagnostics = useGameStore((s) => s.updateDiagnostics);
  const framesRef = useRef(0);
  const lastSampleRef = useRef(performance.now());

  useFrame(() => {
    if (!showDiagnostics) return;
    framesRef.current += 1;
    const now = performance.now();
    const elapsed = now - lastSampleRef.current;
    if (elapsed >= 750) {
      const fps = Math.round((framesRef.current * 1000) / elapsed);
      framesRef.current = 0;
      lastSampleRef.current = now;

      updateDiagnostics({
        renderer: 'WebGL2 (3D)',
        fps,
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
      });
    }
  });

  return null;
}

export function GreenhouseCanvas({ onCanvasReady }) {
  const getResolvedGraphics = useGameStore((s) => s.getResolvedGraphics);
  const isTabVisible = useGameStore((s) => s.isTabVisible);
  const currentZone = useGameStore((s) => s.currentZone);
  const recordContextLoss = useGameStore((s) => s.recordContextLoss);

  const profile = getResolvedGraphics();
  const glRef = useRef(null);
  const lossTimerRef = useRef(null);

  // Dispose WebGL renderer, clear canvas ref & timers when unmounting (e.g. switching to 2D)
  useEffect(() => {
    return () => {
      onCanvasReady?.(null);
      if (lossTimerRef.current) clearTimeout(lossTimerRef.current);
      if (glRef.current) {
        glRef.current.dispose();
        glRef.current = null;
      }
    };
  }, [onCanvasReady]);

  return (
    <div className="pv-canvas-wrapper">
      <Canvas
        shadows={profile.shadows}
        dpr={profile.dpr}
        frameloop={isTabVisible ? 'always' : 'demand'}
        camera={{ fov: 65, near: 0.1, far: profile.farClip }}
        gl={{
          antialias: profile.antialias,
          powerPreference: 'default',
        }}
        onCreated={({ gl }) => {
          glRef.current = gl;
          onCanvasReady?.(gl.domElement);

          const onContextLost = (e) => {
            e.preventDefault();
            if (lossTimerRef.current) clearTimeout(lossTimerRef.current);
            // Give the browser a brief window to restore before falling back to 2D
            lossTimerRef.current = setTimeout(() => {
              recordContextLoss(
                'Se perdió el contexto gráfico WebGL. Se activó el modo 2D para que puedas seguir jugando sin perder tu progreso.'
              );
            }, 1200);
          };

          const onContextRestored = () => {
            if (lossTimerRef.current) {
              clearTimeout(lossTimerRef.current);
              lossTimerRef.current = null;
            }
          };

          gl.domElement.addEventListener('webglcontextlost', onContextLost);
          gl.domElement.addEventListener('webglcontextrestored', onContextRestored);
        }}
      >
        <Suspense fallback={null}>
          {currentZone === 'greenhouse' && <GreenhouseScene />}
          {currentZone === 'village_garden' && <VillageGardenScene />}
          {currentZone === 'botanical_market' && <BotanicalMarketScene />}
          {currentZone === 'collection_garden' && <CollectionGardenScene />}
        </Suspense>
        <FirstPersonController />
        {(currentZone === 'greenhouse' || currentZone === 'collection_garden') && (
          <HeldWateringCan />
        )}
        <HeldBouquet3D />
        <InteractionRaycaster />
        <DevDiagnosticsProbe />
      </Canvas>
    </div>
  );
}
