import { useState } from 'react';
import { FLOWER_SPECIES } from '../../constants/gameConfig.js';
import { getCharacterById } from '../../features/characters/characterCatalog.js';
import { buildJournalSummary } from '../../features/journal/journalLogic.js';
import { MARKET_CATALOG } from '../../features/market/marketCatalog.js';
import { getResidentLocationHint } from '../../features/npcs/npcBehavior.js';
import { formatPetals } from '../../features/progression/economy.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { CharacterPortrait } from './CharacterPortrait.jsx';
import { PixelFlowerIcon } from './PixelFlowerIcon.jsx';

/**
 * Diario del valle — Cuaderno artesanal de recuerdos, vecinos, cartas y progresión.
 */
export function JournalModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);

  const petals = useProgressionStore((s) => s.petals);
  const xp = useProgressionStore((s) => s.xp);
  const activeOrder = useProgressionStore((s) => s.activeOrder);
  const unlockedSpecies = useProgressionStore((s) => s.unlockedSpecies);
  const affinityByCharacter = useProgressionStore((s) => s.affinityByCharacter);
  const completedChapterIds = useProgressionStore((s) => s.completedChapterIds);
  const completedOrders = useProgressionStore((s) => s.completedOrders);
  const receivedLetters = useProgressionStore((s) => s.receivedLetters);
  const readLetterIds = useProgressionStore((s) => s.readLetterIds);
  const markLetterRead = useProgressionStore((s) => s.markLetterRead);

  const [tab, setTab] = useState('neighbors'); // 'neighbors' | 'letters' | 'history' | 'progress'
  const [selectedCharId, setSelectedCharId] = useState('elena');
  const [selectedLetter, setSelectedLetter] = useState(null);

  if (activeModal !== 'journal') return null;

  const summary = buildJournalSummary({
    petals,
    xp,
    affinityByCharacter,
    completedChapterIds,
    completedOrders,
    receivedLetters,
    readLetterIds,
  });

  const selectedChar =
    summary.characters.find((c) => c.id === selectedCharId) || summary.characters[0];

  const handleOpenLetter = (letter) => {
    audioManager.playSfx('letterOpen');
    markLetterRead(letter.id);
    setSelectedLetter(letter);
  };

  return (
    <div
      className="pv-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Diario del valle"
    >
      <div className="pv-modal-card pv-journal-modal">
        <div className="pv-board-header">
          <div>
            <div className="pv-eyebrow">Cuaderno de recuerdos de Petal Valley</div>
            <h2>📖 Diario del valle</h2>
          </div>
          <div className="pv-board-header-actions">
            <button
              type="button"
              className="pv-btn pv-btn-secondary pv-btn-sm"
              onClick={() => openModal('orders')}
            >
              ✉️ Cartas
            </button>
            <button type="button" className="pv-close-btn" onClick={closeModal} aria-label="Cerrar">
              ✕
            </button>
          </div>
        </div>

        <div className="pv-board-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'neighbors'}
            className={`pv-board-tab ${tab === 'neighbors' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('neighbors');
              setSelectedLetter(null);
            }}
          >
            Vecinos ({summary.characters.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'letters'}
            className={`pv-board-tab ${tab === 'letters' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('letters');
              setSelectedLetter(null);
            }}
          >
            Cartas ({summary.receivedLetters.length})
            {summary.unreadLettersCount > 0 && (
              <span className="pv-tab-dot">{summary.unreadLettersCount}</span>
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'history'}
            className={`pv-board-tab ${tab === 'history' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('history');
              setSelectedLetter(null);
            }}
          >
            Entregas ({summary.totalCompletedOrders})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'progress'}
            className={`pv-board-tab ${tab === 'progress' ? 'is-active' : ''}`}
            onClick={() => {
              setTab('progress');
              setSelectedLetter(null);
            }}
          >
            Florista
          </button>
        </div>

        <div className="pv-board-scroll">
          {/* Tab 1: Characters & Story Chapters (no spoilers) */}
          {tab === 'neighbors' && selectedChar && (
            <div className="pv-journal-neighbors-layout">
              <div className="pv-journal-char-list">
                {summary.characters.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`pv-journal-char-btn ${c.id === selectedChar.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      audioManager.playSfx('menu');
                      setSelectedCharId(c.id);
                    }}
                  >
                    <CharacterPortrait characterId={c.id} expression="neutral" size={44} />
                    <div>
                      <strong>{c.name}</strong>
                      <span>
                        {c.isMerchant
                          ? '🏪 Mercado Botánico'
                          : `${'🌿'.repeat(c.affinity.tier.leaves)} ${c.story.completedCount}/${c.story.totalCount}`}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pv-journal-char-detail">
                <div className="pv-journal-char-head">
                  <CharacterPortrait
                    characterId={selectedChar.id}
                    expression={selectedChar.isMerchant || selectedChar.story?.completedCount > 0 ? 'happy' : 'neutral'}
                    size={76}
                  />
                  <div>
                    <h3>{selectedChar.name}</h3>
                    <div className="pv-neighbor-epithet">{selectedChar.epithet}</div>
                    {selectedChar.isMerchant ? (
                      <div className="pv-affinity-badge">🏪 Comerciante del valle</div>
                    ) : (
                      <div className="pv-affinity-badge">
                        {'🌿'.repeat(selectedChar.affinity.tier.leaves)} {selectedChar.affinity.tier.label}
                        {' '}({selectedChar.affinity.points} pts)
                      </div>
                    )}
                  </div>
                </div>

                <p className="pv-journal-bio">{selectedChar.bio}</p>

                <div className="pv-journal-section">
                  <h4>Flores favoritas</h4>
                  <div className="pv-order-req-list is-compact">
                    {selectedChar.favoriteFlowers.map((sp) => (
                      <div key={sp} className="pv-order-req-chip">
                        <PixelFlowerIcon species={sp} size={18} />
                        <span>{FLOWER_SPECIES[sp]?.shortName || sp}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedChar.tip && (
                  <div className="pv-journal-tip">
                    <strong>Nota de {selectedChar.name}:</strong> «{selectedChar.tip}»
                  </div>
                )}

                {!selectedChar.isMerchant && selectedChar.story && (
                  <div className="pv-journal-section">
                    <h4>
                      Capítulos descubiertos ({selectedChar.story.completedCount}/
                      {selectedChar.story.totalCount})
                    </h4>
                    {selectedChar.story.completedChapters.length === 0 ? (
                      <p className="pv-muted-text">
                        Aún no has completado capítulos con {selectedChar.name}. Revisa sus cartas en
                        el tablón del invernadero.
                      </p>
                    ) : (
                      <ul className="pv-journal-chapters">
                        {selectedChar.story.completedChapters.map((ch) => (
                          <li key={ch.chapterId}>
                            <strong>
                              Cap. {ch.chapterNumber}: {ch.title}
                            </strong>
                            <span>{ch.summary}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {selectedChar.story.completedCount < selectedChar.story.totalCount && (
                      <p className="pv-muted-text" style={{ marginTop: 8 }}>
                        Quedan {selectedChar.story.totalCount - selectedChar.story.completedCount}{' '}
                        capítulo(s) por descubrir en su historia.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 2: Received Letters Archive */}
          {tab === 'letters' && (
            selectedLetter ? (
              <div className="pv-letter-reader pv-envelope-open-anim">
                <button
                  type="button"
                  className="pv-link-back"
                  onClick={() => setSelectedLetter(null)}
                >
                  ← Volver a las cartas
                </button>
                <div className="pv-letter-reader-head">
                  <CharacterPortrait
                    characterId={selectedLetter.characterId}
                    expression={selectedLetter.expression || 'happy'}
                    size={68}
                  />
                  <div>
                    <h3>{selectedLetter.title}</h3>
                    <div className="pv-letter-from">
                      De: <strong>{getCharacterById(selectedLetter.characterId)?.name}</strong>
                    </div>
                  </div>
                </div>
                <div className="pv-letter-body-text">{selectedLetter.text}</div>
              </div>
            ) : (
              <div className="pv-mailbox-list">
                {summary.receivedLetters.length === 0 ? (
                  <div className="pv-board-empty">
                    Las cartas de agradecimiento y notas especiales del valle se guardarán aquí para
                    que puedas volver a leerlas cuando quieras.
                  </div>
                ) : (
                  summary.receivedLetters.map((letter) => {
                    const isUnread = !readLetterIds.includes(letter.id);
                    const char = getCharacterById(letter.characterId);
                    return (
                      <button
                        key={letter.id}
                        type="button"
                        className={`pv-mail-row ${isUnread ? 'is-unread' : ''}`}
                        onClick={() => handleOpenLetter(letter)}
                      >
                        <CharacterPortrait
                          characterId={letter.characterId}
                          expression={letter.expression || 'happy'}
                          size={44}
                        />
                        <div className="pv-mail-row-text">
                          <strong>
                            {letter.title}{' '}
                            {isUnread && <span className="pv-unread-pill">Nueva</span>}
                          </strong>
                          <span>De {char?.name}</span>
                        </div>
                        <span className="pv-mail-open-hint">Leer →</span>
                      </button>
                    );
                  })
                )}
              </div>
            )
          )}

          {/* Tab 3: Completed Orders History */}
          {tab === 'history' && (
            <div className="pv-history-list">
              {summary.completedOrders.length === 0 ? (
                <div className="pv-board-empty">
                  Todavía no entregaste encargos. ¡Cuando completes tu primer ramo para un vecino,
                  quedará registrado aquí!
                </div>
              ) : (
                summary.completedOrders.map((rec, idx) => {
                  const char = getCharacterById(rec.characterId);
                  return (
                    <div key={`${rec.orderId}-${idx}`} className="pv-history-row">
                      <CharacterPortrait characterId={rec.characterId} expression="happy" size={42} />
                      <div className="pv-history-text">
                        <strong>{rec.title}</strong>
                        <span>Para {char?.name || 'Vecino'}</span>
                      </div>
                      <div className="pv-history-rewards">
                        <span>🌸 +{rec.petalsEarned}</span>
                        <span>✨ +{rec.xpEarned} XP</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Tab 4: Florist Progress & Economy */}
          {tab === 'progress' && (
            <div className="pv-progress-panel">
              <div className="pv-progress-hero">
                <div>
                  <span className="pv-letter-badge is-story">
                    Nivel {summary.levelProgress.level}
                  </span>
                  <h3>{summary.levelProgress.title}</h3>
                  <div className="pv-xp-bar-wrap">
                    <div
                      className="pv-xp-bar-fill"
                      style={{ width: `${Math.round(summary.levelProgress.progressRatio * 100)}%` }}
                    />
                  </div>
                  <small className="pv-muted-text">
                    {summary.levelProgress.isMaxLevel
                      ? `Nivel máximo alcanzado (${summary.levelProgress.totalXp} XP totales)`
                      : `${summary.levelProgress.currentLevelXp} / ${summary.levelProgress.xpForNextLevel} XP · Faltan ${Math.max(0, summary.levelProgress.xpForNextLevel - summary.levelProgress.currentLevelXp)} XP para Nivel ${summary.levelProgress.level + 1}`}
                  </small>
                </div>

                <div className="pv-petals-wallet">
                  <div className="pv-petals-amount">🌸 {formatPetals(summary.petals)}</div>
                  <p className="pv-market-teaser">
                    Visita el <strong>Mercado Botánico</strong> de Amelia para desbloquear nuevas
                    especies, regaderas y papelería exclusiva.
                  </p>
                </div>
              </div>

              {activeOrder && (
                <div className="pv-board-info-banner" style={{ marginTop: 10 }}>
                  📍 <strong>Encargo activo:</strong> {activeOrder.title} —{' '}
                  {getResidentLocationHint(activeOrder.characterId)}
                </div>
              )}

              {(() => {
                const allSpecies = Object.values(FLOWER_SPECIES);
                const unlockedSet = new Set(unlockedSpecies || []);
                const discovered = allSpecies.filter(
                  (sp) => !sp.unlockable || unlockedSet.has(sp.id)
                );
                return (
                  <div className="pv-journal-section" style={{ marginTop: 14 }}>
                    <h4>
                      Herbario y Colección Botánica (Especies descubiertas: {discovered.length}/
                      {allSpecies.length})
                    </h4>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                        gap: 8,
                        marginTop: 8,
                      }}
                    >
                      {discovered.map((sp) => (
                        <div
                          key={sp.id}
                          style={{
                            display: 'flex',
                            gap: 8,
                            alignItems: 'center',
                            background: '#fbf5e8',
                            border: '1px solid #d7c7aa',
                            borderRadius: 10,
                            padding: '6px 8px',
                          }}
                        >
                          <PixelFlowerIcon species={sp.id} size={28} />
                          <div style={{ fontSize: 12, lineHeight: 1.3 }}>
                            <strong>{sp.name}</strong>
                            {sp.scientificName && (
                              <div style={{ fontStyle: 'italic', color: '#6b5c4d', fontSize: 11 }}>
                                {sp.scientificName}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {(() => {
                const nextUnlocks = MARKET_CATALOG.filter(
                  (item) => item.requiredLevel > summary.levelProgress.level
                )
                  .sort((a, b) => a.requiredLevel - b.requiredLevel)
                  .slice(0, 3);
                if (nextUnlocks.length === 0) return null;
                return (
                  <div className="pv-journal-section" style={{ marginTop: 12 }}>
                    <h4>Próximos desbloqueos en el Mercado Botánico</h4>
                    <div className="pv-order-req-list is-compact">
                      {nextUnlocks.map((u) => (
                        <div key={u.id} className="pv-order-req-chip">
                          <span>
                            Nv. {u.requiredLevel}: <strong>{u.name}</strong> ({u.price} 🌸)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div className="pv-journal-stats-grid">
                <div className="pv-stat-box">
                  <strong>{summary.totalCompletedChapters}/{summary.totalNarrativeChapters}</strong>
                  <span>Capítulos descubiertos</span>
                </div>
                <div className="pv-stat-box">
                  <strong>{summary.totalCompletedOrders}</strong>
                  <span>Encargos entregados</span>
                </div>
                <div className="pv-stat-box">
                  <strong>{summary.receivedLetters.length}</strong>
                  <span>Cartas guardadas</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
