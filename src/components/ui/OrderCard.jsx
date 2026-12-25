import { getCharacterById } from '../../features/characters/characterCatalog.js';
import { CharacterPortrait } from './CharacterPortrait.jsx';
import { OrderRequirements } from './OrderRequirements.jsx';

/**
 * Tarjeta de correspondencia artesanal para un encargo en el tablón «Cartas del valle».
 */
export function OrderCard({ order, onOpenLetter, isActive = false }) {
  const character = getCharacterById(order.characterId);
  if (!character) return null;

  const isNarrative = order.category === 'narrative';

  return (
    <article
      className={`pv-letter-card ${isNarrative ? 'is-narrative' : ''} ${isActive ? 'is-active' : ''}`}
      style={{
        '--seal-color': character.sealColor,
        '--paper-tint': character.paperTint,
      }}
    >
      <div className="pv-letter-card-head">
        <CharacterPortrait characterId={order.characterId} expression="neutral" size={56} />
        <div className="pv-letter-card-meta">
          <div className="pv-letter-card-tags">
            <span className="pv-letter-sender">{character.name}</span>
            {isNarrative ? (
              <span className="pv-letter-badge is-story">
                Capítulo {order.chapterNumber}
              </span>
            ) : (
              <span className="pv-letter-badge">Encargo del valle</span>
            )}
          </div>
          <h3 className="pv-letter-card-title">{order.title}</h3>
          <p className="pv-letter-card-summary">{order.summary}</p>
        </div>
        <div className="pv-wax-seal" aria-hidden="true" title="Carta sellada">
          ✿
        </div>
      </div>

      <OrderRequirements requirements={order.requirements} compact />

      <div className="pv-letter-card-foot">
        <div className="pv-letter-rewards">
          <span>🌸 {order.rewards.petals} Pétalos</span>
          <span>✨ +{order.rewards.xp} XP</span>
          <span>🌿 +{order.rewards.affinity} afinidad</span>
        </div>
        <button
          type="button"
          className="pv-btn pv-btn-primary pv-btn-sm"
          onClick={() => onOpenLetter(order)}
        >
          {isActive ? 'Ver encargo' : 'Abrir carta'}
        </button>
      </div>
    </article>
  );
}
