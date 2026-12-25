import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BOTANICAL_MARKET_POSITION,
  FLOWER_SPECIES,
  GROWTH_STAGES,
  ORDER_BOARD_POSITION,
  PLANTER_BEDS_CONFIG,
  PLAYER_CONFIG,
  UNLOCKABLE_POTS_CONFIG,
} from '../../constants/gameConfig.js';
import { getCharacterById } from '../../features/characters/characterCatalog.js';
import {
  createNpcRuntimeState,
  GARDEN_NAV_EDGES,
  GARDEN_NAV_NODES,
  getActiveResidentsForZone,
  getResidentLocationHint,
  NPC_COLLISION_RADIUS,
  stepNpcRuntime,
} from '../../features/npcs/npcBehavior.js';
import { getWateringTool } from '../../features/tools/toolCatalog.js';
import { getPlantWorldPosition } from '../../features/tools/wateringToolLogic.js';
import { getZoneConfig, resolveSafeZoneSpawn } from '../../features/world/zoneCatalog.js';
import {
  getLoadedAsset2D,
  preloadAssets2D,
} from '../../game2d/assetLoader2D.js';
import {
  CHAR_ANIMATIONS,
  getCharacterFrame,
} from '../../game2d/characterSpritesheet.js';
import {
  getResidentFrame2D,
  RESIDENT_ANIMATIONS_2D,
} from '../../game2d/residentSpritesheet.js';
import {
  getFlowerSprite2D,
  getGrassTile2D,
  getTreeSprite2D,
  getWateringCanSprite2D,
  getWoodFloorTile2D,
} from '../../game2d/pixelSprites2D.js';
import {
  findNearestInteractable2D,
  findTappedInteractable2D,
} from '../../game2d/world2dInteractions.js';
import {
  renderBotanicalMarket2D,
  renderCollectionGarden2D,
  renderVillageGarden2D,
} from '../../game2d/zoneRenderers2D.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { useGardenStore } from '../../stores/useGardenStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { audioManager } from '../../utils/audioManager.js';
import { clamp, resolvePlayerMovement } from '../../utils/collision.js';
import { gameInput } from '../../utils/inputController.js';
import { QuickSoundButton } from '../ui/QuickSoundButton.jsx';

const PPM = 50; // Pixels per meter
const JOYSTICK_RADIUS = 40;

const OUTDOOR_TREES = [
  [-8.0, -5.2],
  [-8.5, 0.8],
  [-7.8, 5.6],
  [8.1, -4.6],
  [8.4, 1.4],
  [7.9, 5.8],
  [-3.6, -10.0],
  [3.6, -10.0],
];

const INITIAL_POLLEN = Array.from({ length: 18 }, (_, i) => ({
  x: -4.5 + ((i * 2.3) % 9.0),
  z: -6.0 + ((i * 3.1) % 12.0),
  phase: i * 0.9,
}));

const INITIAL_BUTTERFLIES = [
  { baseX: -6.8, baseZ: -1.5, phase: 0.4, color: '#ffe57f' },
  { baseX: 6.9, baseZ: 2.2, phase: 2.1, color: '#ffd1dc' },
  { baseX: -1.8, baseZ: 8.6, phase: 3.7, color: '#fff8e7' },
  { baseX: 2.1, baseZ: -8.9, phase: 5.0, color: '#ffe57f' },
];

