import {
  getLevelProgress,
  MAX_TRACKED_LEVEL,
} from '../../features/progression/levelSystem.js';
import { getZoneConfig } from '../../features/world/zoneCatalog.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { audioManager } from '../../utils/audioManager.js';

export function PauseMenu({ onResume }) {
  const gamePhase = useGameStore((s) => s.gamePhase);
  const activeModal = useGameStore((s) => s.activeModal);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const openModal = useGameStore((s) => s.openModal);
  const graphicsProfile = useGameStore((s) => s.graphicsProfile);
  const setGraphicsProfile = useGameStore((s) => s.setGraphicsProfile);
  const renderMode = useGameStore((s) => s.renderMode);
  const setRenderMode = useGameStore((s) => s.setRenderMode);
  const capabilities = useGameStore((s) => s.capabilities);
  const pointerLockError = useGameStore((s) => s.pointerLockError);
  const currentZone = useGameStore((s) => s.currentZone);
  const transitionToZone = useGameStore((s) => s.transitionToZone);

  const petals = useProgressionStore((s) => s.petals);
  const xp = useProgressionStore((s) => s.xp);

  if (gamePhase !== 'paused' || activeModal !== 'none') return null;

  const levelProgress = getLevelProgress(xp);
  const isMaxLevel = levelProgress.level >= MAX_TRACKED_LEVEL;
  const xpPercent = Math.round(levelProgress.progressRatio * 100);

  return (
    <div className="pv-overlay" role="dialog" aria-modal="true" aria-label="Juego en pausa">
      <div className="pv-panel pv-start-card pv-pause-card">
        <span className="pv-badge">Pausa · {getZoneConfig(currentZone).name}</span>
        <h2 className="pv-title" style={{ fontSize: '2rem' }}>
          Petal Valley
        </h2>

        {/* Compact Florist Status & Petals Balance */}
        <div className="pv-pause-status-card" aria-label="Resumen de florista">
          <div className="pv-pause-status-top">
            <div className="pv-pause-petals" title="Saldo actual de Pétalos">
              <span aria-hidden="true">🌸</span>
              <strong>{petals.toLocaleString('es-AR')}</strong>
              <span>Pétalos</span>
            </div>
            <div className="pv-pause-level">
              <span className="pv-pause-level-badge">Nv. {levelProgress.level}</span>
              <span className="pv-pause-level-title">{levelProgress.title}</span>
            </div>
          </div>

          {isMaxLevel ? (
            <div className="pv-pause-xp-max">✨ Nivel máximo de florista alcanzado</div>
          ) : (
            <div className="pv-pause-xp-wrap">
              <div className="pv-pause-xp-track" role="progressbar" aria-valuenow={xpPercent} aria-valuemin={0} aria-valuemax={100}>
                <div className="pv-pause-xp-fill" style={{ width: `${xpPercent}%` }} />
              </div>
              <span className="pv-pause-xp-label">
                {levelProgress.currentLevelXp} / {levelProgress.xpForNextLevel} XP
              </span>
            </div>
          )}
        </div>

        {pointerLockError && (
          <div className="pv-pause-hint" role="status">
            {pointerLockError}
          </div>
        )}

        <div className="pv-settings-row" style={{ marginTop: 12 }}>
          <label className="pv-setting-item">
            <span>Calidad gráfica:</span>
            <select
              className="pv-select"
              value={graphicsProfile}
              onChange={(e) => setGraphicsProfile(e.target.value)}
            >
              <option value="auto">Automático</option>
              <option value="low">Bajo</option>
              <option value="medium">Medio</option>
              <option value="high">Alto</option>
            </select>
          </label>

          <label className="pv-setting-item">
            <span>Modo visual:</span>
            <select
              className="pv-select"
              value={renderMode}
              onChange={(e) => setRenderMode(e.target.value)}
            >
              {capabilities.hasWebGL && <option value="3d">3D</option>}
              <option value="2d">2D liviano</option>
            </select>
          </label>
        </div>

        <div className="pv-pause-actions">
          <button type="button" className="pv-btn" onClick={onResume}>
            Continuar explorando
          </button>
          <button
            type="button"
            className="pv-btn pv-btn-secondary"
            onClick={() => openModal('orders')}
          >
            ✉️ Cartas del valle
          </button>
          {currentZone !== 'greenhouse' && (
            <button
              type="button"
              className="pv-btn pv-btn-secondary"
              onClick={() => {
                audioManager.playSfx('doorTransition');
                transitionToZone('greenhouse', 'from_garden');
              }}
            >
              🌿 Viajar al Invernadero
            </button>
          )}
          <button
            type="button"
            className="pv-btn pv-btn-secondary"
            onClick={() => {
              if (currentZone === 'botanical_market') {
                openModal('market');
              } else {
                audioManager.playSfx('shopBell');
                transitionToZone('botanical_market', 'from_garden');
              }
            }}
          >
            🏪 {currentZone === 'botanical_market' ? 'Ver catálogo del Mercado' : 'Viajar al Mercado Botánico'}
          </button>
          <button
            type="button"
            className="pv-btn pv-btn-secondary"
            onClick={() => openModal('journal')}
          >
            📖 Diario del valle
          </button>
          <button
            type="button"
            className="pv-btn pv-btn-secondary"
            onClick={() => openModal('inventory')}
          >
            🎒 Ver mochila de flores
          </button>
          <button
            type="button"
            className="pv-btn pv-btn-secondary"
            onClick={() => openModal('audio')}
          >
            🎵 Audio y animaciones
          </button>
          <button
            type="button"
            className="pv-btn pv-btn-secondary"
            onClick={returnToTitle}
          >
            Volver a la pantalla inicial
          </button>
        </div>
      </div>
    </div>
  );
}
