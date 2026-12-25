import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PLAYER_CONFIG } from '../../constants/gameConfig.js';
import { useGameStore } from '../../stores/useGameStore.js';
import { gameInput } from '../../utils/inputController.js';
import { isPointerLockedTo } from '../../utils/pointerLockManager.js';
import {
  findInteractableData,
  getInteractables,
} from './interactionRegistry.js';

const CENTER_NDC = new THREE.Vector2(0, 0);

/**
 * Throttled center-screen raycaster that works with both desktop ([E] / click)
 * and mobile touch interact button via `gameInput`.
 */
export function InteractionRaycaster() {
  const { camera, gl } = useThree();
  const raycasterRef = useRef(new THREE.Raycaster());
  const activeHitRef = useRef(null);
  const lastRaycastTimeRef = useRef(0);

  const gamePhase = useGameStore((s) => s.gamePhase);
  const activeModal = useGameStore((s) => s.activeModal);
  const isTabVisible = useGameStore((s) => s.isTabVisible);
  const isPointerLocked = useGameStore((s) => s.isPointerLocked);
  const setHoveredInteractable = useGameStore((s) => s.setHoveredInteractable);

  useEffect(() => {
    raycasterRef.current.far = PLAYER_CONFIG.maxInteractDistance;
  }, []);

  // Immediately clear stale target when paused, modal opens, or tab loses visibility,
  // and force an instant fresh raycast as soon as active exploration resumes.
  useEffect(() => {
    if (gamePhase !== 'playing' || activeModal !== 'none' || !isTabVisible) {
      activeHitRef.current = null;
      setHoveredInteractable(null);
    } else {
      lastRaycastTimeRef.current = 0;
    }
  }, [gamePhase, activeModal, isTabVisible, isPointerLocked, setHoveredInteractable]);

  useEffect(() => {
    const domElement = gl.domElement;

    const triggerInteraction = () => {
      const state = useGameStore.getState();
      if (
        state.gamePhase !== 'playing' ||
        state.activeModal !== 'none' ||
        !state.isTabVisible
      ) {
        return;
      }
      const hit = activeHitRef.current;
      if (hit && typeof hit.onInteract === 'function') {
        hit.onInteract();
      }
    };

    const unsubscribeInput = gameInput.onInteract(triggerInteraction);

    const onKeyDown = (e) => {
      if (e.code === 'KeyE' && !e.repeat) {
        triggerInteraction();
      }
    };

    const onMouseDown = (e) => {
      const state = useGameStore.getState();
      if (
        e.button === 0 &&
        !state.isTouchMode &&
        isPointerLockedTo(domElement)
      ) {
        triggerInteraction();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onMouseDown);
    return () => {
      unsubscribeInput();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onMouseDown);
    };
  }, [gl]);

  useFrame(({ clock }) => {
    if (gamePhase !== 'playing' || activeModal !== 'none' || !isTabVisible) {
      if (activeHitRef.current !== null) {
        activeHitRef.current = null;
        setHoveredInteractable(null);
      }
      return;
    }

    const intervalSec =
      useGameStore.getState().getResolvedGraphics().raycastIntervalMs / 1000;
    const now = clock.getElapsedTime();
    if (now - lastRaycastTimeRef.current < intervalSec) {
      return;
    }
    lastRaycastTimeRef.current = now;

    const targets = getInteractables();
    if (targets.length === 0) return;

    const raycaster = raycasterRef.current;
    raycaster.setFromCamera(CENTER_NDC, camera);

    const intersections = raycaster.intersectObjects(targets, true);
    let matched = null;

    for (let i = 0; i < intersections.length; i++) {
      const data = findInteractableData(intersections[i].object);
      if (data) {
        matched = data;
        break;
      }
    }

    activeHitRef.current = matched;
    if (matched) {
      setHoveredInteractable({
        id: matched.id,
        prompt: matched.prompt,
        subtitle: matched.subtitle,
      });
    } else {
      setHoveredInteractable(null);
    }
  });

  return null;
}
