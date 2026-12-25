import {
  COLLECTION_POTS_CONFIG,
  FLOWER_SPECIES,
  GROWTH_CYCLE_MS,
  GROWTH_STAGES,
  PLANTER_BEDS_CONFIG,
  UNLOCKABLE_POTS_CONFIG,
} from '../../constants/gameConfig.js';

/**
 * Creates the initial set of greenhouse plants from PLANTER_BEDS_CONFIG.
 * Mixes mature blooms and fresh sprouts so players can both water and harvest right away.
 */
export function createInitialPlants() {
  const plants = {};
  PLANTER_BEDS_CONFIG.forEach((bed) => {
    bed.flowers.forEach((f, idx) => {
      const startMature = idx % 2 === 0;
      plants[f.id] = {
        id: f.id,
        bedId: bed.id,
        species: f.species,
        stage: startMature ? 'mature' : 'sprout',
        moisture: startMature ? 100 : 15,
        isWatered: startMature,
        wateredAt: null,
        isHarvestable: startMature,
      };
    });
  });
  return plants;
}

export function createUnlockedPotPlants(unlockedSpecies = []) {
  const unlockedSet = new Set(unlockedSpecies || []);
  const pots = {};
  UNLOCKABLE_POTS_CONFIG.forEach((pot, idx) => {
    if (!unlockedSet.has(pot.species)) return;
    const startMature = idx % 2 === 0;
    pots[pot.id] = {
      id: pot.id,
      bedId: `pots-${pot.species}`,
      species: pot.species,
      stage: startMature ? 'mature' : 'sprout',
      moisture: startMature ? 100 : 15,
      isWatered: startMature,
      wateredAt: null,
      isHarvestable: startMature,
      isUnlockedPot: true,
    };
  });
  COLLECTION_POTS_CONFIG.forEach((pot, idx) => {
    if (!unlockedSet.has(pot.species)) return;
    const startMature = idx % 2 === 0;
    pots[pot.id] = {
      id: pot.id,
      bedId: `collection-${pot.species}`,
      species: pot.species,
      stage: startMature ? 'mature' : 'sprout',
      moisture: startMature ? 100 : 15,
      isWatered: startMature,
      wateredAt: null,
      isHarvestable: startMature,
      isUnlockedPot: true,
    };
  });
  return pots;
}

export function createInitialInventory() {
  return Object.keys(FLOWER_SPECIES).reduce((acc, species) => {
    acc[species] = 0;
    return acc;
  }, {});
}

/**
 * Computes the current growth stage of a plant given the current timestamp.
 */
export function computePlantStage(plant, nowMs = Date.now(), cycleMs = GROWTH_CYCLE_MS) {
  if (!plant) return 'sprout';
  if (plant.stage === 'mature') return 'mature';
  if (!plant.isWatered || !plant.wateredAt) return plant.stage;

  const elapsed = Math.max(0, nowMs - plant.wateredAt);
  const ratio = elapsed / cycleMs;

  if (ratio >= 1) return 'mature';
  if (ratio >= 0.66) return 'bud';
  if (ratio >= 0.33) return 'growing';
  return 'sprout';
}

export function getGrowthProgress(plant, nowMs = Date.now(), cycleMs = GROWTH_CYCLE_MS) {
  if (!plant) return 0;
  if (plant.stage === 'mature') return 1;
  if (!plant.isWatered || !plant.wateredAt) return 0;
  return Math.max(0, Math.min(1, (nowMs - plant.wateredAt) / cycleMs));
}

export function canWaterPlant(plant, isWateringCanEquipped) {
  if (!plant) return { ok: false, reason: 'Planta no encontrada.' };
  if (!isWateringCanEquipped) {
    return { ok: false, reason: 'Equipa la regadera para regar esta planta.' };
  }
  if (plant.stage === 'mature') {
    return { ok: false, reason: 'Esta flor ya está madura y lista para recolectar.' };
  }
  if (plant.isWatered) {
    return { ok: false, reason: 'Esta planta ya está regada y está creciendo.' };
  }
  return { ok: true, reason: '' };
}

export function waterPlantState(plant, nowMs = Date.now()) {
  if (!plant || plant.stage === 'mature' || plant.isWatered) {
    return plant;
  }
  return {
    ...plant,
    moisture: 100,
    isWatered: true,
    wateredAt: nowMs,
  };
}

export function canHarvestPlant(plant) {
  if (!plant) return { ok: false, reason: 'Planta no encontrada.' };
  if (plant.stage !== 'mature') {
    const stageLabel = GROWTH_STAGES[plant.stage]?.label || 'en crecimiento';
    return {
      ok: false,
      reason: `Aún no está lista (${stageLabel}).`,
    };
  }
  return { ok: true, reason: '' };
}

export function resetPlantAfterHarvest(plant) {
  if (!plant) return plant;
  return {
    ...plant,
    stage: 'sprout',
    moisture: 15,
    isWatered: false,
    wateredAt: null,
    isHarvestable: false,
  };
}
