import { useEffect, useState } from 'react';
import { getAffinityProgress } from '../../features/characters/characterAffinity.js';
import { getAllCharacters, getCharacterById } from '../../features/characters/characterCatalog.js';
import {
  getCharacterStoryProgress,
  WELCOME_BOARD_LETTER,
} from '../../features/narrative/narrativeEngine.js';
import { getResidentLocationHint } from '../../features/npcs/npcBehavior.js';
import { cancelPendingPhysicalDelivery } from '../../features/orders/orderService.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { CharacterDialogue } from './CharacterDialogue.jsx';
import { CharacterPortrait } from './CharacterPortrait.jsx';
import { OrderCard } from './OrderCard.jsx';
import { OrderRequirements } from './OrderRequirements.jsx';

export function OrderBoardModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  const openBouquetModal = useGameStore((s) => s.openBouquetModal);
  const showNotice = useGameStore((s) => s.showNotice);

  const availableOrders = useProgressionStore((s) => s.availableOrders);
  const activeOrder = useProgressionStore((s) => s.activeOrder);
  const pendingDelivery = useProgressionStore((s) => s.pendingDelivery);
  const completedOrders = useProgressionStore((s) => s.completedOrders);
  const completedChapterIds = useProgressionStore((s) => s.completedChapterIds);
  const affinityByCharacter = useProgressionStore((s) => s.affinityByCharacter);
  const receivedLetters = useProgressionStore((s) => s.receivedLetters);
  const readLetterIds = useProgressionStore((s) => s.readLetterIds);
  const hasSeenWelcomeLetter = useProgressionStore((s) => s.hasSeenWelcomeLetter);

  const acceptOrder = useProgressionStore((s) => s.acceptOrder);
  const abandonActiveOrder = useProgressionStore((s) => s.abandonActiveOrder);
  const markWelcomeSeen = useProgressionStore((s) => s.markWelcomeSeen);
  const markLetterRead = useProgressionStore((s) => s.markLetterRead);

  const [tab, setTab] = useState('available'); // 'available' | 'active' | 'mailbox' | 'neighbors'
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedMail, setSelectedMail] = useState(null);
  const [justAcceptedDialogue, setJustAcceptedDialogue] = useState(null);
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [confirmCancelDelivery, setConfirmCancelDelivery] = useState(false);

  useEffect(() => {
    if (activeModal === 'orders') {
      audioManager.playSfx('letterOpen');
      setSelectedOrder(null);
      setSelectedMail(null);
      setJustAcceptedDialogue(null);
      setConfirmAbandon(false);
      if (activeOrder) {
        setTab('active');
      } else {
        setTab('available');
      }
    }
  }, [activeModal, activeOrder]);

  if (activeModal !== 'orders') return null;

  const unreadLetters = receivedLetters.filter((l) => !readLetterIds.includes(l.id));
  const allCharacters = getAllCharacters();

  const handleOpenLetter = (order) => {
    audioManager.playSfx('letterOpen');
    setSelectedOrder(order);
    setJustAcceptedDialogue(null);
  };

  const handleAccept = (order) => {
    const res = acceptOrder(order.id);
    if (!res.ok) {
      showNotice('Encargo en curso', res.reason);
      return;
    }
    audioManager.playSfx('orderAccept');
    const char = getCharacterById(order.characterId);
    setJustAcceptedDialogue({
      characterId: order.characterId,
      expression: order.acceptDialogue?.expression || 'happy',
      text:
        order.acceptDialogue?.text ||
        '¡Gracias por aceptar mi encargo! Pasaré a buscar el ramo cuando esté listo.',
      orderTitle: order.title,
      speakerName: char?.name || 'Vecino',
    });
    setSelectedOrder(null);
    setTab('active');
  };

  const handlePrepareOrder = () => {
    audioManager.playSfx('menu');
    openBouquetModal('order');
  };

  const handleAbandon = () => {
    const res = abandonActiveOrder();
    if (res.ok) {
      if (res.refundedFlowers) {
        useGardenStore.getState().refundFlowersToInventory(res.refundedFlowers);
      }
      audioManager.playSfx('paper');
      setConfirmAbandon(false);
      setConfirmCancelDelivery(false);
      setJustAcceptedDialogue(null);
      setTab('available');
      showNotice(
        'Encargo devuelto al tablón',
        res.refundedFlowers
          ? 'Devolvimos tus flores reservadas a la mochila sin penalización.'
          : 'No perdiste flores ni progreso. Puedes retomarlo cuando quieras.'
      );
    }
  };

  const handleCancelPendingDelivery = () => {
    const res = cancelPendingPhysicalDelivery();
    if (res.ok) {
      audioManager.playSfx('paper');
      setConfirmCancelDelivery(false);
      showNotice('Ramo desarmado', 'Las flores reservadas volvieron a tu mochila.');
    }
  };

  const handleOpenMail = (letter) => {
    audioManager.playSfx('letterOpen');
    markLetterRead(letter.id);
    setSelectedMail(letter);
  };

  return (
    <div className="pv-modal-backdrop" role="dialog" aria-modal="true" aria-label="Cartas del valle">
      <div className="pv-modal-card pv-board-modal">
        <div className="pv-board-header">
          <div>
            <div className="pv-eyebrow">Tablón artesanal del invernadero</div>
            <h2>✉️ Cartas del valle</h2>
          </div>
          <div className="pv-board-header-actions">
            <button
              type="button"
              className="pv-btn pv-btn-secondary pv-btn-sm"
              onClick={() => openModal('journal')}
            >
              📖 Diario
            </button>
            <button type="button" className="pv-close-btn" onClick={closeModal} aria-label="Cerrar">
              ✕
            </button>
          </div>
        </div>

        {/* First-time welcome letter */}
        {!hasSeenWelcomeLetter ? (
          <div className="pv-welcome-letter-sheet pv-envelope-open-anim">
            <div className="pv-welcome-seal">🌸</div>
            <h3>{WELCOME_BOARD_LETTER.title}</h3>
            <div className="pv-letter-body-text">{WELCOME_BOARD_LETTER.text}</div>
            <div className="pv-welcome-actions">
              <button
                type="button"
                className="pv-btn pv-btn-primary"
                onClick={() => {
                  audioManager.playSfx('letterOpen');
                  markWelcomeSeen();
                }}
              >
                Abrir el tablón de cartas
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Navigation tabs */}
            <div className="pv-board-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'available'}
                className={`pv-board-tab ${tab === 'available' ? 'is-active' : ''}`}
                onClick={() => {
                  setTab('available');
                  setSelectedOrder(null);
                  setSelectedMail(null);
                }}
              >
                Nuevas cartas ({availableOrders.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'active'}
                className={`pv-board-tab ${tab === 'active' ? 'is-active' : ''}`}
                onClick={() => {
                  setTab('active');
                  setSelectedOrder(null);
                  setSelectedMail(null);
                }}
              >
                Encargo activo {activeOrder ? '•' : ''}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'mailbox'}
                className={`pv-board-tab ${tab === 'mailbox' ? 'is-active' : ''}`}
                onClick={() => {
                  setTab('mailbox');
                  setSelectedOrder(null);
                  setSelectedMail(null);
                }}
              >
                Buzón ({receivedLetters.length})
                {unreadLetters.length > 0 && (
                  <span className="pv-tab-dot">{unreadLetters.length}</span>
                )}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'neighbors'}
                className={`pv-board-tab ${tab === 'neighbors' ? 'is-active' : ''}`}
                onClick={() => {
                  setTab('neighbors');
                  setSelectedOrder(null);
                  setSelectedMail(null);
                }}
              >
                Vecinos
              </button>
            </div>

            <div className="pv-board-scroll">
              {/* Reading a specific order letter */}
              {selectedOrder && (
                <div className="pv-letter-reader pv-envelope-open-anim">
                  <button
                    type="button"
                    className="pv-link-back"
                    onClick={() => setSelectedOrder(null)}
                  >
                    ← Volver a las cartas
                  </button>

                  <div className="pv-letter-reader-head">
                    <CharacterPortrait
                      characterId={selectedOrder.characterId}
                      expression="neutral"
                      size={72}
                    />
                    <div>
                      <span className="pv-letter-badge is-story">
                        {selectedOrder.category === 'narrative'
                          ? `Historia · Capítulo ${selectedOrder.chapterNumber}`
                          : 'Encargo del valle'}
                      </span>
                      <h3>{selectedOrder.title}</h3>
                      <div className="pv-letter-from">
                        De: <strong>{getCharacterById(selectedOrder.characterId)?.name}</strong> ·{' '}
                        {getCharacterById(selectedOrder.characterId)?.epithet}
                      </div>
                    </div>
                  </div>

                  <div className="pv-letter-body-text">{selectedOrder.letterText}</div>

                  <div className="pv-letter-req-box">
                    <h4>Flores solicitadas</h4>
                    <OrderRequirements requirements={selectedOrder.requirements} />
                    <div className="pv-letter-rewards pv-letter-rewards-lg">
                      <span>🌸 {selectedOrder.rewards.petals} Pétalos</span>
                      <span>✨ +{selectedOrder.rewards.xp} XP</span>
                      <span>🌿 +{selectedOrder.rewards.affinity} afinidad</span>
                    </div>
                  </div>

                  <div className="pv-letter-reader-actions">
                    {activeOrder ? (
                      <p className="pv-board-hint">
                        Ya tienes un encargo activo («{activeOrder.title}»). Complétalo o devuélvelo
                        al tablón para aceptar este.
                      </p>
                    ) : (
                      <button
                        type="button"
                        className="pv-btn pv-btn-primary"
                        onClick={() => handleAccept(selectedOrder)}
                      >
                        Aceptar encargo
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Reading a follow-up letter in mailbox */}
              {!selectedOrder && selectedMail && (
                <div className="pv-letter-reader pv-envelope-open-anim">
                  <button
                    type="button"
                    className="pv-link-back"
                    onClick={() => setSelectedMail(null)}
                  >
                    ← Volver al buzón
                  </button>
                  <div className="pv-letter-reader-head">
                    <CharacterPortrait
                      characterId={selectedMail.characterId}
                      expression={selectedMail.expression || 'happy'}
                      size={72}
                    />
                    <div>
                      <span className="pv-letter-badge">Carta recibida</span>
                      <h3>{selectedMail.title}</h3>
                      <div className="pv-letter-from">
                        De: <strong>{getCharacterById(selectedMail.characterId)?.name}</strong>
                      </div>
                    </div>
                  </div>
                  <div className="pv-letter-body-text">{selectedMail.text}</div>
                </div>
              )}

              {/* Tab 1: Available Orders */}
              {!selectedOrder && !selectedMail && tab === 'available' && (
                <div className="pv-board-cards-grid">
                  {activeOrder && (
                    <div className="pv-board-info-banner">
                      Tienes un encargo activo: <strong>{activeOrder.title}</strong>. Puedes
                      prepararlo ahora o seguir creando regalos personales cuando quieras.
                    </div>
                  )}
                  {availableOrders.length === 0 ? (
                    <div className="pv-board-empty">
                      No hay más cartas pendientes en este momento. ¡Completa tu encargo activo para
                      recibir nuevas notas del valle!
                    </div>
                  ) : (
                    availableOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        onOpenLetter={handleOpenLetter}
                      />
                    ))
                  )}
                </div>
              )}

              {/* Tab 2: Active Order */}
              {!selectedOrder && !selectedMail && tab === 'active' && (
                <div className="pv-active-order-panel">
                  {justAcceptedDialogue && (
                    <CharacterDialogue
                      characterId={justAcceptedDialogue.characterId}
                      expression={justAcceptedDialogue.expression}
                      text={justAcceptedDialogue.text}
                      badge="Encargo aceptado"
                    />
                  )}

                  {!activeOrder ? (
                    <div className="pv-board-empty">
                      <p>No tienes ningún encargo activo en este momento.</p>
                      <button
                        type="button"
                        className="pv-btn pv-btn-primary"
                        onClick={() => setTab('available')}
                      >
                        Explorar nuevas cartas
                      </button>
                    </div>
                  ) : (
                    <div className="pv-letter-reader">
                      <div className="pv-letter-reader-head">
                        <CharacterPortrait
                          characterId={activeOrder.characterId}
                          expression="neutral"
                          size={68}
                        />
                        <div>
                          <span className="pv-letter-badge is-story">
                            {activeOrder.category === 'narrative'
                              ? `Encargo activo · Capítulo ${activeOrder.chapterNumber}`
                              : 'Encargo activo'}
                          </span>
                          <h3>{activeOrder.title}</h3>
                          <div className="pv-letter-from">
                            Para: <strong>{getCharacterById(activeOrder.characterId)?.name}</strong>
                          </div>
                        </div>
                      </div>

                      <div className="pv-letter-body-text">{activeOrder.letterText}</div>

                      <div className="pv-letter-req-box">
                        <h4>Requisitos del ramo</h4>
                        <OrderRequirements requirements={activeOrder.requirements} />
                        <div className="pv-letter-rewards pv-letter-rewards-lg">
                          <span>🌸 {activeOrder.rewards.petals} Pétalos</span>
                          <span>✨ +{activeOrder.rewards.xp} XP</span>
                          <span>🌿 +{activeOrder.rewards.affinity} afinidad</span>
                        </div>
                        <div className="pv-board-hint" style={{ marginTop: 8 }}>
                          📍 {getResidentLocationHint(activeOrder.characterId)}
                        </div>
                      </div>

                      {pendingDelivery && pendingDelivery.orderId === activeOrder.id && (
                        <div className="pv-board-info-banner" style={{ marginTop: 10 }}>
                          <strong>💐 Ramo preparado para entrega presencial</strong>
                          <div>
                            Lleva el ramo a {getCharacterById(activeOrder.characterId)?.name} en el Jardín del Valle para entregarlo en persona.
                          </div>
                          {!confirmCancelDelivery ? (
                            <button
                              type="button"
                              className="pv-btn pv-btn-secondary pv-btn-sm"
                              style={{ marginTop: 8 }}
                              onClick={() => setConfirmCancelDelivery(true)}
                            >
                              ↩️ Cancelar ramo y devolver flores
                            </button>
                          ) : (
                            <div className="pv-inline-confirm" style={{ marginTop: 8 }}>
                              <span>¿Devolver las flores reservadas a la mochila?</span>
                              <button
                                type="button"
                                className="pv-btn pv-btn-danger pv-btn-sm"
                                onClick={handleCancelPendingDelivery}
                              >
                                Sí, devolver
                              </button>
                              <button
                                type="button"
                                className="pv-btn pv-btn-secondary pv-btn-sm"
                                onClick={() => setConfirmCancelDelivery(false)}
                              >
                                Mantener
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="pv-active-order-actions">
                        <button
                          type="button"
                          className="pv-btn pv-btn-primary"
                          onClick={handlePrepareOrder}
                        >
                          💐 Preparar encargo
                        </button>
                        {!confirmAbandon ? (
                          <button
                            type="button"
                            className="pv-btn pv-btn-secondary"
                            onClick={() => setConfirmAbandon(true)}
                          >
                            Devolver al tablón
                          </button>
                        ) : (
                          <div className="pv-inline-confirm">
                            <span>¿Devolver sin penalización?</span>
                            <button
                              type="button"
                              className="pv-btn pv-btn-danger pv-btn-sm"
                              onClick={handleAbandon}
                            >
                              Sí, devolver
                            </button>
                            <button
                              type="button"
                              className="pv-btn pv-btn-secondary pv-btn-sm"
                              onClick={() => setConfirmAbandon(false)}
                            >
                              Cancelar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Received Follow-up Letters */}
              {!selectedOrder && !selectedMail && tab === 'mailbox' && (
                <div className="pv-mailbox-list">
                  {receivedLetters.length === 0 ? (
                    <div className="pv-board-empty">
                      Todavía no has recibido cartas de agradecimiento. Cuando completes capítulos
                      narrativos, las respuestas de los vecinos llegarán aquí.
                    </div>
                  ) : (
                    [...receivedLetters].reverse().map((letter) => {
                      const isUnread = !readLetterIds.includes(letter.id);
                      const char = getCharacterById(letter.characterId);
                      return (
                        <button
                          key={letter.id}
                          type="button"
                          className={`pv-mail-row ${isUnread ? 'is-unread' : ''}`}
                          onClick={() => handleOpenMail(letter)}
                        >
                          <CharacterPortrait
                            characterId={letter.characterId}
                            expression={letter.expression || 'happy'}
                            size={46}
                          />
                          <div className="pv-mail-row-text">
                            <strong>
                              {letter.title} {isUnread && <span className="pv-unread-pill">Nueva</span>}
                            </strong>
                            <span>De {char?.name || 'Vecino'}</span>
                          </div>
                          <span className="pv-mail-open-hint">Leer →</span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}

              {/* Tab 4: Neighbors & History */}
              {!selectedOrder && !selectedMail && tab === 'neighbors' && (
                <div className="pv-neighbors-grid">
                  {allCharacters.map((char) => {
                    const aff = getAffinityProgress(affinityByCharacter[char.id] || 0);
                    const story = getCharacterStoryProgress(char.id, completedChapterIds);
                    const doneCount = completedOrders.filter((o) => o.characterId === char.id).length;
                    return (
                      <div key={char.id} className="pv-neighbor-card">
                        <CharacterPortrait characterId={char.id} expression="neutral" size={56} />
                        <div className="pv-neighbor-info">
                          <div className="pv-neighbor-top">
                            <strong>{char.name}</strong>
                            <span className="pv-affinity-badge">
                              {'🌿'.repeat(aff.tier.leaves)} {aff.tier.label}
                            </span>
                          </div>
                          <div className="pv-neighbor-epithet">{char.epithet}</div>
                          <div className="pv-neighbor-stats">
                            <span>Capítulos: {story.completedCount}/{story.totalCount}</span>
                            <span>·</span>
                            <span>Entregas: {doneCount}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
