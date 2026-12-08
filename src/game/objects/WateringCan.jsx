import { useGameStore } from '../../stores/useGameStore.js';
import { Interactable } from '../interactions/Interactable.jsx';

/**
 * Interactive copper-and-sage watering can resting on the right-side shelf.
 * Once picked up, it can be equipped/unequipped anytime with [Q] or the mobile button,
 * or placed back on its shelf spot.
 */
export function WateringCan({ position = [4.98, 1.09, 2.25] }) {
  const wateringCanOwned = useGameStore((s) => s.wateringCanOwned);
  const pickUpWateringCan = useGameStore((s) => s.pickUpWateringCan);
  const putDownWateringCan = useGameStore((s) => s.putDownWateringCan);
  const showNotice = useGameStore((s) => s.showNotice);

  if (wateringCanOwned) {
    return (
      <Interactable
        id="watering-can-spot"
        prompt="[E] Dejar regadera"
        subtitle="Estante de herramientas"
        position={position}
        onInteract={() => {
          putDownWateringCan();
          showNotice(
            'Regadera guardada',
            'Dejaste la regadera sobre el estante de madera.'
          );
        }}
      >
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.03, 10]} />
          <meshStandardMaterial color="#a8c99b" transparent opacity={0.45} />
        </mesh>
      </Interactable>
    );
  }

  return (
    <Interactable
      id="watering-can"
      prompt="[E] Recoger regadera"
      subtitle="Herramienta de riego"
      position={position}
      onInteract={() => {
        pickUpWateringCan();
        showNotice(
          '¡Regadera equipada!',
          'Acércate a cualquier brote o flor en crecimiento y presiona [E] para regarla.'
        );
      }}
    >
      <group rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.15, 0.26, 8]} />
          <meshStandardMaterial color="#67946c" roughness={0.55} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.27, 0]} castShadow>
          <cylinderGeometry args={[0.135, 0.135, 0.03, 8]} />
          <meshStandardMaterial color="#c97a4b" roughness={0.45} metalness={0.45} />
        </mesh>
        <mesh position={[0.18, 0.19, 0]} rotation={[0, 0, -0.65]} castShadow>
          <cylinderGeometry args={[0.025, 0.04, 0.26, 6]} />
          <meshStandardMaterial color="#c97a4b" roughness={0.45} metalness={0.45} />
        </mesh>
        <mesh position={[0.28, 0.27, 0]} rotation={[0, 0, -0.65]} castShadow>
          <cylinderGeometry args={[0.05, 0.025, 0.04, 6]} />
          <meshStandardMaterial color="#d89262" roughness={0.4} metalness={0.5} />
        </mesh>
        <mesh position={[-0.14, 0.18, 0]} castShadow>
          <boxGeometry args={[0.09, 0.18, 0.035]} />
          <meshStandardMaterial color="#58805c" roughness={0.6} />
        </mesh>
      </group>
    </Interactable>
  );
}
