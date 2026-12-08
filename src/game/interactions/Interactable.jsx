import { useEffect, useRef } from 'react';
import {
  registerInteractable,
  unregisterInteractable,
} from './interactionRegistry.js';

/**
 * Wraps any 3D object/group to make it discoverable by the center-screen
 * interaction raycaster. Each object defines its own prompt and behavior.
 */
export function Interactable({
  id,
  prompt,
  subtitle = '',
  onInteract,
  children,
  ...groupProps
}) {
  const groupRef = useRef(null);

  useEffect(() => {
    const group = groupRef.current;
    if (!group) return undefined;

    group.userData.interactable = {
      id,
      prompt,
      subtitle,
      onInteract,
    };
    registerInteractable(group);

    return () => {
      unregisterInteractable(group);
      delete group.userData.interactable;
    };
  }, [id, prompt, subtitle, onInteract]);

  return (
    <group ref={groupRef} {...groupProps}>
      {children}
    </group>
  );
}
