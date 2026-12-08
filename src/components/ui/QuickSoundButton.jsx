import { useEffect, useState } from 'react';
import { audioManager } from '../../utils/audioManager.js';

/**
 * Shared discrete HUD sound control for both 2D and 3D modes.
 * Reflects 3 states: enabled, user-muted, or pending unlock/suspended (iOS).
 */
export function QuickSoundButton({ compact = false }) {
  const [status, setStatus] = useState(() => audioManager.getStatus());

  useEffect(() => {
    setStatus(audioManager.getStatus());
    return audioManager.subscribe((next) => setStatus(next));
  }, []);

  let icon = '🔊';
  let label = 'Sonido';
  let extraClass = '';

  if (status.muted) {
    icon = '🔇';
    label = 'Silencio';
  } else if (status.needsUnlock) {
    icon = '🔈';
    label = 'Activar';
    extraClass = 'is-needs-unlock';
  }

  return (
    <button
      type="button"
      className={`pv-mobile-pill-btn pv-quick-sound-btn ${extraClass}`}
      onClick={() => audioManager.toggleQuickMute()}
      title={
        status.needsUnlock
          ? 'Toca para activar o reanudar el audio'
          : status.muted
          ? 'Reactivar sonido'
          : 'Silenciar sonido'
      }
      aria-label={label}
    >
      <span>{icon}</span>
      {(!compact || status.needsUnlock) && <span>{label}</span>}
    </button>
  );
}
