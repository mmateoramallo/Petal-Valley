import { useEffect, useMemo, useRef, useState } from 'react';
import {
  FLOWER_SPECIES,
  GIFT_LIMITS,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from '../../constants/gameConfig.js';
import { BouquetPreview } from '../../features/bouquet/BouquetPreview.jsx';
import { FloralIllustration } from '../../features/bouquet/FloralIllustration.jsx';
import {
  addFlowerToComposition,
  moveFlowerDepth,
  removeFlowerFromComposition,
  summarizeFlowerCounts,
  updateFlowerInComposition,
} from '../../features/bouquet/bouquetEditorLogic.js';
import { encodeGiftToHash } from '../../features/gifts/giftCodec.js';
import { getCharacterById } from '../../features/characters/characterCatalog.js';
import {
  isRibbonUnlocked,
  isSpeciesUnlocked,
  isWrappingUnlocked,
} from '../../features/market/unlockLogic.js';
import {
  cancelPendingPhysicalDelivery,
  deliverActiveOrder,
  prepareBouquetForPhysicalDelivery,
} from '../../features/orders/orderService.js';
import { getResidentLocationHint } from '../../features/npcs/npcBehavior.js';
import { validateBouquetForOrder } from '../../features/orders/orderValidation.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { CharacterPortrait } from './CharacterPortrait.jsx';
import { OrderRequirements } from './OrderRequirements.jsx';

export function BouquetModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const bouquetContext = useGameStore((s) => s.bouquetContext);
  const setBouquetContext = useGameStore((s) => s.setBouquetContext);
  const openModal = useGameStore((s) => s.openModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const showNotice = useGameStore((s) => s.showNotice);

  const inventory = useGardenStore((s) => s.inventory);
  const consumeFlowersForBouquet = useGardenStore((s) => s.consumeFlowersForBouquet);

  const activeOrder = useProgressionStore((s) => s.activeOrder);
  const pendingDelivery = useProgressionStore((s) => s.pendingDelivery);
  const isDelivering = useProgressionStore((s) => s.isDelivering);
  const unlockedSpecies = useProgressionStore((s) => s.unlockedSpecies);
  const unlockedWrappings = useProgressionStore((s) => s.unlockedWrappings);
  const unlockedRibbons = useProgressionStore((s) => s.unlockedRibbons);

  const isOrderMode = bouquetContext === 'order' && Boolean(activeOrder);
  const orderCharacter = activeOrder ? getCharacterById(activeOrder.characterId) : null;

  const [step, setStep] = useState(1);
  const [items, setItems] = useState([]);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [selectedUid, setSelectedUid] = useState(null);

  const [wrapping, setWrapping] = useState('pink');
  const [ribbon, setRibbon] = useState('white');
  const [sender, setSender] = useState('');
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [craftedLink, setCraftedLink] = useState('');
  const [copied, setCopied] = useState(false);

  // Dynamic ResizeObserver measurement of the actual available composition box
  const stageSlotRef = useRef(null);
  const [stageSize, setStageSize] = useState(280);
  const [catalogDrag, setCatalogDrag] = useState(null);
  const catalogDragRef = useRef(null);

  useEffect(() => {
    if (activeModal !== 'bouquet') return undefined;
    const el = stageSlotRef.current;
    if (!el) return undefined;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const fit = Math.floor(Math.min(rect.width - 4, rect.height - 4));
      setStageSize(Math.max(160, Math.min(500, fit)));
    };

    measure();
    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, [activeModal, step, selectedUid]);

  const summary = useMemo(() => summarizeFlowerCounts(items), [items]);
  const selectedFlower = useMemo(
    () => items.find((i) => i.uid === selectedUid) || null,
    [items, selectedUid]
  );
  const orderValidation = useMemo(
    () => (isOrderMode && activeOrder ? validateBouquetForOrder(activeOrder, { items, wrapping, ribbon }) : null),
    [isOrderMode, activeOrder, items, wrapping, ribbon]
  );

  if (activeModal !== 'bouquet') return null;

  const commitItems = (nextItems) => {
    setUndoStack((prev) => [...prev.slice(-19), items]);
    setRedoStack([]);
    setItems(nextItems);
  };

  const addFlowerAt = (species, customCoords = null) => {
    setErrorMsg('');
    const res = addFlowerToComposition(items, species, inventory);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    let nextItems = res.items;
    if (customCoords) {
      nextItems = updateFlowerInComposition(nextItems, res.addedUid, customCoords);
    }
    commitItems(nextItems);
    setSelectedUid(res.addedUid);
    audioManager.playSfx('paper');
  };

  const handleCardPointerDown = (e, species, remaining) => {
    if (remaining <= 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const state = {
      species,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      moved: false,
    };
    catalogDragRef.current = state;
    setCatalogDrag(state);
  };

  const handleCardPointerMove = (e) => {
    const drag = catalogDragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dist = Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY);
    const next = {
      ...drag,
      x: e.clientX,
      y: e.clientY,
      moved: drag.moved || dist > 12,
    };
    catalogDragRef.current = next;
    if (next.moved) {
      setCatalogDrag(next);
    }
  };

  const handleCardPointerUp = (e) => {
    const drag = catalogDragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    catalogDragRef.current = null;
    setCatalogDrag(null);

    if (!drag.moved) {
      addFlowerAt(drag.species);
      return;
    }

    const stageEl = document.querySelector('[data-bouquet-stage="true"]');
    if (stageEl) {
      const rect = stageEl.getBoundingClientRect();
      if (
        e.clientX >= rect.left - 30 &&
        e.clientX <= rect.right + 30 &&
        e.clientY >= rect.top - 30 &&
        e.clientY <= rect.bottom + 30
      ) {
        const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const normY = ((e.clientY - rect.top) / rect.height - 0.36) * 2;
        addFlowerAt(drag.species, { x: normX, y: normY });
      }
    }
  };

  const handleMoveFlower = (uid, normX, normY) => {
    setItems((prev) => updateFlowerInComposition(prev, uid, { x: normX, y: normY }));
  };

  const handleAdjustSelected = (patch) => {
    if (!selectedFlower) return;
    commitItems(updateFlowerInComposition(items, selectedFlower.uid, patch));
    audioManager.playSfx('menu');
  };

  const handleDepthSelected = (dir) => {
    if (!selectedFlower) return;
    commitItems(moveFlowerDepth(items, selectedFlower.uid, dir));
    audioManager.playSfx('menu');
  };

  const handleRemoveSelected = () => {
    if (!selectedFlower) return;
    commitItems(removeFlowerFromComposition(items, selectedFlower.uid));
    setSelectedUid(null);
    audioManager.playSfx('paper');
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, items]);
    setItems(prev);
    audioManager.playSfx('menu');
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((u) => [...u, items]);
    setItems(next);
    audioManager.playSfx('menu');
  };

  const handleResetComposition = () => {
    if (items.length === 0) return;
    commitItems([]);
    setSelectedUid(null);
    audioManager.playSfx('paper');
  };

  const handleConfirm = () => {
    if (craftedLink) return;
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('Coloca al menos una flor en el jarrón antes de envolver tu regalo.');
      return;
    }

    const encoded = encodeGiftToHash({
      sender: sender || 'Un amigo',
      recipient: recipient || 'Ti',
      message: message || 'Un pequeño ramo de Petal Valley para iluminar tu día.',
      flowers: summary,
      items: items.map(({ type, x, y, rotation, scale, zIndex }) => ({
        type,
        x,
        y,
        rotation,
        scale,
        zIndex,
      })),
      wrapping,
      ribbon,
    });

    if (!encoded.ok) {
      setErrorMsg(encoded.error);
      return;
    }

    const consumed = consumeFlowersForBouquet(summary);
    if (!consumed.ok) {
      setErrorMsg(consumed.reason);
      return;
    }

    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    setCraftedLink(`${baseUrl}${encoded.hash}`);
    setStep(4);
    audioManager.playSfx('bouquet');
    showNotice('¡Ramo terminado!', 'Tu enlace de regalo está listo para compartir.');
  };

  const handleCopy = async () => {
    if (!craftedLink) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(craftedLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
        return;
      }
    } catch {
      // Fallback below
    }
    const input = document.getElementById('pv-gift-link-input');
    if (input) {
      input.select();
      document.execCommand?.('copy');
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShare = async () => {
    if (!craftedLink) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Un ramo artesanal de Petal Valley para ti',
          text: `${sender || 'Alguien especial'} diseñó un ramo floral para ti 💐`,
          url: craftedLink,
        });
        return;
      } catch {
        // User cancelled share sheet; do not show an error
        return;
      }
    }
    await handleCopy();
  };

  const handleClose = () => {
    setStep(1);
    setItems([]);
    setUndoStack([]);
    setRedoStack([]);
    setSelectedUid(null);
    setCraftedLink('');
    setErrorMsg('');
    setCopied(false);
    closeModal();
  };

  const handleDeliverOrder = () => {
    if (!isOrderMode || !activeOrder || isDelivering) return;
    setErrorMsg('');

    const res = deliverActiveOrder({ items, wrapping, ribbon });
    if (!res.ok) {
      setErrorMsg(res.reason || 'El ramo todavía no cumple todos los requisitos.');
      return;
    }

    audioManager.playSfx('orderDeliver');
    if (res.completion?.leveledUp) {
      setTimeout(() => audioManager.playSfx('levelUp'), 380);
    }

    // Reset local studio state and transition smoothly to the warm completion modal
    setStep(1);
    setItems([]);
    setUndoStack([]);
    setRedoStack([]);
    setSelectedUid(null);
    setCraftedLink('');
    setErrorMsg('');
    openModal('order-complete');
  };

  const handlePreparePhysicalDelivery = () => {
    if (!isOrderMode || !activeOrder || isDelivering) return;
    setErrorMsg('');

    const res = prepareBouquetForPhysicalDelivery({ items, wrapping, ribbon });
    if (!res.ok) {
      setErrorMsg(res.reason || 'No se pudo preparar el ramo para entrega presencial.');
      return;
    }

    audioManager.playSfx('bouquet');
    const hint = getResidentLocationHint(activeOrder.characterId);
    setStep(1);
    setItems([]);
    setUndoStack([]);
    setRedoStack([]);
    setSelectedUid(null);
    setCraftedLink('');
    setErrorMsg('');
    closeModal();
    showNotice('¡Ramo listo para llevar!', `${hint}. Acércate para entregarlo en persona.`);
  };

  const handleCancelPreparedDelivery = () => {
    const res = cancelPendingPhysicalDelivery();
    if (!res.ok) return;
    audioManager.playSfx('paper');
    showNotice('Reserva cancelada', 'Tus flores regresaron intactas a la mochila.');
  };

  const handleSwitchContext = (nextCtx) => {
    if (craftedLink) return;
    audioManager.playSfx('menu');
    setErrorMsg('');
    if (nextCtx === 'order' && step > 3) {
      setStep(3);
    }
    setBouquetContext(nextCtx);
  };

  return (
    <div className="pv-workshop-backdrop" role="dialog" aria-label="Taller artesanal de ramos">
      <div className="pv-workshop-shell">
        {/* Compact Top Artisanal Header */}
        <header className="pv-workshop-topbar">
          <div className="pv-workshop-brand">
            <span className="pv-workshop-emblem">✿</span>
            <div className="pv-workshop-brand-text">
              <h2 className="pv-workshop-title">Taller Botánico</h2>
              <div className="pv-workshop-steps">
                {(isOrderMode
                  ? [
                      [1, '1. Jarrón'],
                      [2, '2. Papel'],
                      [3, '3. Entregar'],
                    ]
                  : [
                      [1, '1. Jarrón'],
                      [2, '2. Papel'],
                      [3, '3. Tarjeta'],
                      [4, '4. Regalo'],
                    ]
                ).map(([num, label]) => (
                  <button
                    key={num}
                    type="button"
                    disabled={
                      Boolean(craftedLink) ||
                      (num > 1 && items.length === 0) ||
                      (!isOrderMode && num === 4)
                    }
                    className={`pv-step-chip ${step === num ? 'is-active' : ''}`}
                    onClick={() => {
                      if (!craftedLink && (isOrderMode || num < 4)) {
                        audioManager.playSfx('menu');
                        setStep(num);
                      }
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeOrder && !craftedLink && (
            <div className="pv-workshop-mode-switch" role="group" aria-label="Modo del taller">
              <button
                type="button"
                className={`pv-mode-chip ${!isOrderMode ? 'is-active' : ''}`}
                onClick={() => handleSwitchContext('gift')}
              >
                🎁 Regalo personal
              </button>
              <button
                type="button"
                className={`pv-mode-chip ${isOrderMode ? 'is-active' : ''}`}
                onClick={() => handleSwitchContext('order')}
              >
                ✉️ Encargo de {orderCharacter?.name || 'Cliente'}
              </button>
            </div>
          )}

          <div className="pv-workshop-top-tools">
            {step === 1 && (
              <>
                <button
                  type="button"
                  className="pv-icon-tool"
                  title="Deshacer"
                  aria-label="Deshacer"
                  disabled={undoStack.length === 0}
                  onClick={handleUndo}
                >
                  ↶
                </button>
                <button
                  type="button"
                  className="pv-icon-tool"
                  title="Rehacer"
                  aria-label="Rehacer"
                  disabled={redoStack.length === 0}
                  onClick={handleRedo}
                >
                  ↷
                </button>
                <button
                  type="button"
                  className="pv-icon-tool"
                  title="Vaciar jarrón"
                  aria-label="Vaciar jarrón"
                  disabled={items.length === 0}
                  onClick={handleResetComposition}
                >
                  🗑
                </button>
              </>
            )}
            <button
              type="button"
              className="pv-icon-tool pv-icon-close"
              onClick={handleClose}
              aria-label="Cerrar taller"
            >
              ✕
            </button>
          </div>
        </header>

        {/* Contextual Order Requirements Bar (only in Order mode) */}
        {isOrderMode && activeOrder && (
          <div className={`pv-order-context-bar ${orderValidation?.ok ? 'is-ready' : ''}`}>
            <div className="pv-order-context-client">
              <CharacterPortrait
                characterId={activeOrder.characterId}
                expression={orderValidation?.ok ? 'happy' : 'neutral'}
                size={36}
              />
              <div>
                <strong>Encargo de {orderCharacter?.name}</strong>
                <span>{activeOrder.title}</span>
              </div>
            </div>
            <OrderRequirements
              requirements={activeOrder.requirements}
              validation={orderValidation}
              compact
            />
          </div>
        )}

        {/* STEP 1: COMPOSITION */}
        {step === 1 && (
          <div className="pv-workshop-body pv-workshop-step1">
            <aside className="pv-botanical-catalog" aria-label="Catálogo de flores recolectadas">
              <div className="pv-catalog-header">
                <span>Tu cesta</span>
                <small>
                  {items.length}/{GIFT_LIMITS.maxTotalFlowers}
                </small>
              </div>
              <div className="pv-botanical-cards">
                {Object.values(FLOWER_SPECIES)
                  .filter(
                    (sp) => isSpeciesUnlocked(sp.id, unlockedSpecies) || (inventory[sp.id] || 0) > 0
                  )
                  .map((sp) => {
                  const stock = inventory[sp.id] || 0;
                  const used = items.filter((i) => i.type === sp.id).length;
                  const remaining = Math.max(0, stock - used);
                  const isOut = remaining <= 0;

                  return (
                    <div
                      key={sp.id}
                      role="button"
                      tabIndex={isOut ? -1 : 0}
                      aria-disabled={isOut}
                      className={`pv-botanical-card ${isOut ? 'is-empty' : ''}`}
                      onPointerDown={(e) => handleCardPointerDown(e, sp.id, remaining)}
                      onPointerMove={handleCardPointerMove}
                      onPointerUp={handleCardPointerUp}
                      onPointerCancel={() => {
                        catalogDragRef.current = null;
                        setCatalogDrag(null);
                      }}
                      onKeyDown={(e) => {
                        if (!isOut && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault();
                          addFlowerAt(sp.id);
                        }
                      }}
                    >
                      <div className="pv-card-art">
                        <FloralIllustration species={sp.id} size={46} />
                      </div>
                      <div className="pv-card-name">{sp.shortName}</div>
                      <span className={`pv-card-stock ${isOut ? 'is-zero' : ''}`}>
                        {isOut ? '0' : `×${remaining}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </aside>

            <section className="pv-composition-workspace">
              {selectedFlower && (
                <div className="pv-floating-flower-tools" role="toolbar" aria-label="Ajustar flor seleccionada">
                  <span className="pv-selected-chip">
                    {FLOWER_SPECIES[selectedFlower.type]?.shortName}
                  </span>
                  <button
                    type="button"
                    className="pv-mini-icon-btn"
                    title="Inclinar izquierda"
                    onClick={() => handleAdjustSelected({ rotation: selectedFlower.rotation - 10 })}
                  >
                    ↺
                  </button>
                  <button
                    type="button"
                    className="pv-mini-icon-btn"
                    title="Inclinar derecha"
                    onClick={() => handleAdjustSelected({ rotation: selectedFlower.rotation + 10 })}
                  >
                    ↻
                  </button>
                  <button
                    type="button"
                    className="pv-mini-icon-btn"
                    title="Reducir tamaño"
                    onClick={() => handleAdjustSelected({ scale: selectedFlower.scale - 0.1 })}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className="pv-mini-icon-btn"
                    title="Aumentar tamaño"
                    onClick={() => handleAdjustSelected({ scale: selectedFlower.scale + 0.1 })}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="pv-mini-icon-btn"
                    title="Traer al frente"
                    onClick={() => handleDepthSelected('up')}
                  >
                    ⬆
                  </button>
                  <button
                    type="button"
                    className="pv-mini-icon-btn"
                    title="Enviar detrás"
                    onClick={() => handleDepthSelected('down')}
                  >
                    ⬇
                  </button>
                  <button
                    type="button"
                    className="pv-mini-icon-btn pv-mini-delete"
                    title="Quitar del jarrón"
                    onClick={handleRemoveSelected}
                  >
                    ✕
                  </button>
                </div>
              )}

              <div ref={stageSlotRef} className="pv-stage-fit-box">
                <BouquetPreview
                  items={items}
                  wrapping={wrapping}
                  ribbon={ribbon}
                  showWrap={false}
                  interactive
                  selectedUid={selectedUid}
                  onSelectFlower={setSelectedUid}
                  onMoveFlower={handleMoveFlower}
                  size={stageSize}
                />
              </div>

              {errorMsg && <div className="pv-error-banner">{errorMsg}</div>}

              <div className="pv-workspace-cta">
                <button
                  type="button"
                  className="pv-btn pv-btn-compact-mobile"
                  disabled={items.length === 0}
                  onClick={() => {
                    setSelectedUid(null);
                    audioManager.playSfx('paper');
                    setStep(2);
                  }}
                >
                  Envolver ramo →
                </button>
              </div>
            </section>
          </div>
        )}

        {/* STEP 2: WRAPPING & RIBBON */}
        {step === 2 && (
          <div className="pv-workshop-body pv-workshop-split">
            <section className="pv-composition-workspace">
              <div ref={stageSlotRef} className="pv-stage-fit-box">
                <BouquetPreview
                  items={items}
                  wrapping={wrapping}
                  ribbon={ribbon}
                  showWrap
                  size={stageSize}
                />
              </div>
            </section>

            <aside className="pv-craft-panel">
              <h3 className="pv-craft-heading">Papel artesanal</h3>
              <div className="pv-paper-cards">
                {WRAPPING_OPTIONS.map((w) => {
                  const unlocked = isWrappingUnlocked(w.id, unlockedWrappings);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      className={`pv-paper-choice ${wrapping === w.id ? 'is-selected' : ''} ${
                        unlocked ? '' : 'is-locked-item'
                      }`}
                      onClick={() => {
                        if (!unlocked) {
                          audioManager.playSfx('paper');
                          setErrorMsg(
                            `${w.label} está disponible en el Mercado Botánico de Amelia.`
                          );
                          return;
                        }
                        setErrorMsg('');
                        setWrapping(w.id);
                        audioManager.playSfx('paper');
                      }}
                    >
                      <span
                        className="pv-paper-fold-icon"
                        style={{ backgroundColor: w.color, borderColor: w.border }}
                      />
                      <span>
                        {unlocked ? w.label : `🔒 ${w.label}`}
                      </span>
                    </button>
                  );
                })}
              </div>

              <h3 className="pv-craft-heading">Cinta y moño</h3>
              <div className="pv-ribbon-choices">
                {RIBBON_OPTIONS.map((r) => {
                  const unlocked = isRibbonUnlocked(r.id, unlockedRibbons);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      title={unlocked ? r.label : `${r.label} (Mercado Botánico)`}
                      className={`pv-ribbon-pill ${ribbon === r.id ? 'is-selected' : ''} ${
                        unlocked ? '' : 'is-locked-item'
                      }`}
                      onClick={() => {
                        if (!unlocked) {
                          audioManager.playSfx('paper');
                          setErrorMsg(
                            `${r.label} está disponible en el Mercado Botánico de Amelia.`
                          );
                          return;
                        }
                        setErrorMsg('');
                        setRibbon(r.id);
                        audioManager.playSfx('paper');
                      }}
                    >
                      <span className="pv-ribbon-dot" style={{ backgroundColor: r.color }} />
                      <span>{unlocked ? r.label : `🔒 ${r.label}`}</span>
                    </button>
                  );
                })}
              </div>

              {errorMsg && <div className="pv-error-banner">{errorMsg}</div>}

              <div className="pv-craft-nav">
                <button
                  type="button"
                  className="pv-btn pv-btn-secondary pv-btn-compact-mobile"
                  onClick={() => setStep(1)}
                >
                  ← Flores
                </button>
                <button
                  type="button"
                  className="pv-btn pv-btn-compact-mobile"
                  onClick={() => {
                    audioManager.playSfx('menu');
                    setStep(3);
                  }}
                >
                  {isOrderMode ? 'Revisar y entregar →' : 'Tarjeta →'}
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* STEP 3: STATIONERY DEDICATION (Gift) OR ORDER DELIVERY (Order) */}
        {step === 3 && (
          <div className="pv-workshop-body pv-workshop-split">
            <section className="pv-composition-workspace pv-step3-preview">
              <div ref={stageSlotRef} className="pv-stage-fit-box">
                <BouquetPreview
                  items={items}
                  wrapping={wrapping}
                  ribbon={ribbon}
                  showWrap
                  size={stageSize}
                />
              </div>
            </section>

            <aside className="pv-craft-panel">
              {isOrderMode && activeOrder ? (
                <div className="pv-order-deliver-card">
                  <div className="pv-order-deliver-head">
                    <CharacterPortrait
                      characterId={activeOrder.characterId}
                      expression={orderValidation?.ok ? 'happy' : 'neutral'}
                      size={58}
                    />
                    <div>
                      <span className="pv-letter-badge is-story">Entrega de encargo</span>
                      <h3>{activeOrder.title}</h3>
                      <div className="pv-letter-from">Para {orderCharacter?.name}</div>
                    </div>
                  </div>

                  <OrderRequirements
                    requirements={activeOrder.requirements}
                    validation={orderValidation}
                  />

                  {orderValidation && !orderValidation.ok && (
                    <div className="pv-order-missing-box">
                      <strong>Falta completar:</strong>
                      <ul>
                        {orderValidation.missingReasons.map((reason, idx) => (
                          <li key={idx}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="pv-letter-rewards pv-letter-rewards-lg">
                    <span>🌸 {activeOrder.rewards.petals} Pétalos</span>
                    <span>✨ +{activeOrder.rewards.xp} XP</span>
                    <span>🌿 +{activeOrder.rewards.affinity} afinidad</span>
                  </div>

                  {errorMsg && <div className="pv-error-banner">{errorMsg}</div>}

                  {pendingDelivery && pendingDelivery.orderId === activeOrder.id ? (
                    <div className="pv-board-info-banner" style={{ marginTop: 10 }}>
                      <strong>💐 Ya tienes un ramo preparado para entregar en persona.</strong>
                      <div style={{ marginTop: 4 }}>
                        {getResidentLocationHint(activeOrder.characterId)}.
                      </div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="pv-btn pv-btn-secondary pv-btn-sm"
                          onClick={handleCancelPreparedDelivery}
                        >
                          ↩️ Cancelar reserva y devolver flores
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pv-craft-nav" style={{ flexWrap: 'wrap', gap: 8 }}>
                      <button
                        type="button"
                        className="pv-btn pv-btn-secondary pv-btn-compact-mobile"
                        onClick={() => setStep(2)}
                      >
                        ← Papel
                      </button>
                      <button
                        type="button"
                        className="pv-btn pv-btn-secondary pv-btn-compact-mobile"
                        disabled={isDelivering || !orderValidation?.ok}
                        onClick={handlePreparePhysicalDelivery}
                      >
                        🚶 Llevar en persona
                      </button>
                      <button
                        type="button"
                        className="pv-btn pv-btn-primary pv-btn-compact-mobile"
                        disabled={isDelivering || !orderValidation?.ok}
                        onClick={handleDeliverOrder}
                      >
                        {isDelivering ? 'Entregando...' : '💐 Entregar ahora'}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="pv-stationery-card">
                    <div className="pv-stationery-flourish">❦ Tarjeta de regalo ❦</div>
                    <label className="pv-stationery-field">
                      <span>Para:</span>
                      <input
                        type="text"
                        placeholder="Nombre de esa persona especial"
                        maxLength={GIFT_LIMITS.maxRecipientLength}
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                      />
                    </label>

                    <label className="pv-stationery-field">
                      <span>Dedicatoria:</span>
                      <textarea
                        rows={3}
                        placeholder="Escribe unas palabras cálidas..."
                        maxLength={GIFT_LIMITS.maxMessageLength}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                      />
                    </label>

                    <label className="pv-stationery-field">
                      <span>Con cariño:</span>
                      <input
                        type="text"
                        placeholder="Tu nombre"
                        maxLength={GIFT_LIMITS.maxSenderLength}
                        value={sender}
                        onChange={(e) => setSender(e.target.value)}
                      />
                    </label>
                    <div className="pv-stationery-count">
                      {message.length}/{GIFT_LIMITS.maxMessageLength}
                    </div>
                  </div>

                  {errorMsg && <div className="pv-error-banner">{errorMsg}</div>}

                  <div className="pv-craft-nav">
                    <button
                      type="button"
                      className="pv-btn pv-btn-secondary pv-btn-compact-mobile"
                      onClick={() => setStep(2)}
                    >
                      ← Papel
                    </button>
                    <button
                      type="button"
                      className="pv-btn pv-btn-compact-mobile"
                      onClick={handleConfirm}
                    >
                      💐 Terminar regalo
                    </button>
                  </div>
                </>
              )}
            </aside>
          </div>
        )}

        {/* STEP 4: FINAL GIFT PRESENTATION */}
        {step === 4 && (
          <div className="pv-workshop-body pv-workshop-split pv-workshop-step4">
            <section className="pv-composition-workspace">
              <div ref={stageSlotRef} className="pv-stage-fit-box">
                <BouquetPreview
                  items={items}
                  wrapping={wrapping}
                  ribbon={ribbon}
                  showWrap
                  size={stageSize}
                />
              </div>
            </section>

            <aside className="pv-craft-panel">
              <div className="pv-final-card">
                <span className="pv-badge">Ramo listo para regalar</span>
                <h3>Para {recipient || 'esa persona especial'}</h3>
                <p>
                  Este enlace guarda cada flor en la posición, ángulo y tamaño exactos que elegiste.
                </p>
                <div className="pv-link-box">
                  <input
                    id="pv-gift-link-input"
                    type="text"
                    readOnly
                    className="pv-input"
                    value={craftedLink}
                    onFocus={(e) => e.target.select()}
                  />
                </div>
                <div className="pv-share-actions">
                  <button type="button" className="pv-btn pv-btn-compact-mobile" onClick={handleShare}>
                    📤 Compartir regalo
                  </button>
                  <button
                    type="button"
                    className="pv-btn pv-btn-secondary pv-btn-compact-mobile"
                    onClick={handleCopy}
                  >
                    {copied ? '✅ ¡Enlace copiado!' : '📋 Copiar enlace'}
                  </button>
                  <a
                    href={craftedLink}
                    className="pv-btn pv-btn-secondary pv-btn-compact-mobile"
                    style={{ textDecoration: 'none' }}
                  >
                    👀 Ver regalo
                  </a>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>

      {catalogDrag?.moved && (
        <div
          className="pv-catalog-drag-ghost"
          style={{
            left: catalogDrag.x,
            top: catalogDrag.y,
          }}
        >
          <FloralIllustration species={catalogDrag.species} size={70} />
        </div>
      )}
    </div>
  );
}
