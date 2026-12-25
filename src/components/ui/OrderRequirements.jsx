import {
  FLOWER_COLOR_LABELS,
  FLOWER_SPECIES,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from '../../constants/gameConfig.js';
import { PixelFlowerIcon } from './PixelFlowerIcon.jsx';

const WRAPPING_MAP = Object.fromEntries(WRAPPING_OPTIONS.map((w) => [w.id, w]));
const RIBBON_MAP = Object.fromEntries(RIBBON_OPTIONS.map((r) => [r.id, r]));

/**
 * Muestra los requisitos florales y de personalización de un encargo.
 * - Modo tarjeta (`validation = null`): muestra iconos visuales de flores y etiquetas claras.
 * - Modo Taller (`validation != null`): muestra progreso en tiempo real con tildes verdes.
 */
export function OrderRequirements({ requirements, validation = null, compact = false }) {
  if (!requirements) return null;

  // Live checklist mode inside Bouquet Studio
  if (validation && Array.isArray(validation.checklist)) {
    return (
      <div className={`pv-order-req-list ${compact ? 'is-compact' : ''}`}>
        {validation.checklist.map((item) => (
          <div
            key={item.id}
            className={`pv-order-req-chip ${item.met ? 'is-met' : item.over ? 'is-over' : ''}`}
          >
            <span className="pv-req-check" aria-hidden="true">
              {item.met ? '✓' : '○'}
            </span>
            {item.species && <PixelFlowerIcon species={item.species} size={compact ? 18 : 22} />}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    );
  }

  // Static preview mode inside Cartas del valle
  const chips = [];

  if (requirements.exactSpecies) {
    for (const [species, qty] of Object.entries(requirements.exactSpecies)) {
      const info = FLOWER_SPECIES[species];
      chips.push({
        key: `ex-${species}`,
        species,
        text: `${qty} ${info?.shortName || species}`,
      });
    }
  }

  if (requirements.minSpecies) {
    for (const [species, qty] of Object.entries(requirements.minSpecies)) {
      const info = FLOWER_SPECIES[species];
      chips.push({
        key: `min-${species}`,
        species,
        text: `${qty}+ ${info?.shortName || species}`,
      });
    }
  }

  if (typeof requirements.minTotalFlowers === 'number' || typeof requirements.maxTotalFlowers === 'number') {
    const min = requirements.minTotalFlowers ?? 1;
    const max = requirements.maxTotalFlowers;
    const text =
      max && min === max
        ? `${min} flores en total`
        : max
          ? `${min}–${max} flores`
          : `${min}+ flores`;
    chips.push({ key: 'total', icon: '💐', text });
  }

  if (requirements.minUniqueSpecies) {
    chips.push({
      key: 'unique',
      icon: '🌿',
      text: `${requirements.minUniqueSpecies}+ especies`,
    });
  }

  if (requirements.colorTags?.tags?.length) {
    const label =
      requirements.colorTags.label ||
      requirements.colorTags.tags.map((t) => FLOWER_COLOR_LABELS[t] || t).join(', ');
    chips.push({
      key: 'colors',
      icon: '🎨',
      text: `${requirements.colorTags.minMatchingFlowers || 1}+ en ${label}`,
    });
  }

  if (requirements.wrapping) {
    const allowed = Array.isArray(requirements.wrapping)
      ? requirements.wrapping
      : [requirements.wrapping];
    const names = allowed.map((id) => WRAPPING_MAP[id]?.label || id).join(' / ');
    chips.push({ key: 'wrap', icon: '🎀', text: `Papel: ${names}` });
  }

  if (requirements.ribbon) {
    const allowed = Array.isArray(requirements.ribbon)
      ? requirements.ribbon
      : [requirements.ribbon];
    const names = allowed.map((id) => RIBBON_MAP[id]?.label || id).join(' / ');
    chips.push({ key: 'ribbon', icon: '🎗️', text: `Cinta: ${names}` });
  }

  return (
    <div className={`pv-order-req-list ${compact ? 'is-compact' : ''}`}>
      {chips.map((c) => (
        <div key={c.key} className="pv-order-req-chip">
          {c.species ? (
            <PixelFlowerIcon species={c.species} size={compact ? 18 : 22} />
          ) : (
            <span aria-hidden="true">{c.icon}</span>
          )}
          <span>{c.text}</span>
        </div>
      ))}
    </div>
  );
}
