import { useEffect, useState } from 'react';
import { useGameStore } from '../../stores/useGameStore.js';
import { audioManager } from '../../utils/audioManager.js';

export function AudioSettingsModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const setReduceAnimations = useGameStore((s) => s.setReduceAnimations);

  const [status, setStatus] = useState(() => audioManager.getStatus());
  const [showDiag, setShowDiag] = useState(false);

  useEffect(() => {
    setStatus(audioManager.getStatus());
    return audioManager.subscribe((next) => setStatus(next));
  }, []);

  if (activeModal !== 'audio') return null;

  const updatePref = (key, val) => {
    audioManager.unlock();
    audioManager.setPrefs({ [key]: val });
  };

  return (
    <div className="pv-overlay pv-modal-overlay" role="dialog" aria-label="Configuración de audio y accesibilidad">
      <div className="pv-panel pv-modal-card" style={{ maxWidth: 470 }}>
        <div className="pv-modal-header">
          <div>
            <span className="pv-badge">Opciones</span>
            <h2 className="pv-modal-title">Audio y Animaciones</h2>
          </div>
          <button type="button" className="pv-close-btn" onClick={closeModal} aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="pv-audio-controls">
          {status.needsUnlock && (
            <button
              type="button"
              className="pv-btn pv-btn-sm"
              onClick={() => {
                audioManager.unlock();
                audioManager.playSfx('bouquet');
              }}
            >
              🔈 Tocar para activar el sonido
            </button>
          )}

          <label className="pv-slider-row">
            <span>🎵 Música relajante ({Math.round(status.musicVolume * 100)}%)</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={status.musicVolume}
              onChange={(e) => updatePref('musicVolume', Number(e.target.value))}
            />
          </label>

          <label className="pv-slider-row">
            <span>🌿 Ambiente de jardín ({Math.round(status.ambientVolume * 100)}%)</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={status.ambientVolume}
              onChange={(e) => updatePref('ambientVolume', Number(e.target.value))}
            />
          </label>

          <label className="pv-slider-row">
            <span>✨ Efectos de sonido ({Math.round(status.sfxVolume * 100)}%)</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={status.sfxVolume}
              onChange={(e) => updatePref('sfxVolume', Number(e.target.value))}
            />
          </label>

          <label className="pv-checkbox-row">
            <input
              type="checkbox"
              checked={status.muted}
              onChange={(e) => updatePref('muted', e.target.checked)}
            />
            <span>Silenciar todo el audio</span>
          </label>

          <label className="pv-checkbox-row">
            <input
              type="checkbox"
              checked={reduceAnimations}
              onChange={(e) => setReduceAnimations(e.target.checked)}
            />
            <span>Reducir animaciones y movimiento de cámara</span>
          </label>

          {import.meta.env.DEV && (
            <div className="pv-audio-diag-wrap">
              <button
                type="button"
                className="pv-btn pv-btn-secondary pv-btn-sm"
                onClick={() => setShowDiag((v) => !v)}
              >
                {showDiag ? 'Ocultar diagnóstico de audio' : '🔍 Diagnóstico de audio (Dev)'}
              </button>
              {showDiag && (
                <div className="pv-audio-diag-panel">
                  <div>AudioContext: <strong>{status.contextState}</strong></div>
                  <div>Último resume(): <strong>{status.lastResumeResult}</strong></div>
                  <div>Música: <strong>{status.musicActive ? 'Activa' : 'Inactiva'}</strong></div>
                  <div>Silenciado: <strong>{status.muted ? 'Sí' : 'No'}</strong></div>
                  <div>
                    Volúmenes: M {Math.round(status.musicVolume * 100)}% · A{' '}
                    {Math.round(status.ambientVolume * 100)}% · E{' '}
                    {Math.round(status.sfxVolume * 100)}%
                  </div>
                  <div>Último error: <strong>{status.lastError || 'Ninguno'}</strong></div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pv-modal-footer-right" style={{ marginTop: 18, justifyContent: 'space-between' }}>
          <button
            type="button"
            className="pv-btn pv-btn-secondary pv-btn-sm"
            onClick={() => {
              audioManager.unlock();
              audioManager.playSfx('bouquet');
            }}
          >
            🔔 Probar sonido
          </button>
          <button type="button" className="pv-btn" onClick={closeModal}>
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
