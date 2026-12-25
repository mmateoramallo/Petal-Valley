import { useEffect } from 'react';
import { useGameStore } from '../../stores/useGameStore.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { PixelFlowerIcon } from './PixelFlowerIcon.jsx';
import { QuickSoundButton } from './QuickSoundButton.jsx';

export function GameHUD() {
  const gamePhase = useGameStore((s) => s.gamePhase);
  const activeModal = useGameStore((s) => s.activeModal);
  const renderMode = useGameStore((s) => s.renderMode);
  const isTouchMode = useGameStore((s) => s.isTouchMode);
  const isPointerLocked = useGameStore((s) => s.isPointerLocked);
  const pointerLockError = useGameStore((s) => s.pointerLockError);
  const hovered = useGameStore((s) => s.hoveredInteractable);
  const notice = useGameStore((s) => s.interactionNotice);
  const clearNotice = useGameStore((s) => s.clearNotice);
  const showControlsHelp = useGameStore((s) => s.showControlsHelp);
  const wateringCanOwned = useGameStore((s) => s.wateringCanOwned);
  const isWateringCanEquipped = useGameStore((s) => s.isWateringCanEquipped);
  const showDiagnostics = useGameStore((s) => s.showDiagnostics);
  const diagnostics = useGameStore((s) => s.diagnostics);
  const graphicsProfile = useGameStore((s) => s.graphicsProfile);
  const contextLossCount = useGameStore((s) => s.contextLossCount);

  const inventory = useGardenStore((s) => s.inventory);
  const totalFlowers = Object.values(inventory).reduce((sum, n) => sum + n, 0);

  const openModal = useGameStore((s) => s.openModal);
  const petals = useProgressionStore((s) => s.petals);
  const level = useProgressionStore((s) => s.level);
  const activeOrder = useProgressionStore((s) => s.activeOrder);
  const hasBoardNotice = useProgressionStore((s) => s.hasBoardNotification());

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => {
      clearNotice();
    }, 4500);
    return () => clearTimeout(timer);
  }, [notice, clearNotice]);

  if (gamePhase !== 'playing' || activeModal !== 'none') return null;

  return (
    <div className="pv-hud" aria-live="polite">
      {renderMode === '3d' && (
        <>
          <div className={`pv-crosshair ${hovered ? 'is-active' : ''}`} />

          {hovered && (
            <div className="pv-interact-prompt">
              <strong>{hovered.prompt}</strong>
              {hovered.subtitle && <span>{hovered.subtitle}</span>}
            </div>
          )}

          {!isTouchMode && !isPointerLocked && (
            <div className="pv-pointer-recovery-pill" role="status">
              <span>🖱️</span>
              <span>
                {pointerLockError ||
                  'Haz clic en el invernadero para mover la cámara · [ESC] Pausa'}
              </span>
            </div>
          )}

          {!isTouchMode && (
            <div className="pv-hud-topleft" style={{ pointerEvents: 'auto' }}>
              <div className="pv-hud-top-row">
                <div className="pv-location-pill">
                  <span>🌿</span>
                  <span>Petal Valley · 🎒 {totalFlowers}</span>
                  <span className="pv-hud-sep">·</span>
                  <span title="Pétalos acumulados">🌸 {petals}</span>
                  <span className="pv-hud-sep">·</span>
                  <span title="Nivel de florista">Nv.{level}</span>
                </div>
                <button
                  type="button"
                  className="pv-hud-mini-btn"
                  title="Diario del valle ([J])"
                  onClick={() => openModal('journal')}
                >
                  📖
                </button>
                <button
                  type="button"
                  className={`pv-hud-mini-btn ${hasBoardNotice ? 'has-dot' : ''}`}
                  title="Cartas del valle"
                  onClick={() => openModal('orders')}
                >
                  ✉️
                </button>
                <QuickSoundButton compact />
              </div>
              {activeOrder && (
                <button
                  type="button"
                  className="pv-active-order-pill"
                  onClick={() => openModal('orders')}
                >
                  <span>✉️</span>
                  <span>Encargo: {activeOrder.title}</span>
                </button>
              )}
              {wateringCanOwned && (
                <div className={`pv-tool-pill ${isWateringCanEquipped ? '' : 'is-stowed'}`}>
                  <span>🚿</span>
                  <span>
                    {isWateringCanEquipped
                      ? 'Regadera equipada ([Q] guardar)'
                      : 'Regadera guardada ([Q] equipar)'}
                  </span>
                </div>
              )}
            </div>
          )}

          {!isTouchMode && showControlsHelp && (
            <div className="pv-hud-topright">
              <div className="pv-hud-topright-title">Controles ([H] ocultar)</div>
              <div>
                <span className="pv-key">WASD</span> Caminar · <span className="pv-key">Shift</span> Rápido
              </div>
              <div>
                <span className="pv-key">E</span> / Clic: Interactuar
              </div>
              <div>
                <span className="pv-key">I</span> Mochila · <span className="pv-key">J</span> Diario · <span className="pv-key">Q</span> Regadera
              </div>
              <div>
                <span className="pv-key">ESC</span> Pausa
              </div>
            </div>
          )}
        </>
      )}

      {notice && (
        <div className={`pv-notice ${notice.species ? 'pv-notice-with-icon' : ''}`}>
          {notice.species && (
            <div className="pv-notice-icon">
              <PixelFlowerIcon species={notice.species} size={38} />
            </div>
          )}
          <div>
            <div className="pv-notice-title">{notice.title}</div>
            <div className="pv-notice-msg">{notice.message}</div>
          </div>
        </div>
      )}

      {showDiagnostics && (
        <div className="pv-diagnostics-box">
          <strong>Diagnóstico ([F3])</strong>
          <div>Renderer: {diagnostics.renderer}</div>
          <div>Perfil: {graphicsProfile}</div>
          <div>FPS: {diagnostics.fps}</div>
          <div>Draw calls: {diagnostics.drawCalls}</div>
          <div>Triángulos: {diagnostics.triangles}</div>
          <div>
            Geo/Tex: {diagnostics.geometries} / {diagnostics.textures}
          </div>
          <div>Pérdidas WebGL: {contextLossCount}</div>
        </div>
      )}
    </div>
  );
}
