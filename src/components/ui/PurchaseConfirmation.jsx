/**
 * Diálogo de confirmación claro antes de descontar Pétalos en el Mercado Botánico.
 */
export function PurchaseConfirmation({ product, currentPetals, isBusy, onConfirm, onCancel }) {
  if (!product) return null;
  const remaining = Math.max(0, currentPetals - product.price);

  return (
    <div className="pv-confirm-overlay" role="alertdialog" aria-modal="true" aria-label="Confirmar compra">
      <div className="pv-confirm-sheet pv-envelope-open-anim">
        <span className="pv-letter-badge is-story">Confirmar compra</span>
        <h3>{product.name}</h3>
        <p className="pv-confirm-desc">{product.description}</p>

        <div className="pv-confirm-summary">
          <div>
            <span>Precio:</span>
            <strong>🌸 {product.price} Pétalos</strong>
          </div>
          <div>
            <span>Saldo restante:</span>
            <strong>🌸 {remaining.toLocaleString('es-AR')} Pétalos</strong>
          </div>
        </div>

        <p className="pv-confirm-perm">Desbloqueo permanente · Nunca tendrás que volver a comprarlo.</p>

        <div className="pv-confirm-actions">
          <button
            type="button"
            className="pv-btn pv-btn-secondary pv-btn-sm"
            disabled={isBusy}
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="pv-btn pv-btn-primary pv-btn-sm"
            disabled={isBusy}
            onClick={() => onConfirm(product)}
          >
            {isBusy ? 'Comprando...' : `Confirmar (🌸 ${product.price})`}
          </button>
        </div>
      </div>
    </div>
  );
}
