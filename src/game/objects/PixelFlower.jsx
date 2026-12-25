import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { FLOWER_SPECIES, GROWTH_STAGES } from '../../constants/gameConfig.js';
import { getWateringTool } from '../../features/tools/toolCatalog.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { Interactable } from '../interactions/Interactable.jsx';
import { getPixelTexture } from '../materials/pixelTextures.js';

/**
 * 3D crossed-plane pixel-art flower with smooth growth transitions,
 * bounce feedback on water/harvest, and gentle breeze sway.
 */
export function PixelFlower({
  id,
  species = 'rose',
  position = [0, 0, 0],
  scale = 1,
  rotationY = 0,
  decorative = false,
  onWateredEffect,
}) {
  const swayRef = useRef(null);
  const currentStageScaleRef = useRef(null);
  const pulseRef = useRef(0);

  const showNotice = useGameStore((s) => s.showNotice);
  const isWateringCanEquipped = useGameStore((s) => s.isWateringCanEquipped);
  const wateringCanOwned = useGameStore((s) => s.wateringCanOwned);
  const graphicsProfile = useGameStore((s) => s.graphicsProfile);
  const reduceAnimations = useGameStore((s) => s.reduceAnimations);
  const getResolvedGraphics = useGameStore((s) => s.getResolvedGraphics);
  const emitActionEvent = useGameStore((s) => s.emitActionEvent);

  const plant = useGardenStore((s) => (decorative ? null : s.plants[id]));
  const waterPlant = useGardenStore((s) => s.waterPlant);
  const harvestPlant = useGardenStore((s) => s.harvestPlant);

  const info = FLOWER_SPECIES[species] || FLOWER_SPECIES.rose;
  const texture = useMemo(() => getPixelTexture(`flower_${species}`), [species]);
  const decorativeAnimations =
    !reduceAnimations && getResolvedGraphics(graphicsProfile).decorativeAnimations;

  const phaseOffset = useMemo(
    () => position[0] * 1.7 + position[2] * 2.3,
    [position]
  );

  const stageKey = plant ? plant.stage : 'mature';
  const stageMeta = GROWTH_STAGES[stageKey] || GROWTH_STAGES.mature;
  const targetStageScale = stageMeta.scale;

  if (currentStageScaleRef.current === null) {
    currentStageScaleRef.current = targetStageScale;
  }

  useFrame(({ clock }, delta) => {
    const group = swayRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);

    // Smooth growth transition
    currentStageScaleRef.current = THREE.MathUtils.lerp(
      currentStageScaleRef.current,
      targetStageScale,
      reduceAnimations ? 1 : Math.min(1, dt * 6)
    );

    if (pulseRef.current > 0) {
      pulseRef.current = Math.max(0, pulseRef.current - dt * 3.2);
    }

    const pulseScale = 1 + Math.sin(pulseRef.current * Math.PI) * 0.18;
    const s = currentStageScaleRef.current * pulseScale;
    group.scale.set(s, s, s);

    if (decorativeAnimations) {
      const t = clock.getElapsedTime();
      group.rotation.z = Math.sin(t * 1.4 + phaseOffset) * 0.035;
      group.rotation.x = Math.cos(t * 1.1 + phaseOffset) * 0.025;
    } else {
      group.rotation.z = 0;
      group.rotation.x = 0;
    }
  });

  const baseHeight = 0.62 * scale;
  const baseWidth = 0.46 * scale;

  let prompt = `[E] Examinar ${info.shortName}`;
  let subtitle = 'Flor decorativa';

  if (!decorative && plant) {
    if (plant.stage === 'mature') {
      prompt = `[E] Recolectar ${info.shortName}`;
      subtitle = 'Flor madura · Lista para el ramo';
    } else if (plant.isWatered) {
      prompt = `[E] ${info.shortName} (${stageMeta.label})`;
      subtitle = 'Ya está regada · Creciendo...';
    } else if (isWateringCanEquipped) {
      prompt = `[E] Regar ${info.shortName}`;
      subtitle = `Estado: ${stageMeta.label}`;
    } else {
      prompt = `[E] ${info.shortName} (${stageMeta.label})`;
      subtitle = wateringCanOwned
        ? 'Equipa la regadera [Q] para regar'
        : 'Recoge la regadera del estante derecho';
    }
  }

  const handleInteract = () => {
    if (decorative || !plant) {
      showNotice(info.name, info.description);
      return;
    }

    if (plant.stage === 'mature') {
      const res = harvestPlant(id);
      if (res.ok) {
        pulseRef.current = 1;
        emitActionEvent('harvest', id);
        showNotice(
          `¡${info.shortName} recolectada!`,
          `Añadiste +1 ${info.shortName} a tu mochila (total: ${res.newCount}).`,
          species
        );
      }
      return;
    }

    if (plant.isWatered) {
      showNotice(
        `${info.shortName} hidratada`,
        `Esta planta ya está regada (${stageMeta.label}). En unos segundos estará lista.`
      );
      return;
    }

    if (!isWateringCanEquipped) {
      showNotice(
        `${info.shortName} necesita agua`,
        wateringCanOwned
          ? 'Equipa tu regadera con [Q] (o el botón de regadera) para regar esta flor.'
          : 'Recoge la regadera de cobre en el estante de la derecha para regar tus flores.'
      );
      return;
    }

    const equippedToolId = useProgressionStore.getState().equippedToolId || 'basic_can';
    const tool = getWateringTool(equippedToolId);
    const res = waterPlant(id, true, Date.now(), equippedToolId);
    if (res.ok) {
      pulseRef.current = 1;
      emitActionEvent('water', id);
      onWateredEffect?.(position);
      if (res.wateredCount > 1) {
        showNotice(
          `Regaste ${res.wateredCount} plantas`,
          `Tu ${tool.name} hidrató ${info.shortName} y ${res.wateredCount - 1} planta(s) cercana(s).`,
          species
        );
      } else {
        showNotice(
          `Regaste ${info.shortName}`,
          '¡Las gotas refrescaron la tierra! Pronto florecerá.',
          species
        );
      }
    } else {
      showNotice(info.shortName, res.reason);
    }
  };

  return (
    <Interactable
      id={id}
      prompt={prompt}
      subtitle={subtitle}
      position={position}
      onInteract={handleInteract}
    >
      {!decorative && plant?.isWatered && plant.stage !== 'mature' && (
        <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.09, 0.16, 10]} />
          <meshStandardMaterial color="#3b5f70" transparent opacity={0.6} />
        </mesh>
      )}

      {!decorative && plant?.stage === 'mature' && (
        <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.12, 0.17, 12]} />
          <meshStandardMaterial color="#f5d167" transparent opacity={0.75} />
        </mesh>
      )}

      <group ref={swayRef} position={[0, 0, 0]} rotation={[0, rotationY, 0]}>
        {species === 'cherry_blossom' ? (
          <group>
            {/* Ornamental Cherry Blossom Mini-Tree */}
            <mesh position={[0, 0.36, 0]} castShadow>
              <cylinderGeometry args={[0.055, 0.085, 0.72, 7]} />
              <meshStandardMaterial color="#6b442b" roughness={0.9} />
            </mesh>
            <mesh position={[-0.14, 0.62, 0.04]} rotation={[0, 0, 0.55]} castShadow>
              <cylinderGeometry args={[0.025, 0.04, 0.28, 6]} />
              <meshStandardMaterial color="#6b442b" roughness={0.9} />
            </mesh>
            <mesh position={[0.14, 0.66, -0.04]} rotation={[0, 0, -0.5]} castShadow>
              <cylinderGeometry args={[0.025, 0.04, 0.28, 6]} />
              <meshStandardMaterial color="#6b442b" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.86, 0]} castShadow>
              <dodecahedronGeometry args={[0.34, 0]} />
              <meshStandardMaterial color="#f7bfd0" roughness={0.82} flatShading />
            </mesh>
            <mesh position={[-0.22, 0.76, 0.08]} castShadow>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color="#ffd9e6" roughness={0.82} flatShading />
            </mesh>
            <mesh position={[0.22, 0.8, -0.06]} castShadow>
              <dodecahedronGeometry args={[0.25, 0]} />
              <meshStandardMaterial color="#f2a7be" roughness={0.82} flatShading />
            </mesh>
          </group>
        ) : (
          <>
            <mesh position={[0, baseHeight / 2, 0]} castShadow>
              <planeGeometry args={[baseWidth, baseHeight]} />
              <meshStandardMaterial
                map={texture}
                alphaTest={0.5}
                side={THREE.DoubleSide}
                roughness={0.85}
              />
            </mesh>
            <mesh position={[0, baseHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
              <planeGeometry args={[baseWidth, baseHeight]} />
              <meshStandardMaterial
                map={texture}
                alphaTest={0.5}
                side={THREE.DoubleSide}
                roughness={0.85}
              />
            </mesh>
          </>
        )}
      </group>
    </Interactable>
  );
}
