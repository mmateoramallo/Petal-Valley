import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PLAYER_CONFIG } from '../../constants/gameConfig.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { resolvePlayerMovement } from '../../utils/collision.js';
import { gameInput } from '../../utils/inputController.js';

const MOUSE_SENSITIVITY = 0.0022;
const TOUCH_LOOK_SENSITIVITY = 0.0042;
const MAX_PITCH = 1.32;

/**
 * First-person camera & movement controller using unified desktop + touch input.
 * All per-frame updates happen via refs/camera directly without triggering React renders.
 */
export function FirstPersonController() {
  const { camera, gl } = useThree();
  const gamePhase = useGameStore((s) => s.gamePhase);
  const activeModal = useGameStore((s) => s.activeModal);
  const isTouchMode = useGameStore((s) => s.isTouchMode);
  const isTabVisible = useGameStore((s) => s.isTabVisible);
  const setPointerLocked = useGameStore((s) => s.setPointerLocked);
  const toggleControlsHelp = useGameStore((s) => s.toggleControlsHelp);
  const toggleEquipWateringCan = useGameStore((s) => s.toggleEquipWateringCan);
  const toggleDiagnostics = useGameStore((s) => s.toggleDiagnostics);
  const openModal = useGameStore((s) => s.openModal);

  const bobPhaseRef = useRef(0);

  const eulerRef = useRef(
    new THREE.Euler(0, PLAYER_CONFIG.spawnRotationY, 0, 'YXZ')
  );
  const posRef = useRef({
    x: PLAYER_CONFIG.spawnPosition[0],
    z: PLAYER_CONFIG.spawnPosition[2],
  });

  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());

  useEffect(() => {
    camera.position.set(
      PLAYER_CONFIG.spawnPosition[0],
      PLAYER_CONFIG.eyeHeight,
      PLAYER_CONFIG.spawnPosition[2]
    );
    camera.rotation.order = 'YXZ';
    camera.quaternion.setFromEuler(eulerRef.current);
  }, [camera]);

  // Pointer Lock lifecycle (desktop only)
  useEffect(() => {
    if (isTouchMode) return undefined;
    const domElement = gl.domElement;

    const onPointerLockChange = () => {
      const locked = document.pointerLockElement === domElement;
      setPointerLocked(locked);
    };

    const onMouseMove = (e) => {
      if (document.pointerLockElement !== domElement) return;
      const state = useGameStore.getState();
      if (state.gamePhase !== 'playing' || state.activeModal !== 'none') return;

      eulerRef.current.y -= e.movementX * MOUSE_SENSITIVITY;
      eulerRef.current.x = Math.max(
        -MAX_PITCH,
        Math.min(MAX_PITCH, eulerRef.current.x - e.movementY * MOUSE_SENSITIVITY)
      );
      camera.quaternion.setFromEuler(eulerRef.current);
    };

    const onCanvasClick = () => {
      const state = useGameStore.getState();
      if (
        state.gamePhase === 'playing' &&
        state.activeModal === 'none' &&
        document.pointerLockElement !== domElement
      ) {
        domElement.requestPointerLock?.();
      }
    };

    document.addEventListener('pointerlockchange', onPointerLockChange);
    document.addEventListener('mousemove', onMouseMove);
    domElement.addEventListener('click', onCanvasClick);

    return () => {
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      document.removeEventListener('mousemove', onMouseMove);
      domElement.removeEventListener('click', onCanvasClick);
    };
  }, [camera, gl, isTouchMode, setPointerLocked]);

  // Keyboard movement & shortcut listeners
  useEffect(() => {
    const mapCodeToAction = (code) => {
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
      const state = useGameStore.getState();
      if (e.code === 'F3' && !e.repeat) {
        e.preventDefault();
        toggleDiagnostics();
        return;
      }
      if (e.code === 'KeyH' && !e.repeat) {
        toggleControlsHelp();
        return;
      }
      if (e.code === 'KeyI' && !e.repeat && state.gamePhase === 'playing') {
        if (state.activeModal === 'inventory') {
          state.closeModal();
        } else if (state.activeModal === 'none') {
          openModal('inventory');
        }
        return;
      }
      if (e.code === 'KeyQ' && !e.repeat && state.gamePhase === 'playing' && state.activeModal === 'none') {
        toggleEquipWateringCan();
        return;
      }
      const action = mapCodeToAction(e.code);
      if (action) {
        gameInput.setKeyboardKey(action, true);
      }
    };

    const onKeyUp = (e) => {
      const action = mapCodeToAction(e.code);
      if (action) {
        gameInput.setKeyboardKey(action, false);
      }
    };

    const resetAll = () => gameInput.resetAllMovement();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', resetAll);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', resetAll);
    };
  }, [openModal, toggleControlsHelp, toggleEquipWateringCan]);

  useEffect(() => {
    if (gamePhase !== 'playing' || activeModal !== 'none') {
      gameInput.resetAllMovement();
    }
  }, [gamePhase, activeModal]);

  useFrame((_, delta) => {
    if (gamePhase !== 'playing' || activeModal !== 'none' || !isTabVisible) return;

    // Apply any queued touch look deltas
    const { dx, dy } = gameInput.consumeLookDelta();
    if (dx !== 0 || dy !== 0) {
      eulerRef.current.y -= dx * TOUCH_LOOK_SENSITIVITY;
      eulerRef.current.x = Math.max(
        -MAX_PITCH,
        Math.min(MAX_PITCH, eulerRef.current.x - dy * TOUCH_LOOK_SENSITIVITY)
      );
      camera.quaternion.setFromEuler(eulerRef.current);
    }

    const { x: moveX, z: moveZ, sprint } = gameInput.getMovementVector();
    if (moveZ === 0 && moveX === 0) return;

    const dt = Math.min(delta, 0.05);
    const yaw = eulerRef.current.y;
    forwardVec.current.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    rightVec.current.set(Math.cos(yaw), 0, -Math.sin(yaw));

    const speed = sprint ? PLAYER_CONFIG.sprintSpeed : PLAYER_CONFIG.walkSpeed;
    const deltaX =
      (forwardVec.current.x * moveZ + rightVec.current.x * moveX) * speed * dt;
    const deltaZ =
      (forwardVec.current.z * moveZ + rightVec.current.z * moveX) * speed * dt;

    const next = resolvePlayerMovement(posRef.current, deltaX, deltaZ);
    posRef.current = next;

    const st = useGameStore.getState();
    const allowBob =
      !st.reduceAnimations && st.getResolvedGraphics().decorativeAnimations;
    let bobOffset = 0;
    if (allowBob) {
      bobPhaseRef.current += dt * (sprint ? 11 : 8);
      bobOffset = Math.sin(bobPhaseRef.current) * 0.02;
    }

    camera.position.set(next.x, PLAYER_CONFIG.eyeHeight + bobOffset, next.z);
  });

  return null;
}
