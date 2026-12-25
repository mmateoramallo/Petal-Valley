import { useGameStore } from '../../stores/useGameStore.js';
import { AMELIA_PALETTE, AmeliaPilot3D } from './AmeliaPilot3D.jsx';

export const AMELIA_3D_PALETTE = AMELIA_PALETTE;

/**
 * Amelia — Comerciante botánica físicamente presente detrás del mostrador del Mercado Botánico.
 * Usa el modelo piloto rediseñado (`AmeliaPilot3D`) con proporciones compactas cozy y pies en y = 0.00.
 */
export function AmeliaNPC3D({ position = [0, 0, -2.75] }) {
  const openNpcDialogue = useGameStore((s) => s.openNpcDialogue);
  const activeNpcId = useGameStore((s) => s.activeNpcId);
  const activeModal = useGameStore((s) => s.activeModal);

  const isTalking =
    activeNpcId === 'amelia' &&
    (activeModal === 'npc-dialogue' || activeModal === 'market');

  return (
    <AmeliaPilot3D
      id="npc-amelia"
      prompt="[E] Hablar con Amelia"
      subtitle="Comerciante botánica · Mercado Botánico"
      position={position}
      facingY={0}
      onInteract={() => openNpcDialogue('amelia')}
      isTalking={isTalking}
    />
  );
}
