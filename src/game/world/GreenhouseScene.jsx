import {
  BOTANICAL_MARKET_POSITION,
  ORDER_BOARD_POSITION,
  PLANTER_BEDS_CONFIG,
} from '../../constants/gameConfig.js';
import { GreenhouseLighting } from '../lighting/GreenhouseLighting.jsx';
import { BouquetWorkbench } from '../objects/BouquetWorkbench.jsx';
import { WoodenShelf } from '../objects/GardeningTools.jsx';
import { MarketSignCorner } from '../objects/MarketSignCorner.jsx';
import { OrderBoard } from '../objects/OrderBoard.jsx';
import { PlanterBed } from '../objects/PlanterBed.jsx';
import { UnlockableFlowerPots } from '../objects/UnlockableFlowerPots.jsx';
import { WateringCan } from '../objects/WateringCan.jsx';
import { GreenhouseStructure } from './GreenhouseStructure.jsx';

export function GreenhouseScene() {
  return (
    <>
      <GreenhouseLighting />
      <GreenhouseStructure />

      {PLANTER_BEDS_CONFIG.map((bed) => (
        <PlanterBed key={bed.id} {...bed} />
      ))}

      <WoodenShelf
        id="shelf-left-1"
        position={[-5.02, 0, 3.0]}
        rotationY={Math.PI / 2}
        variant="pots"
      />
      <WoodenShelf
        id="shelf-left-2"
        position={[-5.02, 0, -2.0]}
        rotationY={Math.PI / 2}
        variant="pots"
      />
      <WoodenShelf
        id="shelf-right-1"
        position={[5.02, 0, 3.0]}
        rotationY={-Math.PI / 2}
        variant="tools"
      />
      <WoodenShelf
        id="shelf-right-2"
        position={[5.02, 0, -2.0]}
        rotationY={-Math.PI / 2}
        variant="pots"
      />

      <WoodenShelf
        id="back-shelf-left"
        position={[-3.65, 0, -6.95]}
        rotationY={0}
        variant="pots"
      />
      <WoodenShelf
        id="back-shelf-right"
        position={[3.65, 0, -6.95]}
        rotationY={0}
        variant="tools"
      />

      <WateringCan position={[4.98, 1.09, 2.25]} />
      <BouquetWorkbench position={[0, 0, -4.7]} />
      <OrderBoard position={ORDER_BOARD_POSITION} />
      <MarketSignCorner position={BOTANICAL_MARKET_POSITION} />
      <UnlockableFlowerPots />
    </>
  );
}
