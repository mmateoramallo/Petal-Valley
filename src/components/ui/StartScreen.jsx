import { useGameStore } from '../../stores/useGameStore.js';

export function StartScreen({ onEnter }) {
  const gamePhase = useGameStore((s) => s.gamePhase);
  const graphicsProfile = useGameStore((s) => s.graphicsProfile);
  const setGraphicsProfile = useGameStore((s) => s.setGraphicsProfile);
  const renderMode = useGameStore((s) => s.renderMode);
  const setRenderMode = useGameStore((s) => s.setRenderMode);
  const capabilities = useGameStore((s) => s.capabilities);
  const isTouchMode = useGameStore((s) => s.isTouchMode);

  if (gamePhase !== 'start') return null;

  return (
    <div className="pv-overlay" role="dialog" aria-label="Pantalla de inicio de Petal Valley">
      <div className="pv-panel pv-start-card">
        <span className="pv-badge">Fase 2 · Jardinería &amp; Ramos</span>
        <h1 className="pv-title">Petal Valley</h1>
        <p className="pv-subtitle">
          Cuida tus flores, riégalas, recógelelas en tu mochila y arma ramos
          digitales compartibles sin salir del navegador.
        </p>

        {!isTouchMode ? (
          <div className="pv-controls-preview">
            <div>
              <span className="pv-key">WASD</span> Moverse
            </div>
            <div>
              <span className="pv-key">Mouse</span> Mirar
            </div>
            <div>
              <span className="pv-key">E / Clic</span> Regar / Recolectar
            </div>
            <div>
              <span className="pv-key">I</span> Mochila · <span className="pv-key">Q</span> Regadera
            </div>
          </div>
        ) : (
          <div className="pv-controls-preview">
            <div>
              <strong>Izquierda:</strong> Joystick caminar
            </div>
            <div>
              <strong>Derecha:</strong> Deslizar para mirar
            </div>
            <div>
              <strong>Botón:</strong> Regar / Recolectar
            </div>
            <div>
              <strong>Mochila:</strong> Ver flores y ramos
            </div>
          </div>
        )}

        <div className="pv-settings-row">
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
              {capabilities.hasWebGL && <option value="3d">Invernadero 3D</option>}
              <option value="2d">Modo 2D liviano</option>
            </select>
          </label>
        </div>

        {!capabilities.hasWebGL && (
          <p className="pv-warning-note">
            No se detectó aceleración WebGL en este navegador. Se iniciará en Modo 2D liviano.
          </p>
        )}

        <button type="button" className="pv-btn" onClick={onEnter}>
          Entrar a la florería
        </button>
      </div>
    </div>
  );
}
