import { useEffect, useState } from 'react';
import { useGameStore } from '../../stores/useGameStore.js';
import { audioManager } from '../../utils/audioManager.js';

export function AudioSettingsModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const setReduceAnimations = useGameStore((s) => s.setReduceAnimations);

  const [prefs, setPrefs] = useState(() => audioManager.getPrefs());

  useEffect(() => {
    return audioManager.subscribe((next) => setPrefs(next));
  }, []);

  if (activeModal !== 'audio') return null;

  const updatePref = (key, val) => {
    audioManager.unlock();
    audioManager.setPrefs({ [key]: val });
  };

  return (
    <div className="pv-overlay pv-modal-overlay" role="dialog" aria-label="Configuración de audio y accesibilidad">
      <div className="pv-panel pv-modal-card" style={{ maxWidth: 460 }}>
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
          <label className="pv-slider-row">
            <span>🎵 Música relajante ({Math.round(prefs.musicVolume * 100)}%)</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={prefs.musicVolume}
              onChange={(e) => updatePref('musicVolume', Number(e.target.value))}
            />
          </label>

          <label className="pv-slider-row">
            <span>🌿 Ambiente de jardín ({Math.round(prefs.ambientVolume * 100)}%)</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={prefs.ambientVolume}
              onChange={(e) => updatePref('ambientVolume', Number(e.target.value))}
            />
          </label>

          <label className="pv-slider-row">
            <span>✨ Efectos de sonido ({Math.round(prefs.sfxVolume * 100)}%)</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={prefs.sfxVolume}
              onChange={(e) => updatePref('sfxVolume', Number(e.target.value))}
            />
          </label>

          <label className="pv-checkbox-row">
            <input
              type="checkbox"
              checked={prefs.muted}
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
        </div>

        <div className="pv-modal-footer-right" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
          <button type="button" className="pv-btn" onClick={closeModal}>
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
