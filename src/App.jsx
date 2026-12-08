import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AudioSettingsModal } from './components/ui/AudioSettingsModal.jsx';
import { BouquetModal } from './components/ui/BouquetModal.jsx';
import { GameHUD } from './components/ui/GameHUD.jsx';
import { InventoryModal } from './components/ui/InventoryModal.jsx';
import { MobileControls } from './components/ui/MobileControls.jsx';
import { PauseMenu } from './components/ui/PauseMenu.jsx';
import { StartScreen } from './components/ui/StartScreen.jsx';
import { extractGiftTokenFromHash } from './features/gifts/giftCodec.js';
import { GiftView } from './pages/GiftView.jsx';
import { useGameStore } from './stores/useGameStore.js';
import { useGardenStore } from './stores/useGardenStore.js';
import { audioManager } from './utils/audioManager.js';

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

export function App() {
  const canvasRef = useRef(null);
  const [giftToken, setGiftToken] = useState(() =>
    typeof window !== 'undefined' ? extractGiftTokenFromHash(window.location.hash) : null
  );

  const gamePhase = useGameStore((s) => s.gamePhase);
  const renderMode = useGameStore((s) => s.renderMode);
  const isTouchMode = useGameStore((s) => s.isTouchMode);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const lastActionEvent = useGameStore((s) => s.lastActionEvent);
  const enterGreenhouse = useGameStore((s) => s.enterGreenhouse);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const tickGrowth = useGardenStore((s) => s.tickGrowth);

  useEffect(() => {
    const onHashChange = () => {
      setGiftToken(extractGiftTokenFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      audioManager.setTabPaused(document.visibilityState === 'hidden');
    };
    const onPageShow = () => {
      audioManager.setTabPaused(false);
    };
    const onWindowFocus = () => {
      if (document.visibilityState === 'visible') {
        audioManager.setTabPaused(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pageshow', onPageShow);
    window.addEventListener('focus', onWindowFocus);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pageshow', onPageShow);
      window.removeEventListener('focus', onWindowFocus);
    };
  }, []);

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
    if (isTouchMode || renderMode !== '3d') return;
    try {
      canvasRef.current?.requestPointerLock?.();
    } catch {
      // Fallback: player can click canvas directly
    }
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
      <AudioSettingsModal />
    </main>
  );
}

export default App;
