import { useEffect, useState } from 'react';
import { AMELIA_CHARACTER } from '../../features/characters/characterCatalog.js';
import {
  getMarketProductsByCategory,
  MARKET_CATEGORIES,
} from '../../features/market/marketCatalog.js';
import { purchaseMarketProduct } from '../../features/market/marketService.js';
import { evaluateMarketProductStatus } from '../../features/market/marketValidation.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { CharacterPortrait } from './CharacterPortrait.jsx';
import { MarketProductCard } from './MarketProductCard.jsx';
import { PurchaseConfirmation } from './PurchaseConfirmation.jsx';

export function BotanicalMarketModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const showNotice = useGameStore((s) => s.showNotice);
  const emitActionEvent = useGameStore((s) => s.emitActionEvent);

  const petals = useProgressionStore((s) => s.petals);
  const level = useProgressionStore((s) => s.level);
  const unlockedSpecies = useProgressionStore((s) => s.unlockedSpecies);
  const unlockedTools = useProgressionStore((s) => s.unlockedTools);
  const equippedToolId = useProgressionStore((s) => s.equippedToolId);
  const unlockedWrappings = useProgressionStore((s) => s.unlockedWrappings);
  const unlockedRibbons = useProgressionStore((s) => s.unlockedRibbons);
  const hasVisitedMarket = useProgressionStore((s) => s.hasVisitedMarket);
  const isPurchasing = useProgressionStore((s) => s.isPurchasing);
  const markMarketVisited = useProgressionStore((s) => s.markMarketVisited);
  const equipWateringTool = useProgressionStore((s) => s.equipWateringTool);

  const [category, setCategory] = useState('seeds');
  const [seedFilter, setSeedFilter] = useState('all'); // 'all' | 'available' | 'owned' | 'locked'
  const [confirmProduct, setConfirmProduct] = useState(null);
  const [ameliaState, setAmeliaState] = useState({
    text: AMELIA_CHARACTER.dialogues.firstVisit,
    expression: 'happy',
  });

  useEffect(() => {
    if (activeModal !== 'market') return;
    audioManager.playSfx('menu');
    setConfirmProduct(null);

    if (!hasVisitedMarket) {
      setAmeliaState({
        text: AMELIA_CHARACTER.dialogues.firstVisit,
        expression: 'happy',
      });
      markMarketVisited();
    } else {
      const pool = AMELIA_CHARACTER.dialogues.returning;
      const line = pool[Math.floor(Date.now() / 1000) % pool.length];
      setAmeliaState({ text: line, expression: 'neutral' });
    }
  }, [activeModal, hasVisitedMarket, markMarketVisited]);

  if (activeModal !== 'market') return null;

  const progressionSnapshot = {
    petals,
    level,
    unlockedSpecies,
    unlockedTools,
    equippedToolId,
    unlockedWrappings,
    unlockedRibbons,
  };

  const rawProducts = getMarketProductsByCategory(category);
  const products =
    category === 'seeds' && seedFilter !== 'all'
      ? rawProducts.filter((product) => {
          const st = evaluateMarketProductStatus(product, progressionSnapshot).status;
          if (seedFilter === 'available') return st === 'available' || st === 'insufficient_petals';
          if (seedFilter === 'owned') return st === 'owned' || st === 'equipped';
          if (seedFilter === 'locked') return st === 'locked_level';
          return true;
        })
      : rawProducts;

  const handleRequestBuy = (product, statusInfo) => {
    if (statusInfo.status === 'locked_level') {
      audioManager.playSfx('paper');
      setAmeliaState({
        text: AMELIA_CHARACTER.dialogues.lockedLevel,
        expression: 'emotional',
      });
      return;
    }
    if (statusInfo.status === 'insufficient_petals') {
      audioManager.playSfx('paper');
      setAmeliaState({
        text: AMELIA_CHARACTER.dialogues.insufficientPetals,
        expression: 'emotional',
      });
      return;
    }
    if (statusInfo.status === 'available') {
      audioManager.playSfx('menu');
      setConfirmProduct(product);
    }
  };

  const handleConfirmPurchase = (product) => {
    const res = purchaseMarketProduct(product.id);
    setConfirmProduct(null);

    if (!res.ok) {
      setAmeliaState({
        text: res.reason || 'No se pudo completar la compra.',
        expression: 'emotional',
      });
      return;
    }

    audioManager.playSfx('marketBuy');
    emitActionEvent('marketBuy', product.id);
    setTimeout(() => audioManager.playSfx('unlock'), 160);

    setAmeliaState({
      text: res.ameliaLine,
      expression: 'happy',
    });

    showNotice('¡Desbloqueo adquirido!', `${product.name} ya está disponible en tu invernadero.`);
  };

  const handleEquipTool = (toolId) => {
    const res = equipWateringTool(toolId);
    if (res.ok) {
      audioManager.playSfx('equip');
      setAmeliaState({
        text: '¡Lista para usar! Recuerda que puedes sacarla o guardarla con [Q] o el botón de regadera.',
        expression: 'happy',
      });
    }
  };

  return (
    <div
      className="pv-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Mercado Botánico"
    >
      <div className="pv-modal-card pv-market-modal">
        {/* Market Header */}
        <div className="pv-board-header">
          <div>
            <div className="pv-eyebrow">Puesto artesanal de Petal Valley</div>
            <h2>🏪 Mercado Botánico</h2>
          </div>
          <div className="pv-market-header-stats">
            <span className="pv-market-wallet-pill">🌸 {petals.toLocaleString('es-AR')} Pétalos</span>
            <span className="pv-market-lvl-pill">Nv. {level}</span>
            <button type="button" className="pv-close-btn" onClick={closeModal} aria-label="Cerrar">
              ✕
            </button>
          </div>
        </div>

        {/* Amelia Dialogue Banner */}
        <div className="pv-market-amelia-bar">
          <CharacterPortrait
            characterId="amelia"
            expression={ameliaState.expression}
            size={64}
          />
          <div className="pv-market-amelia-speech">
            <div className="pv-npc-dialogue-header">
              <strong>{AMELIA_CHARACTER.name}</strong>
              <span className="pv-npc-dialogue-epithet">{AMELIA_CHARACTER.epithet}</span>
            </div>
            <p>«{ameliaState.text}»</p>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="pv-board-tabs" role="tablist">
          {MARKET_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              className={`pv-board-tab ${category === cat.id ? 'is-active' : ''}`}
              onClick={() => {
                audioManager.playSfx('menu');
                setCategory(cat.id);
              }}
            >
              <span>{cat.icon}</span> {cat.label}
            </button>
          ))}
        </div>

        {category === 'seeds' && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '0 4px 10px' }}>
            {[
              ['all', 'Todas'],
              ['available', 'Disponibles'],
              ['owned', 'Compradas'],
              ['locked', 'Próximos desbloqueos'],
            ].map(([fId, fLabel]) => (
              <button
                key={fId}
                type="button"
                className={`pv-mode-chip ${seedFilter === fId ? 'is-active' : ''}`}
                onClick={() => {
                  audioManager.playSfx('menu');
                  setSeedFilter(fId);
                }}
              >
                {fLabel}
              </button>
            ))}
          </div>
        )}

        {/* Product Grid */}
        <div className="pv-board-scroll">
          <div className="pv-market-grid">
            {products.map((product) => {
              const statusInfo = evaluateMarketProductStatus(product, progressionSnapshot);
              return (
                <MarketProductCard
                  key={product.id}
                  product={product}
                  statusInfo={statusInfo}
                  onRequestBuy={handleRequestBuy}
                  onEquipTool={handleEquipTool}
                />
              );
            })}
          </div>
        </div>

        <PurchaseConfirmation
          product={confirmProduct}
          currentPetals={petals}
          isBusy={isPurchasing}
          onConfirm={handleConfirmPurchase}
          onCancel={() => setConfirmProduct(null)}
        />
      </div>
    </div>
  );
}