export function Greenhouse2DView() {
  const canvasRef = useRef(null);
  const playerRef = useRef({
    x: PLAYER_CONFIG.spawnPosition[0],
    z: PLAYER_CONFIG.spawnPosition[2],
    dir: 'up',
    animTime: 0,
    action: 'idle',
    actionUntil: 0,
    showcaseSpecies: null,
  });
  const particlesRef = useRef([]);
  const cameraRef = useRef({ x: 0, z: 3 });
  const residentsRef = useRef({});

  const [nearestTarget, setNearestTarget] = useState(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const joyPointerId = useRef(null);
  const joyCenter = useRef({ x: 0, y: 0 });

  const gamePhase = useGameStore((s) => s.gamePhase);
  const activeModal = useGameStore((s) => s.activeModal);
  const isTouchMode = useGameStore((s) => s.isTouchMode);
  const webglError = useGameStore((s) => s.webglError);
  const wateringCanOwned = useGameStore((s) => s.wateringCanOwned);
  const isWateringCanEquipped = useGameStore((s) => s.isWateringCanEquipped);
  const currentZone = useGameStore((s) => s.currentZone);
  const currentSpawnKey = useGameStore((s) => s.currentSpawnKey);
  const zoneTransitionId = useGameStore((s) => s.zoneTransitionId);

  const pickUpWateringCan = useGameStore((s) => s.pickUpWateringCan);
  const putDownWateringCan = useGameStore((s) => s.putDownWateringCan);
  const toggleEquipWateringCan = useGameStore((s) => s.toggleEquipWateringCan);
  const openModal = useGameStore((s) => s.openModal);
  const openNpcDialogue = useGameStore((s) => s.openNpcDialogue);
  const transitionToZone = useGameStore((s) => s.transitionToZone);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const showNotice = useGameStore((s) => s.showNotice);
  const retry3DMode = useGameStore((s) => s.retry3DMode);
  const emitActionEvent = useGameStore((s) => s.emitActionEvent);

  // Sync 2D player position cleanly whenever zone or spawn changes
  useEffect(() => {
    const { spawn } = resolveSafeZoneSpawn(currentZone, currentSpawnKey);
    playerRef.current.x = spawn.position[0];
    playerRef.current.z = spawn.position[2];
    playerRef.current.dir = spawn.dir2d || 'up';
    playerRef.current.action = 'idle';
    cameraRef.current.x = spawn.position[0];
    cameraRef.current.z = spawn.position[2];
    particlesRef.current = [];
  }, [currentZone, currentSpawnKey, zoneTransitionId]);

  const inventory = useGardenStore((s) => s.inventory);
  const totalFlowers = Object.values(inventory).reduce((sum, n) => sum + n, 0);

  const petals = useProgressionStore((s) => s.petals);
  const level = useProgressionStore((s) => s.level);
  const activeOrder = useProgressionStore((s) => s.activeOrder);
  const pendingDelivery = useProgressionStore((s) => s.pendingDelivery);
  const hasBoardNotice = useProgressionStore((s) => s.hasBoardNotification());

  const spawn2DParticles = (wx, wz, color, count = 12) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      particlesRef.current.push({
        x: wx,
        z: wz,
        vx: Math.cos(a) * (0.6 + Math.random() * 1.1),
        vz: Math.sin(a) * (0.6 + Math.random() * 1.1) - 0.3,
        life: 0.75,
        maxLife: 0.75,
        color,
      });
    }
  };

  const triggerActionAnim = (action, durationMs, showcaseSpecies = null) => {
    playerRef.current.action = action;
    playerRef.current.animTime = 0;
    playerRef.current.showcaseSpecies = showcaseSpecies;
    playerRef.current.actionUntil = performance.now() + durationMs;
  };

  const executeInteractWith = useCallback(
    (target) => {
      if (!target) return;
      const now = performance.now();
      if (now < playerRef.current.actionUntil) return;

      const gState = useGameStore.getState();
      const garden = useGardenStore.getState();

      if (target.type === 'watering-can') {
        if (gState.wateringCanOwned) {
          putDownWateringCan();
          triggerActionAnim('equip', 420);
          emitActionEvent('equip', 'watering-can');
          showNotice('Regadera guardada', 'Dejaste la regadera en su estación de madera.');
        } else {
          pickUpWateringCan();
          triggerActionAnim('equip', 480);
          emitActionEvent('equip', 'watering-can');
          spawn2DParticles(target.x, target.z, '#a8e6cf', 10);
          showNotice('¡Regadera equipada!', 'Acércate a cualquier brote y presiona [E] o tócalo para regarlo.');
        }
        return;
      }

      if (target.type === 'bouquet') {
        triggerActionAnim('craft', 350);
        openModal('bouquet');
        return;
      }

      if (target.type === 'order-board') {
        openModal('orders');
        return;
      }

      if (target.type === 'market-sign-corner') {
        showNotice(
          'Mercado Botánico de Amelia',
          'Amelia abrió su tienda independiente saliendo por la puerta sur, cruzando la plaza del Jardín del Valle.'
        );
        return;
      }

      if (target.type === 'exit-to-garden') {
        audioManager.playSfx('doorTransition');
        transitionToZone('village_garden', 'from_greenhouse');
        return;
      }

      if (target.type === 'enter-greenhouse') {
        audioManager.playSfx('doorTransition');
        transitionToZone('greenhouse', 'from_garden');
        return;
      }

      if (target.type === 'enter-market') {
        audioManager.playSfx('shopBell');
        transitionToZone('botanical_market', 'from_garden');
        return;
      }

      if (target.type === 'exit-to-garden-from-market') {
        audioManager.playSfx('doorTransition');
        transitionToZone('village_garden', 'from_market');
        return;
      }

      if (target.type === 'enter-collection') {
        audioManager.playSfx('doorTransition');
        transitionToZone('collection_garden', 'from_garden');
        return;
      }

      if (target.type === 'exit-collection') {
        audioManager.playSfx('doorTransition');
        transitionToZone('village_garden', 'from_collection');
        return;
      }

      if (target.type === 'locked-collection-pot') {
        const info = FLOWER_SPECIES[target.species];
        showNotice(
          info?.name || 'Nueva especie',
          `Adquiere sus semillas en el Mercado Botánico de Amelia para cultivar ${info?.shortName || 'esta variedad'} aquí.`,
          target.species
        );
        return;
      }

      if (target.type === 'garden-signpost') {
        showNotice(
          'Plaza de Petal Valley',
          '↖ Izquierda: Tu Invernadero · ↗ Derecha: Mercado Botánico de Amelia.'
        );
        return;
      }

      if (target.type === 'npc-amelia') {
        openNpcDialogue('amelia');
        return;
      }

      if (target.type === 'npc-resident' && target.characterId) {
        openNpcDialogue(target.characterId);
        return;
      }

      if (target.type === 'open-market' || target.type === 'botanical-market') {
        openModal('market');
        return;
      }

      if (target.type === 'plant') {
        const plant = garden.plants[target.id];
        if (!plant) return;
        const info = FLOWER_SPECIES[plant.species];
        const stageMeta = GROWTH_STAGES[plant.stage];

        if (plant.stage === 'mature') {
          const res = garden.harvestPlant(plant.id);
          if (res.ok) {
            // 900ms harvest & species showcase animation
            triggerActionAnim('harvest', 900, plant.species);
            spawn2DParticles(target.x, target.z, '#ffe066', 14);
            emitActionEvent('harvest', plant.id);
            showNotice(
              `¡${info.shortName} recolectada!`,
              `+1 ${info.shortName} en tu mochila (Total: ${res.newCount})`,
              plant.species
            );
          }
        } else if (plant.isWatered) {
          showNotice(
            `${info.shortName} hidratada`,
            `Creciendo (${stageMeta.label}) · Pronto abrirá sus pétalos.`,
            plant.species
          );
        } else if (!gState.isWateringCanEquipped) {
          showNotice(
            `${info.shortName} necesita riego`,
            gState.wateringCanOwned
              ? 'Equipa tu regadera con [Q] o el botón superior.'
              : 'Recoge la regadera en la estación de madera del pasillo derecho.',
            plant.species
          );
        } else {
          const equippedToolId = useProgressionStore.getState().equippedToolId || 'basic_can';
          const tool = getWateringTool(equippedToolId);
          const res = garden.waterPlant(plant.id, true, Date.now(), equippedToolId);
          if (res.ok) {
            triggerActionAnim('water', 640);
            const dropCount = res.wateredCount > 1 ? 8 : 14;
            for (const wid of res.wateredIds || [plant.id]) {
              const pos = getPlantWorldPosition(wid);
              spawn2DParticles(pos ? pos.x : target.x, pos ? pos.z : target.z, tool.particleColor, dropCount);
            }
            emitActionEvent('water', plant.id);
            if (res.wateredCount > 1) {
              showNotice(
                `Regaste ${res.wateredCount} plantas`,
                `Tu ${tool.name} hidrató ${info.shortName} y ${res.wateredCount - 1} planta(s) cercana(s).`,
                plant.species
              );
            } else {
              showNotice(`Regaste ${info.shortName}`, 'La tierra húmeda brilla bajo el sol.', plant.species);
            }
          }
        }
      }
    },
    [
      emitActionEvent,
      openModal,
      openNpcDialogue,
      pickUpWateringCan,
      putDownWateringCan,
      showNotice,
      transitionToZone,
    ]
  );

  useEffect(() => {
    const mapCode = (code) => {
      switch (code) {
        case 'KeyW':
        case 'ArrowUp':
          return 'forward';
        case 'KeyS':
        case 'ArrowDown':
          return 'backward';
        case 'KeyA':
        case 'ArrowLeft':
          return 'left';
        case 'KeyD':
        case 'ArrowRight':
          return 'right';
        case 'ShiftLeft':
        case 'ShiftRight':
          return 'sprint';
        default:
          return null;
      }
    };

    const onKeyDown = (e) => {
      const st = useGameStore.getState();
      if (st.gamePhase !== 'playing' || st.activeModal !== 'none') return;

      if (e.code === 'Escape' && !e.repeat) {
        pauseGame();
        return;
      }
      if (e.code === 'KeyI' && !e.repeat) {
        openModal('inventory');
        return;
      }
      if (e.code === 'KeyJ' && !e.repeat) {
        openModal('journal');
        return;
      }
      if (e.code === 'KeyQ' && !e.repeat) {
        toggleEquipWateringCan();
        if (st.wateringCanOwned) {
          triggerActionAnim('equip', 380);
          emitActionEvent('equip', 'watering-can');
        }
        return;
      }
      if (e.code === 'KeyE' && !e.repeat) {
        const current = findNearestInteractable2D(
          playerRef.current,
          useGardenStore.getState().plants,
          {
            wateringCanOwned: st.wateringCanOwned,
            isWateringCanEquipped: st.isWateringCanEquipped,
          },
          st.currentZone
        );
        executeInteractWith(current);
        return;
      }

      const action = mapCode(e.code);
      if (action) gameInput.setKeyboardKey(action, true);
    };

    const onKeyUp = (e) => {
      const action = mapCode(e.code);
      if (action) gameInput.setKeyboardKey(action, false);
    };

    const reset = () => gameInput.resetAllMovement();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', reset);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', reset);
    };
  }, [emitActionEvent, executeInteractWith, openModal, pauseGame, toggleEquipWateringCan]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    let rafId = 0;
    let lastTime = performance.now();

    let woodPattern = null;
    let grassPattern = null;

    const rebuildPatterns = () => {
      woodPattern = ctx.createPattern(getWoodFloorTile2D(), 'repeat');
      grassPattern = ctx.createPattern(getGrassTile2D(), 'repeat');
    };

    preloadAssets2D().then(() => {
      rebuildPatterns();
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width));
      canvas.height = Math.max(240, Math.floor(rect.height));
      rebuildPatterns();
    };
    resize();
    window.addEventListener('resize', resize);

    const renderFrame = (now) => {
      rafId = requestAnimationFrame(renderFrame);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const tSec = now / 1000;

      const gState = useGameStore.getState();
      if (!gState.isTabVisible) return;

      const garden = useGardenStore.getState();
      const player = playerRef.current;
      const isActionLocked = now < player.actionUntil;

      if (!isActionLocked && player.action !== 'idle' && player.action !== 'walk') {
        player.action = 'idle';
        player.showcaseSpecies = null;
      }

      if (
        !isActionLocked &&
        gState.gamePhase === 'playing' &&
        gState.activeModal === 'none'
      ) {
        const zoneCfg = getZoneConfig(gState.currentZone);
        const { x: mx, z: mz, sprint } = gameInput.getMovementVector();
        if (mx !== 0 || mz !== 0) {
          const speed = sprint ? PLAYER_CONFIG.sprintSpeed : PLAYER_CONFIG.walkSpeed;
          const dx = mx * speed * dt;
          const dz = -mz * speed * dt;
          const resolved = resolvePlayerMovement(
            player,
            dx,
            dz,
            PLAYER_CONFIG.radius,
            zoneCfg.colliders,
            zoneCfg.bounds
          );
          player.x = resolved.x;
          player.z = resolved.z;
          player.action = 'walk';

          if (Math.abs(mx) > Math.abs(mz)) {
            player.dir = mx > 0 ? 'right' : 'left';
          } else {
            player.dir = mz > 0 ? 'up' : 'down';
          }
        } else {
          player.action = 'idle';
        }
      }

      player.animTime += dt;

      particlesRef.current = particlesRef.current
        .map((p) => ({
          ...p,
          x: p.x + p.vx * dt,
          z: p.z + p.vz * dt,
          life: p.life - dt,
        }))
        .filter((p) => p.life > 0);

      const zoneCfg = getZoneConfig(gState.currentZone);
      const progState = useProgressionStore.getState();

      // Step wandering valley residents when in village_garden
      const dynamicResidents = [];
      if (gState.currentZone === 'village_garden') {
        const activeEntries = getActiveResidentsForZone(
          'village_garden',
          progState.activeOrder,
          progState.pendingDelivery
        );
        for (const entry of activeEntries) {
          const id = entry.id;
          if (!residentsRef.current[id]) {
            residentsRef.current[id] = createNpcRuntimeState(id);
          }
          const isTalking = gState.activeModal === 'npc-dialogue' && gState.activeNpcId === id;
          const otherNpcs = Object.values(residentsRef.current).filter((r) => r && r.id !== id);
          const st = stepNpcRuntime(residentsRef.current[id], dt, {
            paused: isTalking || gState.gamePhase !== 'playing' || gState.activeModal !== 'none',
            speed: entry.appearance?.walkSpeed || 0.95,
            playerPos: { x: player.x, z: player.z },
            otherNpcs,
          });
          residentsRef.current[id] = st;

          const char = getCharacterById(id);
          const isPending = progState.pendingDelivery?.characterId === id;
          dynamicResidents.push({
            id: `npc-${id}`,
            characterId: id,
            type: 'npc-resident',
            x: st.x,
            z: st.z,
            radius: 1.9,
            prompt: isPending
              ? `Entregar ramo a ${char?.name || id}`
              : `Hablar con ${char?.name || id}`,
            subtitle: char?.epithet || 'Habitante del valle',
            runtime: st,
            isPending,
            name: char?.name || id,
          });
        }
      }

      const nearest = findNearestInteractable2D(
        player,
        garden.plants,
        {
          wateringCanOwned: gState.wateringCanOwned,
          isWateringCanEquipped: gState.isWateringCanEquipped,
        },
        gState.currentZone,
        dynamicResidents
      );
      setNearestTarget((prev) =>
        prev?.id === nearest?.id && prev?.prompt === nearest?.prompt ? prev : nearest
      );

      const targetCamX = clamp(player.x, -zoneCfg.cameraClamp.x, zoneCfg.cameraClamp.x);
      const targetCamZ = clamp(player.z, -zoneCfg.cameraClamp.z, zoneCfg.cameraClamp.z);
      cameraRef.current.x += (targetCamX - cameraRef.current.x) * 0.14;
      cameraRef.current.z += (targetCamZ - cameraRef.current.z) * 0.14;

      const w = canvas.width;
      const h = canvas.height;
      ctx.imageSmoothingEnabled = false;

      const toScreenX = (wx) => Math.round(w / 2 + (wx - cameraRef.current.x) * PPM);
      const toScreenY = (wz) => Math.round(h / 2 + (wz - cameraRef.current.z) * PPM);

      if (gState.currentZone !== 'greenhouse') {
        const zoneDrawables =
          gState.currentZone === 'village_garden'
            ? renderVillageGarden2D({
                ctx,
                w,
                h,
                PPM,
                tSec,
                toScreenX,
                toScreenY,
                grassPattern,
                reduceAnimations: gState.reduceAnimations,
              })
            : gState.currentZone === 'collection_garden'
            ? renderCollectionGarden2D({
                ctx,
                w,
                h,
                PPM,
                tSec,
                toScreenX,
                toScreenY,
                grassPattern,
                plants: garden.plants,
                reduceAnimations: gState.reduceAnimations,
              })
            : renderBotanicalMarket2D({
                ctx,
                w,
                h,
                PPM,
                tSec,
                toScreenX,
                toScreenY,
                woodPattern,
                grassPattern,
                player,
                activeNpcId: gState.activeNpcId,
                activeModal: gState.activeModal,
                lastActionEvent: gState.lastActionEvent,
                reduceAnimations: gState.reduceAnimations,
              });

        // Add wandering valley residents depth-sorted
        if (gState.currentZone === 'village_garden') {
          for (const npc of dynamicResidents) {
            const st = npc.runtime;
            zoneDrawables.push({
              sortZ: st.z,
              draw: () => {
                const nx = toScreenX(st.x);
                const ny = toScreenY(st.z);
                const isTalking =
                  gState.activeModal === 'npc-dialogue' && gState.activeNpcId === npc.characterId;
                const distToPlayer = Math.hypot(player.x - st.x, player.z - st.z);
                const animName = isTalking
                  ? 'talk'
                  : st.state === 'walk' && (st.speedNow || 0) > 0.05
                  ? 'walk'
                  : distToPlayer < 2.2
                  ? 'greet'
                  : st.activityId && st.activityId !== 'idle'
                  ? 'activity'
                  : 'idle';
                const animMeta = RESIDENT_ANIMATIONS_2D[animName] || RESIDENT_ANIMATIONS_2D.idle;
                const frameIdx = Math.floor(tSec * animMeta.fps);
                const sprite = getResidentFrame2D(
                  npc.characterId,
                  st.dir2d || 'down',
                  animName,
                  frameIdx
                );
                // Ground shadow
                ctx.fillStyle = 'rgba(28, 38, 22, 0.28)';
                ctx.beginPath();
                ctx.ellipse(nx, ny + 4, 15, 6, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.drawImage(sprite, Math.round(nx - 26), Math.round(ny - 64), 52, 72);

                // Subtle floating bouquet marker when carrying a prepared bouquet for this resident
                if (npc.isPending) {
                  const bob = Math.round(Math.sin(tSec * 4) * 3);
                  ctx.fillStyle = 'rgba(255, 248, 232, 0.92)';
                  ctx.fillRect(nx - 12, ny - 86 + bob, 24, 18);
                  ctx.strokeStyle = '#c27a52';
                  ctx.lineWidth = 1.5;
                  ctx.strokeRect(nx - 12, ny - 86 + bob, 24, 18);
                  ctx.font = '12px sans-serif';
                  ctx.textAlign = 'center';
                  ctx.fillText('💐', nx, ny - 73 + bob);
                }
              },
            });
          }
        }

        const hasHeldBouquet = Boolean(progState.pendingDelivery);

        zoneDrawables.push({
          sortZ: player.z,
          draw: () => {
            const px = toScreenX(player.x);
            const py = toScreenY(player.z);
            const animCfg = CHAR_ANIMATIONS[player.action] || CHAR_ANIMATIONS.idle;
            const frameIdx = Math.floor(player.animTime * animCfg.fps);
            const canEquipHere =
              gState.currentZone === 'greenhouse' || gState.currentZone === 'collection_garden';
            const sprite = getCharacterFrame(
              player.dir,
              player.action,
              frameIdx,
              canEquipHere && gState.isWateringCanEquipped,
              player.showcaseSpecies
            );
            ctx.drawImage(sprite, Math.round(px - 30), Math.round(py - 68), 60, 82);
            if (hasHeldBouquet) {
              const bx = player.dir === 'left' ? px - 18 : px + 10;
              const by = py - 24;
              ctx.fillStyle = '#e7c79e';
              ctx.fillRect(bx - 5, by, 10, 11);
              ctx.fillStyle = '#5a8e46';
              ctx.fillRect(bx - 6, by - 4, 12, 5);
              ctx.fillStyle = '#e56f85';
              ctx.fillRect(bx - 5, by - 7, 4, 4);
              ctx.fillStyle = '#f2c14e';
              ctx.fillRect(bx, by - 8, 4, 4);
              ctx.fillStyle = '#b48ce2';
              ctx.fillRect(bx + 3, by - 6, 3, 4);
            }
          },
        });

        zoneDrawables.sort((a, b) => a.sortZ - b.sortZ);
        zoneDrawables.forEach((d) => d.draw());

        if (nearest) {
          const tx = toScreenX(nearest.x);
          const ty = toScreenY(nearest.z);
          ctx.strokeStyle = 'rgba(255, 232, 128, 0.85)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(tx, ty + 4, 24, 12, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (gState.currentZone === 'village_garden' && !gState.reduceAnimations) {
          INITIAL_BUTTERFLIES.forEach((b) => {
            const bx = toScreenX(b.baseX * 0.75 + Math.sin(tSec * 0.8 + b.phase) * 1.4);
            const by = toScreenY(b.baseZ * 0.6 + Math.cos(tSec * 0.7 + b.phase) * 1.1);
            const flap = Math.sin(tSec * 12 + b.phase) > 0 ? 5 : 2;
            ctx.fillStyle = b.color;
            ctx.fillRect(bx - flap - 1, by - 3, flap, 5);
            ctx.fillRect(bx + 1, by - 3, flap, 5);
            ctx.fillStyle = '#4e311d';
            ctx.fillRect(bx, by - 2, 1, 4);
          });
        }

        if (gState.currentZone === 'village_garden' && gState.showDiagnostics) {
          ctx.strokeStyle = 'rgba(122, 229, 130, 0.7)';
          ctx.lineWidth = 2;
          for (const [fromId, neighbors] of Object.entries(GARDEN_NAV_EDGES)) {
            const a = GARDEN_NAV_NODES[fromId];
            if (!a) continue;
            for (const toId of neighbors) {
              const b = GARDEN_NAV_NODES[toId];
              if (!b) continue;
              ctx.beginPath();
              ctx.moveTo(toScreenX(a.x), toScreenY(a.z));
              ctx.lineTo(toScreenX(b.x), toScreenY(b.z));
              ctx.stroke();
            }
          }
          for (const npc of dynamicResidents) {
            ctx.strokeStyle = '#4de398';
            ctx.beginPath();
            ctx.arc(
              toScreenX(npc.x),
              toScreenY(npc.z),
              NPC_COLLISION_RADIUS * PPM,
              0,
              Math.PI * 2
            );
            ctx.stroke();
          }
        }
        return;
      }

      // 1. Calm Botanical Meadow Lawn
      ctx.save();
      ctx.translate(toScreenX(0), toScreenY(0));
      ctx.fillStyle = grassPattern || '#6c9e50';
      ctx.fillRect(-w * 2, -h * 2, w * 4, h * 4);
      ctx.restore();

      // Exterior curved stepping-stone path leading to front door
      const stoneCoords = [
        [0, 8.0, 44, 18],
        [-0.2, 8.7, 38, 16],
        [0.18, 9.4, 40, 16],
        [-0.1, 10.1, 36, 15],
      ];
      stoneCoords.forEach(([sx, sz, sw, sh]) => {
        const px = toScreenX(sx) - sw / 2;
        const py = toScreenY(sz) - sh / 2;
        ctx.fillStyle = '#527d3b';
        ctx.fillRect(px - 2, py + 2, sw + 4, sh + 2);
        ctx.fillStyle = '#d6cfc2';
        ctx.fillRect(px, py, sw, sh);
        ctx.fillStyle = '#ebe5da';
        ctx.fillRect(px + 3, py + 2, sw - 10, 4);
      });

      const floorX = toScreenX(-5.5);
      const floorY = toScreenY(-7.5);
      const floorW = Math.round(11 * PPM);
      const floorH = Math.round(15 * PPM);
      const northWallH = 78;

      // Exterior soft architectural shadow around greenhouse
      ctx.fillStyle = 'rgba(28, 38, 18, 0.3)';
      ctx.fillRect(floorX - 14, floorY - northWallH + 14, floorW + 28, floorH + northWallH + 8);

      // 2. Oblique North Greenhouse Wall (Architectural Depth!)
      const wallTopY = floorY - northWallH;
      // Cedar outer frame
      ctx.fillStyle = '#5c3b23';
      ctx.fillRect(floorX - 8, wallTopY, floorW + 16, northWallH + 6);
      // Lower wooden wainscoting inside north wall
      ctx.fillStyle = '#8c5e38';
      ctx.fillRect(floorX, floorY - 26, floorW, 26);
      ctx.fillStyle = '#a67449';
      for (let wx = floorX + 6; wx < floorX + floorW - 12; wx += 22) {
        ctx.fillRect(wx, floorY - 22, 16, 18);
      }
      // 5 Tall paned greenhouse windows across north wall
      const winCount = 5;
      const winGap = 10;
      const winW = Math.floor((floorW - winGap * (winCount + 1)) / winCount);
      for (let i = 0; i < winCount; i++) {
        const wx = floorX + winGap + i * (winW + winGap);
        const wy = wallTopY + 10;
        const wh = northWallH - 38;
        ctx.fillStyle = '#bfe4f5';
        ctx.fillRect(wx, wy, winW, wh);
        // Outdoor greenery silhouette visible through glass
        ctx.fillStyle = '#8ec483';
        ctx.fillRect(wx, wy + wh - 14, winW, 14);
        // Diagonal glass reflection highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.fillRect(wx + 6, wy + 4, 8, wh - 8);
        ctx.fillRect(wx + 18, wy + 4, 3, wh - 8);
        // Wooden mullion crossbar
        ctx.fillStyle = '#5c3b23';
        ctx.fillRect(wx + Math.floor(winW / 2) - 2, wy, 4, wh);
      }
      // Hanging ivy baskets along the north header beam
      const vineImg = getLoadedAsset2D('hangingVine');
      if (vineImg) {
        [-3.4, 0, 3.4].forEach((vx) => {
          const sway = gState.reduceAnimations ? 0 : Math.sin(tSec * 1.4 + vx) * 1.5;
          ctx.drawImage(vineImg, toScreenX(vx) - 26 + sway, wallTopY + 6, 52, 48);
        });
      }

      // 3. Tiled Honey-Oak Wood Floor
      ctx.save();
      ctx.beginPath();
      ctx.rect(floorX, floorY, floorW, floorH);
      ctx.clip();
      ctx.translate(floorX, floorY);
      ctx.fillStyle = woodPattern || '#ba8759';
      ctx.fillRect(0, 0, floorW, floorH);
      ctx.restore();

      // Soft interior wall shadow along top & side floorboards
      ctx.fillStyle = 'rgba(54, 32, 16, 0.16)';
      ctx.fillRect(floorX, floorY, floorW, 14);
      ctx.fillRect(floorX, floorY, 10, floorH);
      ctx.fillRect(floorX + floorW - 10, floorY, 10, floorH);

      // 4. Artisanal Botanical Woven Runner Rug
      const rugX = toScreenX(-1.05);
      const rugY = toScreenY(-3.9);
      const rugW = Math.round(2.1 * PPM);
      const rugH = Math.round(9.4 * PPM);
      // Rug fringe top & bottom
      ctx.fillStyle = '#efe2c9';
      for (let fx = rugX + 4; fx < rugX + rugW - 4; fx += 8) {
        ctx.fillRect(fx, rugY - 5, 4, 5);
        ctx.fillRect(fx, rugY + rugH, 4, 5);
      }
      ctx.fillStyle = '#f0e2c6';
      ctx.fillRect(rugX, rugY, rugW, rugH);
      ctx.strokeStyle = '#c46347';
      ctx.lineWidth = 5;
      ctx.strokeRect(rugX + 3, rugY + 3, rugW - 6, rugH - 6);
      ctx.strokeStyle = '#6b8f58';
      ctx.lineWidth = 2;
      ctx.strokeRect(rugX + 11, rugY + 11, rugW - 22, rugH - 22);
      // Repeating botanical diamond medallions along rug
      for (let mz = -2.8; mz <= 4.2; mz += 1.75) {
        const mx = toScreenX(0);
        const my = toScreenY(mz);
        ctx.fillStyle = '#82a36d';
        ctx.fillRect(mx - 10, my - 6, 20, 12);
        ctx.fillStyle = '#d97559';
        ctx.fillRect(mx - 5, my - 3, 10, 6);
      }

      // Warm golden sunlight pools cast onto the floor
      ctx.fillStyle = 'rgba(255, 246, 204, 0.18)';
      ctx.fillRect(floorX + 18, toScreenY(-4.8), 120, 165);
      ctx.fillRect(floorX + 18, toScreenY(0.6), 120, 165);
      ctx.fillRect(floorX + floorW - 138, toScreenY(-4.8), 120, 165);
      ctx.fillRect(floorX + floorW - 138, toScreenY(0.6), 120, 165);

      // Warm lantern glow pool around Bouquet Workbench
      const lanternGrad = ctx.createRadialGradient(
        toScreenX(0),
        toScreenY(-4.6),
        10,
        toScreenX(0),
        toScreenY(-4.6),
        130
      );
      lanternGrad.addColorStop(0, 'rgba(255, 224, 150, 0.28)');
      lanternGrad.addColorStop(1, 'rgba(255, 224, 150, 0)');
      ctx.fillStyle = lanternGrad;
      ctx.fillRect(toScreenX(-3), toScreenY(-7.2), Math.round(6 * PPM), Math.round(4.8 * PPM));

      // Side & South Timber Walls with Glass Panes
      ctx.fillStyle = '#5c3b23';
      ctx.fillRect(floorX - 8, floorY, 8, floorH + 8);
      ctx.fillRect(floorX + floorW, floorY, 8, floorH + 8);
      ctx.fillRect(floorX - 8, floorY + floorH, floorW + 16, 10);
      // Side glass window insets
      ctx.fillStyle = '#a8dcf0';
      [-4.5, -0.5, 3.5].forEach((wz) => {
        ctx.fillRect(floorX - 6, toScreenY(wz), 4, 130);
        ctx.fillRect(floorX + floorW + 2, toScreenY(wz), 4, 130);
      });

      // Double Glass Entrance Door & Coir Welcome Mat at Z = +7.5
      ctx.fillStyle = '#c97a53';
      ctx.fillRect(toScreenX(-0.8), floorY + floorH - 24, Math.round(1.6 * PPM), 22);
      ctx.strokeStyle = '#7d492a';
      ctx.lineWidth = 2;
      ctx.strokeRect(toScreenX(-0.8), floorY + floorH - 24, Math.round(1.6 * PPM), 22);
      ctx.fillStyle = '#754d30';
      ctx.fillRect(toScreenX(-1.05), floorY + floorH - 2, Math.round(2.1 * PPM), 14);
      ctx.fillStyle = '#bfe4f5';
      ctx.fillRect(toScreenX(-0.88), floorY + floorH + 1, Math.round(0.8 * PPM), 7);
      ctx.fillRect(toScreenX(0.08), floorY + floorH + 1, Math.round(0.8 * PPM), 7);

      // 5. Depth-Sorted 2D Entities
      const drawables = [];
      const treeSprite = getTreeSprite2D();
      const shelfImg = getLoadedAsset2D('shelfBotanical');
      const workbenchImg = getLoadedAsset2D('workbench');
      const stationImg = getLoadedAsset2D('wateringStation');
      const orderBoardImg = getLoadedAsset2D('orderBoard');
      const marketImg = getLoadedAsset2D('botanicalMarket');

      OUTDOOR_TREES.forEach(([tx, tz]) => {
        drawables.push({
          sortZ: tz + 0.5,
          draw: () => {
            ctx.drawImage(treeSprite, toScreenX(tx) - 42, toScreenY(tz) - 82, 84, 98);
          },
        });
      });

      // 6 Raised Cedar Planters + 26 Flowers
      PLANTER_BEDS_CONFIG.forEach((bed) => {
        const bx = toScreenX(bed.position[0] - 1.0);
        const by = toScreenY(bed.position[2] - 0.95);
        const bw = Math.round(2.0 * PPM);
        const bh = Math.round(1.9 * PPM);

        drawables.push({
          sortZ: bed.position[2] - 0.65,
          draw: () => {
            // Soft shadow
            ctx.fillStyle = 'rgba(32, 20, 10, 0.26)';
            ctx.fillRect(bx + 4, by + 7, bw, bh);
            // Outer beveled cedar frame
            ctx.fillStyle = '#8c5c38';
            ctx.fillRect(bx, by, bw, bh);
            ctx.fillStyle = '#a87349';
            ctx.fillRect(bx + 2, by + 2, bw - 4, 4);
            // Oblique front wood skirt
            ctx.fillStyle = '#633f24';
            ctx.fillRect(bx, by + bh - 13, bw, 13);
            ctx.fillStyle = '#4f311b';
            ctx.fillRect(bx + 12, by + bh - 10, bw - 24, 2);
            // Iron corner brackets
            ctx.fillStyle = '#3b2b22';
            ctx.fillRect(bx, by, 6, 6);
            ctx.fillRect(bx + bw - 6, by, 6, 6);
            ctx.fillRect(bx, by + bh - 13, 6, 13);
            ctx.fillRect(bx + bw - 6, by + bh - 13, 6, 13);
            // Smooth, calm furrowed potting soil
            ctx.fillStyle = '#4a3121';
            ctx.fillRect(bx + 7, by + 7, bw - 14, bh - 21);
            ctx.fillStyle = '#3f291b';
            for (let fy = by + 15; fy < by + bh - 18; fy += 14) {
              ctx.fillRect(bx + 11, fy, bw - 22, 3);
            }
          },
        });

        bed.flowers.forEach((f, fIdx) => {
          const wx = bed.position[0] + f.x;
          const wz = bed.position[2] + f.z;
          const plant = garden.plants[f.id];
          if (!plant) return;

          drawables.push({
            sortZ: wz + 0.55,
            draw: () => {
              const swayX =
                !gState.reduceAnimations && plant.stage !== 'sprout'
                  ? Math.sin(tSec * 1.8 + wx * 2 + fIdx) * 1.4
                  : 0;
              const fx = toScreenX(wx);
              const fy = toScreenY(wz);

              if (plant.isWatered && plant.stage !== 'mature') {
                ctx.fillStyle = 'rgba(66, 133, 168, 0.55)';
                ctx.beginPath();
                ctx.ellipse(fx, fy + 3, 14, 7, 0, 0, Math.PI * 2);
                ctx.fill();
              }
              if (plant.stage === 'mature') {
                ctx.fillStyle = 'rgba(247, 212, 104, 0.45)';
                ctx.beginPath();
                ctx.ellipse(fx, fy + 3, 16, 8, 0, 0, Math.PI * 2);
                ctx.fill();
              }

              const sprite = getFlowerSprite2D(plant.species, plant.stage);
              ctx.drawImage(sprite, Math.round(fx - 22 + swayX), fy - 45, 44, 54);
            },
          });
        });
      });

      // Botanical Side Shelves
      const shelves = [
        { x: -5.02, z: 3.0, w: 0.75, h: 2.8 },
        { x: -5.02, z: -2.0, w: 0.75, h: 2.8 },
        { x: 5.02, z: 3.0, w: 0.75, h: 2.8 },
        { x: 5.02, z: -2.0, w: 0.75, h: 2.8 },
      ];
      shelves.forEach((s) => {
        drawables.push({
          sortZ: s.z + s.h / 2,
          draw: () => {
            const sx = toScreenX(s.x - s.w / 2);
            const sy = toScreenY(s.z - s.h / 2);
            const sw = Math.round(s.w * PPM);
            const sh = Math.round(s.h * PPM);
            if (shelfImg) {
              ctx.drawImage(shelfImg, sx - 2, sy, sw + 4, sh);
            } else {
              ctx.fillStyle = '#cfa06b';
              ctx.fillRect(sx, sy, sw, sh);
            }
          },
        });
      });

      // Accessible Watering Station Pedestal at (4.18, 2.25)
      drawables.push({
        sortZ: 2.35,
        draw: () => {
          const wx = toScreenX(4.18);
          const wy = toScreenY(2.25);
          if (stationImg) {
            ctx.drawImage(stationImg, wx - 26, wy - 36, 52, 54);
          } else {
            ctx.fillStyle = '#cfa06d';
            ctx.fillRect(wx - 20, wy - 18, 40, 26);
          }

          if (!gState.wateringCanOwned) {
            const toolId = useProgressionStore.getState().equippedToolId || 'basic_can';
            ctx.drawImage(getWateringCanSprite2D(toolId), wx - 20, wy - 44, 40, 40);
            // Gentle bobbing callout arrow so players spot the watering can right away
            const bob = gState.reduceAnimations ? 0 : Math.sin(tSec * 3.2) * 3;
            ctx.fillStyle = '#fbf4e4';
            ctx.fillRect(wx - 11, Math.round(wy - 64 + bob), 22, 16);
            ctx.strokeStyle = '#4e311d';
            ctx.lineWidth = 2;
            ctx.strokeRect(wx - 11, Math.round(wy - 64 + bob), 22, 16);
            ctx.fillStyle = '#4fa8d6';
            ctx.fillRect(wx - 2, Math.round(wy - 60 + bob), 4, 8);
            ctx.fillRect(wx - 4, Math.round(wy - 56 + bob), 8, 4);
          }
        },
      });

      // Artisanal Bouquet Workbench at (0, -4.7)
      drawables.push({
        sortZ: -4.15,
        draw: () => {
          const tx = toScreenX(-1.3);
          const ty = toScreenY(-5.25);
          const tw = Math.round(2.6 * PPM);
          const th = Math.round(1.25 * PPM);
          if (workbenchImg) {
            ctx.drawImage(workbenchImg, tx, ty, tw, th + 10);
          } else {
            ctx.fillStyle = '#d4a572';
            ctx.fillRect(tx, ty, tw, th);
          }
        },
      });

      // Artisanal Order Board "Cartas del valle" at (-2.95, -4.7)
      drawables.push({
        sortZ: -4.35,
        draw: () => {
          const bx = toScreenX(ORDER_BOARD_POSITION[0]);
          const by = toScreenY(ORDER_BOARD_POSITION[2]);
          const bw = 92;
          const bh = 84;
          if (orderBoardImg) {
            ctx.drawImage(orderBoardImg, Math.round(bx - bw / 2), Math.round(by - bh * 0.72), bw, bh);
          } else {
            ctx.fillStyle = '#8a5a36';
            ctx.fillRect(Math.round(bx - 36), Math.round(by - 50), 72, 46);
          }

          if (useProgressionStore.getState().hasBoardNotification()) {
            const bob = gState.reduceAnimations ? 0 : Math.sin(tSec * 2.8) * 3;
            const ex = Math.round(bx - 11);
            const ey = Math.round(by - 78 + bob);
            ctx.fillStyle = '#fbf4e4';
            ctx.fillRect(ex, ey, 22, 15);
            ctx.strokeStyle = '#633e23';
            ctx.lineWidth = 2;
            ctx.strokeRect(ex, ey, 22, 15);
            // Tiny envelope flap & rose wax seal
            ctx.strokeStyle = '#cbb799';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(ex + 2, ey + 2);
            ctx.lineTo(ex + 11, ey + 9);
            ctx.lineTo(ex + 20, ey + 2);
            ctx.stroke();
            ctx.fillStyle = '#c95b6b';
            ctx.fillRect(ex + 9, ey + 6, 4, 4);
          }
        },
      });

      // Decorative Signpost Corner pointing to Amelia's independent Botanical Market at (+2.95, -4.7)
      drawables.push({
        sortZ: -4.45,
        draw: () => {
          const mx = toScreenX(BOTANICAL_MARKET_POSITION[0]);
          const my = toScreenY(BOTANICAL_MARKET_POSITION[2]);
          ctx.fillStyle = 'rgba(32, 20, 10, 0.2)';
          ctx.fillRect(mx - 18, my + 2, 36, 7);
          ctx.fillStyle = '#6b4428';
          ctx.fillRect(mx - 3, my - 40, 6, 42);
          ctx.fillStyle = '#cfa06b';
          ctx.fillRect(mx - 20, my - 36, 40, 13);
          ctx.fillStyle = '#fbf3e4';
          ctx.fillRect(mx - 17, my - 33, 34, 7);
          ctx.fillStyle = '#5d8752';
          ctx.fillRect(mx - 13, my - 31, 26, 3);
          // Small accent terracotta pots
          ctx.fillStyle = '#c46a47';
          ctx.fillRect(mx - 17, my - 8, 10, 10);
          ctx.fillRect(mx + 8, my - 6, 9, 8);
          ctx.fillStyle = '#9b72cf';
          ctx.fillRect(mx - 15, my - 15, 6, 7);
          ctx.fillStyle = '#fff8ee';
          ctx.fillRect(mx + 10, my - 11, 5, 5);
        },
      });

      // Unlockable Ceramic Flower Pots near sunny entrance (Peony & Hydrangea)
      const unlockedSpecies = useProgressionStore.getState().unlockedSpecies || [];
      UNLOCKABLE_POTS_CONFIG.forEach((pot, pIdx) => {
        if (!unlockedSpecies.includes(pot.species)) return;
        const plant = garden.plants[pot.id];
        if (!plant) return;

        const wx = pot.position[0];
        const wz = pot.position[2];
        drawables.push({
          sortZ: wz + 0.35,
          draw: () => {
            const fx = toScreenX(wx);
            const fy = toScreenY(wz);
            // Soft pot shadow
            ctx.fillStyle = 'rgba(32, 20, 10, 0.24)';
            ctx.beginPath();
            ctx.ellipse(fx, fy + 6, 17, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            // Glazed ceramic pot body & pastel rim
            ctx.fillStyle = '#b86342';
            ctx.fillRect(fx - 12, fy - 12, 24, 18);
            ctx.fillStyle = pot.species === 'peony' ? '#e8b4c2' : '#9eb8de';
            ctx.fillRect(fx - 14, fy - 15, 28, 5);
            ctx.fillStyle = '#4a3121';
            ctx.fillRect(fx - 10, fy - 13, 20, 3);

            if (plant.isWatered && plant.stage !== 'mature') {
              ctx.fillStyle = 'rgba(66, 133, 168, 0.55)';
              ctx.beginPath();
              ctx.ellipse(fx, fy - 10, 12, 5, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            if (plant.stage === 'mature') {
              ctx.fillStyle = 'rgba(247, 212, 104, 0.48)';
              ctx.beginPath();
              ctx.ellipse(fx, fy - 10, 14, 6, 0, 0, Math.PI * 2);
              ctx.fill();
            }

            const swayX =
              !gState.reduceAnimations && plant.stage !== 'sprout'
                ? Math.sin(tSec * 1.8 + wx * 2 + pIdx) * 1.4
                : 0;
            const sprite = getFlowerSprite2D(plant.species, plant.stage);
            ctx.drawImage(sprite, Math.round(fx - 22 + swayX), fy - 56, 44, 54);
          },
        });
      });

      // Detailed 32x44 Multi-Frame Gardener Character
      drawables.push({
        sortZ: player.z,
        draw: () => {
          const px = toScreenX(player.x);
          const py = toScreenY(player.z);
          const animCfg = CHAR_ANIMATIONS[player.action] || CHAR_ANIMATIONS.idle;
          const frameIdx = Math.floor(player.animTime * animCfg.fps);
          const sprite = getCharacterFrame(
            player.dir,
            player.action,
            frameIdx,
            gState.isWateringCanEquipped,
            player.showcaseSpecies
          );
          ctx.drawImage(sprite, px - 30, py - 68, 60, 82);
          if (progState.pendingDelivery && !gState.isWateringCanEquipped) {
            const bx = player.dir === 'left' ? px - 18 : px + 10;
            const by = py - 24;
            ctx.fillStyle = '#e7c79e';
            ctx.fillRect(bx - 5, by, 10, 11);
            ctx.fillStyle = '#5a8e46';
            ctx.fillRect(bx - 6, by - 4, 12, 5);
            ctx.fillStyle = '#e56f85';
            ctx.fillRect(bx - 5, by - 7, 4, 4);
            ctx.fillStyle = '#f2c14e';
            ctx.fillRect(bx, by - 8, 4, 4);
            ctx.fillStyle = '#b48ce2';
            ctx.fillRect(bx + 3, by - 6, 3, 4);
          }
        },
      });

      drawables.sort((a, b) => a.sortZ - b.sortZ);
      drawables.forEach((d) => d.draw());

      // Contextual highlight ring around active target
      if (nearest) {
        const nx = toScreenX(nearest.x);
        const ny = toScreenY(nearest.z);
        ctx.strokeStyle = '#fff5b8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(nx, ny + 4, 22, 13, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Ambient Butterflies & Sunlit Golden Pollen Motes
      if (!gState.reduceAnimations) {
        INITIAL_POLLEN.forEach((m) => {
          const mx = m.x + Math.sin(tSec * 0.5 + m.phase) * 0.45;
          const mz = m.z + Math.cos(tSec * 0.4 + m.phase) * 0.45;
          const alpha = 0.3 + 0.35 * Math.sin(tSec * 1.6 + m.phase);
          ctx.fillStyle = `rgba(255, 244, 178, ${Math.max(0.08, alpha).toFixed(2)})`;
          ctx.fillRect(toScreenX(mx), toScreenY(mz), 4, 4);
        });

        INITIAL_BUTTERFLIES.forEach((b) => {
          const bx = toScreenX(b.baseX + Math.sin(tSec * 0.8 + b.phase) * 1.2);
          const by = toScreenY(b.baseZ + Math.cos(tSec * 0.7 + b.phase) * 0.9);
          const flap = Math.sin(tSec * 12 + b.phase) > 0 ? 5 : 2;
          ctx.fillStyle = b.color;
          ctx.fillRect(bx - flap - 1, by - 3, flap, 5);
          ctx.fillRect(bx + 1, by - 3, flap, 5);
          ctx.fillStyle = '#4e311d';
          ctx.fillRect(bx, by - 2, 1, 4);
        });
      }

      // Water splash & harvest star particles
      particlesRef.current.forEach((p) => {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(toScreenX(p.x) - 3, toScreenY(p.z) - 10, 6, 6);
      });
      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Direct tap/click on a specific flower or object, with fallback to nearestTarget
  const handleCanvasPointerDown = (e) => {
    const gState = useGameStore.getState();
    if (gState.gamePhase !== 'playing' || gState.activeModal !== 'none') return;

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const worldX = cameraRef.current.x + (clickX - canvas.width / 2) / PPM;
      const worldZ = cameraRef.current.z + (clickY - canvas.height / 2) / PPM;

      const progState = useProgressionStore.getState();
      const dynamicResidents = [];
      if (gState.currentZone === 'village_garden') {
        const activeEntries = getActiveResidentsForZone(
          'village_garden',
          progState.activeOrder,
          progState.pendingDelivery
        );
        for (const entry of activeEntries) {
          const id = entry.id;
          const st = residentsRef.current[id];
          if (!st) continue;
          const char = getCharacterById(id);
          const isPending = progState.pendingDelivery?.characterId === id;
          dynamicResidents.push({
            id: `npc-${id}`,
            characterId: id,
            type: 'npc-resident',
            x: st.x,
            z: st.z,
            radius: 1.9,
            prompt: isPending
              ? `Entregar ramo a ${char?.name || id}`
              : `Hablar con ${char?.name || id}`,
            subtitle: char?.epithet || 'Habitante del valle',
          });
        }
      }

      const tapped = findTappedInteractable2D(
        { x: worldX, z: worldZ },
        playerRef.current,
        useGardenStore.getState().plants,
        {
          wateringCanOwned: gState.wateringCanOwned,
          isWateringCanEquipped: gState.isWateringCanEquipped,
        },
        gState.currentZone,
        dynamicResidents
      );
      if (tapped) {
        executeInteractWith(tapped);
        return;
      }
    }

    if (nearestTarget) {
      executeInteractWith(nearestTarget);
    }
  };

  const handleJoyDown = (e) => {
    if (joyPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joyCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoy(e.clientX, e.clientY);
  };

  const updateJoy = (cx, cy) => {
    const dx = cx - joyCenter.current.x;
    const dy = cy - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, JOYSTICK_RADIUS);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    setKnobOffset({ x: kx, y: ky });
    gameInput.setJoystick(kx / JOYSTICK_RADIUS, -ky / JOYSTICK_RADIUS, true);
  };

  const handleJoyMove = (e) => {
    if (e.pointerId !== joyPointerId.current) return;
    updateJoy(e.clientX, e.clientY);
  };

  const handleJoyEnd = (e) => {
    if (e.pointerId !== joyPointerId.current) return;
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    gameInput.setJoystick(0, 0, false);
  };

  return (
    <div className="pv-2d-rpg-shell">
      <canvas
        ref={canvasRef}
        className="pv-2d-rpg-canvas"
        onPointerDown={handleCanvasPointerDown}
      />

      {gamePhase === 'playing' && activeModal === 'none' && (
        <>
          <div className="pv-hud-topleft" style={{ pointerEvents: 'auto' }}>
            <div className="pv-location-pill">
              <span>🌿</span>
              <span>{getZoneConfig(currentZone).name} · 🎒 {totalFlowers}</span>
              <span className="pv-hud-sep">·</span>
              <span title="Pétalos acumulados">🌸 {petals}</span>
              <span className="pv-hud-sep">·</span>
              <span title="Nivel de florista">Nv.{level}</span>
            </div>
            {activeOrder && (
              <button
                type="button"
                className="pv-active-order-pill"
                onClick={() => openModal('orders')}
              >
                <span>{pendingDelivery ? '💐' : '✉️'}</span>
                <span>
                  {pendingDelivery
                    ? `Entregar a ${getCharacterById(pendingDelivery.characterId)?.name || 'Cliente'} · ${getResidentLocationHint(pendingDelivery.characterId)}`
                    : `Encargo: ${activeOrder.title}`}
                </span>
              </button>
            )}
            {wateringCanOwned && (
              <div className={`pv-tool-pill ${isWateringCanEquipped ? '' : 'is-stowed'}`}>
                <span>🚿</span>
                <span>
                  {isWateringCanEquipped
                    ? isTouchMode
                      ? 'Regadera equipada'
                      : 'Regadera equipada ([Q])'
                    : isTouchMode
                    ? 'Regadera guardada'
                    : 'Regadera guardada ([Q])'}
                </span>
              </div>
            )}
            {webglError && (
              <button
                type="button"
                className="pv-mobile-pill-btn"
                onClick={() => retry3DMode()}
              >
                🔄 Reintentar 3D
              </button>
            )}
          </div>

          <div className="pv-mobile-top-actions">
            <QuickSoundButton compact />
            <button
              type="button"
              className="pv-mobile-pill-btn"
              onClick={() => openModal('orders')}
            >
              ✉️ {hasBoardNotice ? 'Cartas •' : 'Cartas'}
            </button>
            <button
              type="button"
              className="pv-mobile-pill-btn"
              onClick={() => openModal('market')}
            >
              🏪 Mercado
            </button>
            <button
              type="button"
              className="pv-mobile-pill-btn"
              onClick={() => openModal('journal')}
            >
              📖 Diario
            </button>
            <button
              type="button"
              className="pv-mobile-pill-btn"
              onClick={() => openModal('inventory')}
            >
              🎒 Mochila
            </button>
            {wateringCanOwned && (
              <button
                type="button"
                className={`pv-mobile-pill-btn ${isWateringCanEquipped ? 'is-equipped' : ''}`}
                onClick={() => {
                  toggleEquipWateringCan();
                  triggerActionAnim('equip', 380);
                  emitActionEvent('equip', 'watering-can');
                }}
              >
                🚿 {isWateringCanEquipped ? 'Guardar' : 'Equipar'}
              </button>
            )}
            <button
              type="button"
              className="pv-mobile-pill-btn"
              onClick={() => openModal('audio')}
            >
              🎵 Audio
            </button>
            <button
              type="button"
              className="pv-mobile-pill-btn"
              onClick={pauseGame}
            >
              ⏸ Pausa
            </button>
          </div>

          {nearestTarget && (
            <div className="pv-2d-prompt-bar">
              <strong>
                {isTouchMode ? nearestTarget.prompt : `[E] ${nearestTarget.prompt}`}
              </strong>
            </div>
          )}

          {isTouchMode && (
            <>
              <div
                className="pv-joystick-base"
                onPointerDown={handleJoyDown}
                onPointerMove={handleJoyMove}
                onPointerUp={handleJoyEnd}
                onPointerCancel={handleJoyEnd}
              >
                <div
                  className="pv-joystick-knob"
                  style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
                />
              </div>
              <button
                type="button"
                className={`pv-mobile-interact-btn ${nearestTarget ? 'is-ready' : ''}`}
                disabled={!nearestTarget}
                onClick={() => executeInteractWith(nearestTarget)}
              >
                {nearestTarget ? nearestTarget.prompt : 'Acércate'}
              </button>
            </>
          )}
        </>
      )}
    </div>
  );
}
