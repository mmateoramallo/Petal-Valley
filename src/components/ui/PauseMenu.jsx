import { useGameStore } from '../../stores/useGameStore.js';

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

  if (gamePhase !== 'paused' || activeModal !== 'none') return null;

  return (
    <div className="pv-overlay" role="dialog" aria-label="Juego en pausa">
      <div className="pv-panel pv-start-card">
        <span className="pv-badge">Pausa</span>
        <h2 className="pv-title" style={{ fontSize: '2rem' }}>
          Petal Valley
        </h2>

        <div className="pv-settings-row" style={{ marginTop: 14 }}>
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
