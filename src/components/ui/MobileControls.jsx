import { useRef, useState } from 'react';
import { useGameStore } from '../../stores/useGameStore.js';
import { useProgressionStore } from '../../stores/useProgressionStore.js';
import { gameInput } from '../../utils/inputController.js';
import { QuickSoundButton } from './QuickSoundButton.jsx';

const JOYSTICK_RADIUS = 44;

export function MobileControls() {
  const gamePhase = useGameStore((s) => s.gamePhase);
  const activeModal = useGameStore((s) => s.activeModal);
  const isTouchMode = useGameStore((s) => s.isTouchMode);
  const renderMode = useGameStore((s) => s.renderMode);
  const hovered = useGameStore((s) => s.hoveredInteractable);
  const wateringCanOwned = useGameStore((s) => s.wateringCanOwned);
  const isWateringCanEquipped = useGameStore((s) => s.isWateringCanEquipped);
  const toggleEquipWateringCan = useGameStore((s) => s.toggleEquipWateringCan);
  const openModal = useGameStore((s) => s.openModal);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const hasBoardNotice = useProgressionStore((s) => s.hasBoardNotification());

  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const joyPointerId = useRef(null);
  const joyCenter = useRef({ x: 0, y: 0 });

  const lookPointerId = useRef(null);
  const lastLookPos = useRef({ x: 0, y: 0 });

  if (gamePhase !== 'playing' || activeModal !== 'none' || !isTouchMode || renderMode !== '3d') {
    return null;
  }

  const handleJoyDown = (e) => {
    if (joyPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joyCenter.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateJoystick(e.clientX, e.clientY);
  };

  const updateJoystick = (clientX, clientY) => {
    const dx = clientX - joyCenter.current.x;
    const dy = clientY - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, JOYSTICK_RADIUS);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;

    setKnobOffset({ x: kx, y: ky });
    // Screen Y up is negative dy, which maps to forward (+z)
    gameInput.setJoystick(kx / JOYSTICK_RADIUS, -ky / JOYSTICK_RADIUS, true);
  };

  const handleJoyMove = (e) => {
    if (e.pointerId !== joyPointerId.current) return;
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyEnd = (e) => {
    if (e.pointerId !== joyPointerId.current) return;
    joyPointerId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    gameInput.setJoystick(0, 0, false);
  };

  const handleLookDown = (e) => {
    if (lookPointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPointerId.current = e.pointerId;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e) => {
    if (e.pointerId !== lookPointerId.current) return;
    const dx = e.clientX - lastLookPos.current.x;
    const dy = e.clientY - lastLookPos.current.y;
    lastLookPos.current = { x: e.clientX, y: e.clientY };
    gameInput.addLookDelta(dx, dy);
  };

  const handleLookEnd = (e) => {
    if (e.pointerId !== lookPointerId.current) return;
    lookPointerId.current = null;
  };

  return (
    <div className="pv-mobile-layer">
      {/* Right-side touch drag zone for looking around */}
      <div
        className="pv-touch-look-zone"
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookEnd}
        onPointerCancel={handleLookEnd}
      />

      {/* Left virtual joystick */}
      <div
        className="pv-joystick-base"
        onPointerDown={handleJoyDown}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyEnd}
        onPointerCancel={handleJoyEnd}
        aria-label="Joystick de movimiento"
      >
        <div
          className="pv-joystick-knob"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Top-right mobile quick menu buttons */}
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
            onClick={toggleEquipWateringCan}
          >
            🚿 {isWateringCanEquipped ? 'Regadera' : 'Guardar'}
          </button>
        )}
        <button
          type="button"
          className="pv-mobile-pill-btn"
          onClick={pauseGame}
        >
          ⏸ Pausa
        </button>
      </div>

      {/* Bottom-right contextual interact button */}
      <button
        type="button"
        className={`pv-mobile-interact-btn ${hovered ? 'is-ready' : ''}`}
        onClick={() => gameInput.triggerInteract()}
        disabled={!hovered}
      >
        {hovered ? hovered.prompt.replace('[E] ', '') : 'Mirar objeto'}
      </button>
    </div>
  );
}
