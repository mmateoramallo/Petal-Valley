import { BouquetPreview } from '../../features/bouquet/BouquetPreview.jsx';
import { getCharacterById } from '../../features/characters/characterCatalog.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { CharacterDialogue } from './CharacterDialogue.jsx';

/**
 * Secuencia cálida y emotiva al entregar un encargo en Petal Valley 2.0.
 */
export function OrderCompletionModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);

  const completion = useProgressionStore((s) => s.pendingCompletion);
  const clearPendingCompletion = useProgressionStore((s) => s.clearPendingCompletion);

  if (activeModal !== 'order-complete' || !completion) return null;

  const {
    order,
    bouquetSnapshot,
    thankYouDialogue,
    petalsEarned,
    xpEarned,
    levelAfter,
    leveledUp,
    titleAfter,
    affinityEarned,
    affinityTierAfter,
    affinityTierUp,
    hasFollowUpLetter,
    followUpLetterTitle,
  } = completion;

  const character = getCharacterById(order.characterId);

  const handleFinish = (nextModal = 'none') => {
    clearPendingCompletion();
    if (nextModal === 'none') {
      closeModal();
    } else {
      openModal(nextModal);
    }
  };

  return (
    <div
      className="pv-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Encargo entregado"
    >
      <div className="pv-modal-card pv-completion-modal pv-envelope-open-anim">
        <div className="pv-completion-top">
          <span className="pv-letter-badge is-story">
            {order.category === 'narrative'
              ? `Capítulo ${order.chapterNumber} completado`
              : 'Encargo entregado'}
          </span>
          <h2>💐 {order.title}</h2>
        </div>

        <div className="pv-completion-layout">
          <div className="pv-completion-bouquet-box">
            <BouquetPreview
              items={bouquetSnapshot?.items || []}
              wrapping={bouquetSnapshot?.wrapping || 'kraft'}
              ribbon={bouquetSnapshot?.ribbon || 'white'}
              showWrap
              size={190}
            />
          </div>

          <div className="pv-completion-story">
            <CharacterDialogue
              characterId={order.characterId}
              expression={thankYouDialogue?.expression || 'happy'}
              text={thankYouDialogue?.text || '¡Muchas gracias por este ramo tan hermoso!'}
              portraitSize={74}
            />

            <div className="pv-completion-rewards">
              <div className="pv-reward-pill">
                <strong>+{petalsEarned}</strong>
                <span>🌸 Pétalos</span>
              </div>
              <div className="pv-reward-pill">
                <strong>+{xpEarned}</strong>
                <span>✨ Experiencia</span>
              </div>
              <div className="pv-reward-pill">
                <strong>+{affinityEarned}</strong>
                <span>
                  {'🌿'.repeat(affinityTierAfter?.leaves || 1)} {character?.name}
                </span>
              </div>
            </div>

            {leveledUp && (
              <div className="pv-celebration-banner is-levelup">
                ✨ ¡Subiste a <strong>Nivel {levelAfter}</strong> — {titleAfter}!
              </div>
            )}

            {affinityTierUp && (
              <div className="pv-celebration-banner is-affinity">
                🌿 Tu vínculo con <strong>{character?.name}</strong> ahora es:{' '}
                <strong>{affinityTierAfter?.label}</strong>
              </div>
            )}

            {hasFollowUpLetter && (
              <div className="pv-followup-notice">
                ✉️ Llegó una carta de seguimiento al tablón: <strong>«{followUpLetterTitle}»</strong>
              </div>
            )}
          </div>
        </div>

        <div className="pv-completion-actions">
          {hasFollowUpLetter && (
            <button
              type="button"
              className="pv-btn pv-btn-secondary"
              onClick={() => handleFinish('orders')}
            >
              ✉️ Ver carta en el tablón
            </button>
          )}
          <button
            type="button"
            className="pv-btn pv-btn-primary"
            onClick={() => handleFinish('none')}
          >
            Volver al invernadero
          </button>
        </div>
      </div>
    </div>
  );
}
