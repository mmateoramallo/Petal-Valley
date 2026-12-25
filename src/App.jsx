import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AudioSettingsModal } from './components/ui/AudioSettingsModal.jsx';
import { BotanicalMarketModal } from './components/ui/BotanicalMarketModal.jsx';
import { BouquetModal } from './components/ui/BouquetModal.jsx';
import { GameHUD } from './components/ui/GameHUD.jsx';
import { InventoryModal } from './components/ui/InventoryModal.jsx';
import { JournalModal } from './components/ui/JournalModal.jsx';
import { MobileControls } from './components/ui/MobileControls.jsx';
import { NpcDialogueModal } from './components/ui/NpcDialogueModal.jsx';
import { OrderBoardModal } from './components/ui/OrderBoardModal.jsx';
import { OrderCompletionModal } from './components/ui/OrderCompletionModal.jsx';
import { PauseMenu } from './components/ui/PauseMenu.jsx';
import { StartScreen } from './components/ui/StartScreen.jsx';
import { extractGiftTokenFromHash } from './features/gifts/giftCodec.js';
import { GiftView } from './pages/GiftView.jsx';
import { useGameStore } from './stores/useGameStore.js';
import { useGardenStore } from './stores/useGardenStore.js';
import { useProgressionStore } from './stores/useProgressionStore.js';
import { audioManager } from './utils/audioManager.js';
import {
  exitPointerLockSafe,
  hasAnyPointerLock,
  requestPointerLockSafe,
} from './utils/pointerLockManager.js';

const GreenhouseCanvas = lazy(() =>
  import('./game/world/GreenhouseCanvas.jsx').then((m) => ({
    default: m.GreenhouseCanvas,
  }))
);

const Greenhouse2DView = lazy(() =>
  import('./components/world2d/Greenhouse2DView.jsx').then((m) => ({
    default: m.Greenhouse2DView,
  }))
);

const NpcDebugGallery = import.meta.env.DEV
  ? lazy(() =>
      import('./pages/NpcDebugGallery.jsx').then((m) => ({
        default: m.NpcDebugGallery,
      }))
    )
  : null;

