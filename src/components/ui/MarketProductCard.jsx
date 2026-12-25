import { RIBBON_OPTIONS, WRAPPING_OPTIONS } from '../../constants/gameConfig.js';
import { FloralIllustration } from '../../features/bouquet/FloralIllustration.jsx';
import { getWateringTool } from '../../features/tools/toolCatalog.js';

function ProductArtwork({ product }) {
  if (product.unlockType === 'species') {
    return (
      <div className="pv-market-art pv-market-art-seed">
        <FloralIllustration species={product.targetId} size={64} />
      </div>
    );
  }

  if (product.unlockType === 'tool') {
    const tool = getWateringTool(product.targetId);
    return (
      <div className="pv-market-art pv-market-art-tool">
        <svg viewBox="0 0 36 32" width="60" height="54" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="4" y="13" width="4" height="10" fill={tool.handleColor} />
          <rect x="8" y="11" width="14" height="14" fill={tool.bodyColor} />
          <rect x="10" y="11" width="4" height="14" fill={tool.accentColor} opacity="0.45" />
          <rect x="8" y="10" width="14" height="3" fill={tool.trimColor} />
          <rect x="22" y="15" width="7" height="3" fill={tool.bodyColor} />
          <rect x="27" y="12" width="4" height="5" fill={tool.trimColor} />
          <rect x="30" y="11" width="2" height="5" fill={tool.accentColor} />
        </svg>
      </div>
    );
  }

  if (product.unlockType === 'wrapping') {
    const wrap = WRAPPING_OPTIONS.find((w) => w.id === product.targetId);
    return (
      <div className="pv-market-art">
        <div
          className={`pv-market-swatch is-wrap is-pattern-${wrap?.pattern || 'plain'}`}
          style={{
            backgroundColor: wrap?.color || product.accentColor,
            borderColor: wrap?.border || '#7a5b3e',
          }}
        >
          {wrap?.pattern === 'celestial' && <span>✦ ✧</span>}
          {wrap?.pattern === 'vintage_floral' && <span>✿ ❀</span>}
          {wrap?.pattern === 'watercolor' && <span>🌿</span>}
        </div>
      </div>
    );
  }

  const rib = RIBBON_OPTIONS.find((r) => r.id === product.targetId);
  return (
    <div className="pv-market-art">
      <div
        className="pv-market-swatch is-ribbon"
        style={{
          background: `linear-gradient(135deg, ${rib?.color || product.accentColor} 0%, ${
            rib?.sheen || '#fff'
          } 55%, ${rib?.color || product.accentColor} 100%)`,
        }}
      >
        <span>🎀</span>
      </div>
    </div>
  );
}

/**
 * Tarjeta visual de un artículo del Mercado Botánico.
 */
export function MarketProductCard({ product, statusInfo, onRequestBuy, onEquipTool }) {
  const { status } = statusInfo;

  let badgeLabel = 'Disponible';
  let badgeClass = 'is-available';
  if (status === 'equipped') {
    badgeLabel = 'Equipada';
    badgeClass = 'is-equipped';
  } else if (status === 'owned') {
    badgeLabel = 'Adquirido';
    badgeClass = 'is-owned';
  } else if (status === 'locked_level') {
    badgeLabel = `Nivel ${product.requiredLevel}`;
    badgeClass = 'is-locked';
  } else if (status === 'insufficient_petals') {
    badgeLabel = 'Saldo insuficiente';
    badgeClass = 'is-insufficient';
  }

  return (
    <article className={`pv-market-card is-status-${status}`}>
      <div className="pv-market-card-top">
        <ProductArtwork product={product} />
        <div className="pv-market-card-info">
          <div className="pv-market-card-head">
            <h3>{product.name}</h3>
            <span className={`pv-market-status-badge ${badgeClass}`}>{badgeLabel}</span>
          </div>
          <p className="pv-market-card-desc">{product.description}</p>
          {product.locationHint && (
            <div className="pv-market-lvl" style={{ marginTop: 4 }}>
              📍 Cultivo: {product.locationHint}
            </div>
          )}
        </div>
      </div>

      <div className="pv-market-card-foot">
        <div className="pv-market-meta">
          <span className="pv-market-price">🌸 {product.price} Pétalos</span>
          <span className="pv-market-lvl">Nv. {product.requiredLevel}+</span>
        </div>

        {status === 'equipped' && (
          <span className="pv-market-owned-label">✓ En uso</span>
        )}

        {status === 'owned' && product.unlockType === 'tool' && (
          <button
            type="button"
            className="pv-btn pv-btn-secondary pv-btn-sm"
            onClick={() => onEquipTool?.(product.targetId)}
          >
            Equipar
          </button>
        )}

        {status === 'owned' && product.unlockType !== 'tool' && (
          <span className="pv-market-owned-label">✓ Desbloqueado</span>
        )}

        {(status === 'available' || status === 'locked_level' || status === 'insufficient_petals') && (
          <button
            type="button"
            className={`pv-btn pv-btn-sm ${status === 'available' ? 'pv-btn-primary' : 'pv-btn-secondary'}`}
            onClick={() => onRequestBuy(product, statusInfo)}
          >
            {status === 'available' ? 'Comprar' : status === 'locked_level' ? `🔒 Nv.${product.requiredLevel}` : 'Ver precio'}
          </button>
        )}
      </div>
    </article>
  );
}
