import { describe, expect, it } from 'vitest';
import { GROWTH_CYCLE_MS } from '../../constants/gameConfig.js';
import {
  canHarvestPlant,
  canWaterPlant,
  computePlantStage,
  createInitialPlants,
  resetPlantAfterHarvest,
  waterPlantState,
} from './gardeningLogic.js';

describe('gardeningLogic', () => {
  it('transitions through all 4 growth stages after watering', () => {
    const startMs = 10000;
    const plants = createInitialPlants();
    const sprout = plants['pl1-f2']; // starts as sprout
    const watered = waterPlantState({ ...sprout, stage: 'sprout', isWatered: false }, startMs);

    expect(computePlantStage(watered, startMs + 1000, GROWTH_CYCLE_MS)).toBe('sprout');
    expect(computePlantStage(watered, startMs + GROWTH_CYCLE_MS * 0.4, GROWTH_CYCLE_MS)).toBe('growing');
    expect(computePlantStage(watered, startMs + GROWTH_CYCLE_MS * 0.7, GROWTH_CYCLE_MS)).toBe('bud');
    expect(computePlantStage(watered, startMs + GROWTH_CYCLE_MS, GROWTH_CYCLE_MS)).toBe('mature');
  });

  it('validates watering rules (requires equipped can, not already watered or mature)', () => {
    const sprout = { id: 'p1', species: 'rose', stage: 'sprout', isWatered: false };
    expect(canWaterPlant(sprout, false).ok).toBe(false);
    expect(canWaterPlant(sprout, true).ok).toBe(true);

    const watered = waterPlantState(sprout, 5000);
    expect(canWaterPlant(watered, true).ok).toBe(false);

    const mature = { id: 'p2', species: 'rose', stage: 'mature', isWatered: true };
    expect(canWaterPlant(mature, true).ok).toBe(false);
  });

  it('allows harvesting only mature flowers and resets plant afterwards', () => {
    const bud = { id: 'p1', species: 'tulip', stage: 'bud', isWatered: true };
    expect(canHarvestPlant(bud).ok).toBe(false);

    const mature = { id: 'p1', species: 'tulip', stage: 'mature', isWatered: true };
    expect(canHarvestPlant(mature).ok).toBe(true);

    const reset = resetPlantAfterHarvest(mature);
    expect(reset.stage).toBe('sprout');
    expect(reset.isWatered).toBe(false);
    expect(reset.isHarvestable).toBe(false);
  });
});
