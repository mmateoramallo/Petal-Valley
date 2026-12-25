import { useState } from 'react';
import { FLOWER_SPECIES } from '../../constants/gameConfig.js';
import { isSpeciesUnlocked } from '../../features/market/unlockLogic.js';
import { getWateringTool, WATERING_TOOL_IDS } from '../../features/tools/toolCatalog.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { PixelFlowerIcon } from './PixelFlowerIcon.jsx';

export function InventoryModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const openModal = useGameStore((s) => s.openModal);
  const wateringCanOwned = useGameStore((s) => s.wateringCanOwned);
  const isWateringCanEquipped = useGameStore((s) => s.isWateringCanEquipped);
  const toggleEquipWateringCan = useGameStore((s) => s.toggleEquipWateringCan);

  const inventory = useGardenStore((s) => s.inventory);
  const resetProgress = useGardenStore((s) => s.resetProgress);
  const resetProgression = useProgressionStore((s) => s.resetProgression);
  const unlockedSpecies = useProgressionStore((s) => s.unlockedSpecies);
  const unlockedTools = useProgressionStore((s) => s.unlockedTools);
  const equippedToolId = useProgressionStore((s) => s.equippedToolId);
  const equipWateringTool = useProgressionStore((s) => s.equipWateringTool);
  const showNotice = useGameStore((s) => s.showNotice);

  const [confirmReset, setConfirmReset] = useState(false);

  if (activeModal !== 'inventory') return null;

  const totalFlowers = Object.values(inventory).reduce((sum, n) => sum + n, 0);

  const handleReset = () => {
    resetProgress();
    resetProgression();
    setConfirmReset(false);
    showNotice('Progreso reiniciado', 'Tu mochila, plantas y diario volvieron al estado inicial.');
  };

  return (
    <div className="pv-overlay pv-modal-overlay" role="dialog" aria-label="Inventario">
      <div className="pv-panel pv-modal-card">
        <div className="pv-modal-header">
          <div>
            <span className="pv-badge">Mochila</span>
            <h2 className="pv-modal-title">Flores recolectadas ({totalFlowers})</h2>
          </div>
          <button type="button" className="pv-close-btn" onClick={closeModal} aria-label="Cerrar">
            ✕
          </button>
        </div>

        <div className="pv-inventory-grid">
          {Object.values(FLOWER_SPECIES)
            .filter(
              (sp) => isSpeciesUnlocked(sp.id, unlockedSpecies) || (inventory[sp.id] || 0) > 0
            )
            .map((sp) => (
              <div key={sp.id} className="pv-inventory-slot">
                <PixelFlowerIcon species={sp.id} size={46} />
                <div className="pv-inventory-name">{sp.shortName}</div>
                <div className="pv-inventory-count">×{inventory[sp.id] || 0}</div>
              </div>
            ))}
        </div>

        <div className="pv-inventory-tools">
          <div className="pv-tool-row">
            <span>🚿 {getWateringTool(equippedToolId).name}:</span>
            {wateringCanOwned ? (
              <button
                type="button"
                className="pv-btn pv-btn-sm"
                onClick={toggleEquipWateringCan}
              >
                {isWateringCanEquipped ? 'Equipada (Guardar)' : 'Equipar'}
              </button>
            ) : (
              <span className="pv-muted-text">En el estante derecho del invernadero</span>
            )}
          </div>

          {unlockedTools.length > 1 && (
            <div className="pv-tool-selector-row" role="group" aria-label="Elegir regadera">
              {WATERING_TOOL_IDS.filter((id) => unlockedTools.includes(id)).map((tid) => {
                const t = getWateringTool(tid);
                const selected = equippedToolId === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    className={`pv-tool-choice-chip ${selected ? 'is-selected' : ''}`}
                    onClick={() => {
                      equipWateringTool(tid);
                      audioManager.playSfx('equip');
                    }}
                  >
                    <strong>{t.shortName}</strong>
                    <span>({t.maxTargets} {t.maxTargets === 1 ? 'flor' : 'flores'})</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="pv-modal-footer">
          {!confirmReset ? (
            <button
              type="button"
              className="pv-btn pv-btn-secondary pv-btn-sm"
              onClick={() => setConfirmReset(true)}
            >
              Reiniciar progreso
            </button>
          ) : (
            <div className="pv-confirm-reset">
              <span>¿Seguro?</span>
              <button type="button" className="pv-btn pv-btn-danger pv-btn-sm" onClick={handleReset}>
                Sí, reiniciar
              </button>
              <button
                type="button"
                className="pv-btn pv-btn-secondary pv-btn-sm"
                onClick={() => setConfirmReset(false)}
              >
                Cancelar
              </button>
            </div>
          )}

          <div className="pv-modal-footer-right">
            <button
              type="button"
              className="pv-btn pv-btn-secondary"
              onClick={() => openModal('bouquet')}
            >
              💐 Ir a Mesa de Ramos
            </button>
            <button type="button" className="pv-btn" onClick={closeModal}>
              Volver
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
