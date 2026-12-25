import {
  BASE_FLOWER_SPECIES_IDS,
  FLOWER_SPECIES,
  RIBBON_OPTIONS,
  WRAPPING_OPTIONS,
} from '../../constants/gameConfig.js';
import { WATERING_TOOLS } from '../tools/toolCatalog.js';

export function isSpeciesUnlocked(speciesId, unlockedSpecies = []) {
  const sp = FLOWER_SPECIES[speciesId];
  if (!sp) return false;
  if (!sp.unlockable) return true;
  return Array.isArray(unlockedSpecies) && unlockedSpecies.includes(speciesId);
}

export function getUnlockedSpeciesList(unlockedSpecies = []) {
  const extra = Array.isArray(unlockedSpecies)
    ? unlockedSpecies.filter((id) => Boolean(FLOWER_SPECIES[id]?.unlockable))
    : [];
  return [...new Set([...BASE_FLOWER_SPECIES_IDS, ...extra])];
}

export function isToolUnlocked(toolId, unlockedTools = ['basic_can']) {
  const tool = WATERING_TOOLS[toolId];
  if (!tool) return false;
  if (!tool.unlockable) return true;
  return Array.isArray(unlockedTools) && unlockedTools.includes(toolId);
}

export function isWrappingUnlocked(wrappingId, unlockedWrappings = []) {
  const opt = WRAPPING_OPTIONS.find((w) => w.id === wrappingId);
  if (!opt) return false;
  if (!opt.unlockable) return true;
  return Array.isArray(unlockedWrappings) && unlockedWrappings.includes(wrappingId);
}

export function isRibbonUnlocked(ribbonId, unlockedRibbons = []) {
  const opt = RIBBON_OPTIONS.find((r) => r.id === ribbonId);
  if (!opt) return false;
  if (!opt.unlockable) return true;
  return Array.isArray(unlockedRibbons) && unlockedRibbons.includes(ribbonId);
}

export function isMarketProductOwned(product, progressionState = {}) {
  if (!product) return false;
  switch (product.unlockType) {
    case 'species':
      return isSpeciesUnlocked(product.targetId, progressionState.unlockedSpecies);
    case 'tool':
      return isToolUnlocked(product.targetId, progressionState.unlockedTools);
    case 'wrapping':
      return isWrappingUnlocked(product.targetId, progressionState.unlockedWrappings);
    case 'ribbon':
      return isRibbonUnlocked(product.targetId, progressionState.unlockedRibbons);
    default:
      return false;
  }
}
