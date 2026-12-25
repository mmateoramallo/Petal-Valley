import { describe, expect, it } from 'vitest';
import { createInitialPlants } from '../gardening/gardeningLogic.js';
import { selectPlantsForWatering } from './wateringToolLogic.js';

describe('wateringToolLogic — multi-watering cans (Phase 7C)', () => {
  it('waters 1 plant with basic_can, up to 3 with copper_can, and up to 5 with botanical_can on the same side', () => {
    const plants = createInitialPlants();
    // Make all plants in planter-left-1 & planter-left-2 dry sprouts so they are eligible
    for (const plant of Object.values(plants)) {
      if (plant.bedId === 'planter-left-1' || plant.bedId === 'planter-left-2') {
        plant.stage = 'sprout';
        plant.isWatered = false;
        plant.isHarvestable = false;
      }
    }

    const basic = selectPlantsForWatering('pl1-f1', plants, 'basic_can', true);
    expect(basic.ok).toBe(true);
    expect(basic.targetIds).toEqual(['pl1-f1']);

    const copper = selectPlantsForWatering('pl1-f1', plants, 'copper_can', true);
    expect(copper.ok).toBe(true);
    expect(copper.targetIds).toHaveLength(3);
    expect(copper.targetIds[0]).toBe('pl1-f1');

    const botanical = selectPlantsForWatering('pl1-f1', plants, 'botanical_can', true);
    expect(botanical.ok).toBe(true);
    expect(botanical.targetIds).toHaveLength(5);
    expect(botanical.targetIds[0]).toBe('pl1-f1');
    // Never crosses the central aisle to right-side planters
    expect(botanical.targetIds.every((id) => id.startsWith('pl'))).toBe(true);
  });

  it('never waters mature plants or already-watered plants', () => {
    const plants = createInitialPlants();
    // Set pl1-f1 dry, all other pl1-* mature
    for (const plant of Object.values(plants)) {
      if (plant.bedId === 'planter-left-1') {
        plant.stage = plant.id === 'pl1-f1' ? 'sprout' : 'mature';
        plant.isWatered = plant.id !== 'pl1-f1';
        plant.isHarvestable = plant.id !== 'pl1-f1';
      }
    }

    const res = selectPlantsForWatering('pl1-f1', plants, 'copper_can', true);
    expect(res.ok).toBe(true);
    expect(res.targetIds).toEqual(['pl1-f1']);
  });
});