export function App() {
  const isDevNpcGallery =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('debug') === 'npcs';

  const canvasRef = useRef(null);
  const [giftToken, setGiftToken] = useState(() =>
    typeof window !== 'undefined' ? extractGiftTokenFromHash(window.location.hash) : null
  );

  const gamePhase = useGameStore((s) => s.gamePhase);
  const renderMode = useGameStore((s) => s.renderMode);
  const isTouchMode = useGameStore((s) => s.isTouchMode);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const lastActionEvent = useGameStore((s) => s.lastActionEvent);
  const currentZone = useGameStore((s) => s.currentZone);
  const isZoneTransitioning = useGameStore((s) => s.isZoneTransitioning);
  const enterGreenhouse = useGameStore((s) => s.enterGreenhouse);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const setTabVisible = useGameStore((s) => s.setTabVisible);
  const handleWindowFocusLoss = useGameStore((s) => s.handleWindowFocusLoss);
  const recordPointerLockError = useGameStore((s) => s.recordPointerLockError);
  const tickGrowth = useGardenStore((s) => s.tickGrowth);
  const ensureUnlockedSpeciesPlants = useGardenStore((s) => s.ensureUnlockedSpeciesPlants);
  const unlockedSpecies = useProgressionStore((s) => s.unlockedSpecies);

  useEffect(() => {
    if (unlockedSpecies && unlockedSpecies.length > 0) {
      ensureUnlockedSpeciesPlants(unlockedSpecies);
    }
  }, [ensureUnlockedSpeciesPlants, unlockedSpecies]);

  useEffect(() => {
    const onHashChange = () => {
      setGiftToken(extractGiftTokenFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const syncReturnFocus = () => {
      const visible = document.visibilityState !== 'hidden';
      setTabVisible(visible);
      if (!visible) return;
      audioManager.setTabPaused(false);

      const st = useGameStore.getState();
      // Never auto-capture pointer lock on tab/window return.
      // If a modal is open or game is paused, guarantee cursor is unlocked and visible.
      if (st.activeModal !== 'none' || st.gamePhase !== 'playing' || st.renderMode !== '3d') {
        if (hasAnyPointerLock()) {
          exitPointerLockSafe();
        }
        return;
      }

      // If returning to desktop 3D without an active pointer lock, pause cleanly
      // so the user can click "Continuar explorando" with a visible cursor.
      if (!st.isTouchMode && !hasAnyPointerLock()) {
        handleWindowFocusLoss();
      }
    };

    const onVisibility = () => {
      const hidden = document.visibilityState === 'hidden';
      setTabVisible(!hidden);
      audioManager.setTabPaused(hidden);
      if (hidden) {
        handleWindowFocusLoss();
      } else {
        syncReturnFocus();
      }
    };

    const onWindowBlur = () => {
      handleWindowFocusLoss();
    };

    const onPageShow = () => {
      syncReturnFocus();
    };

    const onWindowFocus = () => {
      syncReturnFocus();
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('focus', onWindowFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('focus', onWindowFocus);
    };
  }, [handleWindowFocusLoss, setTabVisible]);

  useEffect(() => {
    audioManager.setZoneAmbience(currentZone);
  }, [currentZone]);

  useEffect(() => {
    if (!lastActionEvent) return;
    audioManager.playSfx(lastActionEvent.type);
  }, [lastActionEvent]);

  useEffect(() => {
    if (giftToken || gamePhase !== 'playing') return undefined;
    const interval = setInterval(() => {
      tickGrowth(Date.now());
    }, 500);
    return () => clearInterval(interval);
  }, [gamePhase, giftToken, tickGrowth]);

  const handleCanvasReady = useCallback((domElement) => {
    canvasRef.current = domElement;
  }, []);

  const requestLock = () => {
    if (isTouchMode || renderMode !== '3d' || !canvasRef.current) return;
    requestPointerLockSafe(canvasRef.current, {
      onError: () =>
        recordPointerLockError(
          'El navegador necesita un clic adicional en el invernadero para retomar la cámara.'
        ),
    });
  };

  const handleEnter = () => {
    audioManager.unlock();
    audioManager.playSfx('menu');
    enterGreenhouse();
    requestLock();
  };

  const handleResume = () => {
    audioManager.unlock();
    audioManager.playSfx('menu');
    resumeGame();
    requestLock();
  };

  const handleLeaveGiftView = () => {
    window.location.hash = '';
    setGiftToken(null);
  };

  if (isDevNpcGallery && NpcDebugGallery) {
    return (
      <Suspense
        fallback={
          <div className="pv-loading-screen">Cargando galería de personajes...</div>
        }
      >
        <NpcDebugGallery />
      </Suspense>
    );
  }

  if (giftToken) {
    return <GiftView encodedToken={giftToken} onEnterPetalValley={handleLeaveGiftView} />;
  }

  return (
    <main className={`pv-app ${reduceAnimations ? 'pv-reduce-motion' : ''}`}>
      <Suspense
        fallback={
          <div className="pv-loading-screen">Cargando invernadero de Petal Valley...</div>
        }
      >
        {renderMode === '3d' ? (
          <GreenhouseCanvas onCanvasReady={handleCanvasReady} />
        ) : (
          <Greenhouse2DView />
        )}
      </Suspense>

      <StartScreen onEnter={handleEnter} />
      <GameHUD />
      <MobileControls />
      <PauseMenu onResume={handleResume} />
      <InventoryModal />
      <BouquetModal />
      <OrderBoardModal />
      <OrderCompletionModal />
      <BotanicalMarketModal />
      <NpcDialogueModal />
      <JournalModal />
      <AudioSettingsModal />

      {isZoneTransitioning && <div className="pv-zone-fade-overlay" aria-hidden="true" />}
    </main>
  );
}

export default App;
