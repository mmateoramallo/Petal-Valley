import { useMemo, useRef } from 'react';
import { RIBBON_OPTIONS, WRAPPING_OPTIONS } from '../../constants/gameConfig.js';
import { FloralIllustration } from './FloralIllustration.jsx';
import { buildDefaultCompositionFromSummary } from './bouquetEditorLogic.js';

/**
 * Artisanal Bouquet Composition & Presentation Stage.
 * - Step 1 (`showWrap = false`): Renders an illustrated glazed ceramic pitcher/vase on a wooden table.
 * - Steps 2..4 & GiftView (`showWrap = true`): Transitions smoothly to layered paper wrapping & animated satin bow.
 */
export function BouquetPreview({
  items,
  flowers = [],
  wrapping = 'kraft',
  ribbon = 'white',
  showWrap = true,
  interactive = false,
  selectedUid = null,
  onSelectFlower,
  onMoveFlower,
  size = 340,
}) {
  const stageRef = useRef(null);
  const dragStateRef = useRef(null);

  const wrapObj =
    WRAPPING_OPTIONS.find((w) => w.id === wrapping) || WRAPPING_OPTIONS[0];
  const ribbonObj =
    RIBBON_OPTIONS.find((r) => r.id === ribbon) || RIBBON_OPTIONS[0];

  const resolvedItems = useMemo(() => {
    if (Array.isArray(items)) return items;
    return buildDefaultCompositionFromSummary(flowers);
  }, [items, flowers]);

  const sortedItems = useMemo(
    () => [...resolvedItems].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0)),
    [resolvedItems]
  );

  const handleFlowerPointerDown = (e, flower) => {
    if (!interactive) return;
    e.stopPropagation();
    onSelectFlower?.(flower.uid);
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragStateRef.current = {
      uid: flower.uid,
      pointerId: e.pointerId,
      rect,
    };
  };

  const handleFlowerPointerMove = (e) => {
    const drag = dragStateRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const { rect, uid } = drag;
    const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const normY = ((e.clientY - rect.top) / rect.height - 0.36) * 2;
    onMoveFlower?.(uid, normX, normY);
  };

  const handleFlowerPointerUp = (e) => {
    if (dragStateRef.current && e.pointerId === dragStateRef.current.pointerId) {
      dragStateRef.current = null;
    }
  };

  return (
    <div
      ref={stageRef}
      data-bouquet-stage="true"
      className={`pv-bouquet-preview ${interactive ? 'is-interactive' : ''} ${
        showWrap ? 'is-wrapped' : 'is-vase'
      }`}
      style={{ width: size, height: size }}
      aria-label="Mesa de composición floral"
      onPointerDown={() => {
        if (interactive) onSelectFlower?.(null);
      }}
    >
      {/* Warm artisanal wooden tabletop at the bottom of the workspace */}
      <div className="pv-workbench-tabletop" aria-hidden="true" />

      {/* BACK LAYER: Ceramic Vase Back Rim OR Back Wrapping Paper Cone + Tissue */}
      <svg
        viewBox="0 0 240 260"
        className="pv-bouquet-svg pv-bouquet-back"
        shapeRendering="geometricPrecision"
      >
        {showWrap ? (
          <g className="pv-wrap-anim">
            {/* Back outer craft paper sheet */}
            <polygon
              points="36,88 120,62 204,88 144,234 96,234"
              fill={wrapObj.border}
              stroke="#5c3b23"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Soft white tissue paper inner frill */}
            <polygon
              points="48,94 86,76 120,84 154,76 192,94 140,224 100,224"
              fill="#fffdf9"
              opacity="0.9"
            />
          </g>
        ) : (
          <g className="pv-vase-anim">
            <ellipse cx="120" cy="240" rx="64" ry="11" fill="#4e311d" opacity="0.18" />
            {/* Vase interior dark opening */}
            <ellipse cx="120" cy="128" rx="35" ry="8" fill="#5e785c" />
          </g>
        )}
      </svg>

      {/* MIDDLE LAYER: High-resolution full-stem botanical illustrations */}
      <div className="pv-bouquet-flowers-stage">
        {sortedItems.length === 0 ? (
          <div className="pv-bouquet-empty">
            <span>🌿</span>
            <p>Toca o arrastra flores hacia el jarrón</p>
          </div>
        ) : (
          sortedItems.map((flower, idx) => {
            const isSelected = interactive && selectedUid === flower.uid;
            // Constrain horizontal spread gently so stems always enter the vase/wrapper mouth
            const pxX = (flower.x || 0) * (size * 0.27);
            const pxY = (flower.y || 0) * (size * 0.19);
            const flScale = flower.scale || 1;
            const flRot = flower.rotation || 0;

            return (
              <div
                key={flower.uid || `${flower.type}-${idx}`}
                className={`pv-bouquet-stem ${isSelected ? 'is-selected' : ''}`}
                style={{
                  transform: `translate(${pxX}px, ${pxY}px) rotate(${flRot}deg) scale(${flScale})`,
                  zIndex: 2 + (flower.zIndex || idx),
                  cursor: interactive ? 'grab' : 'default',
                  touchAction: interactive ? 'none' : 'auto',
                }}
                onPointerDown={(e) => handleFlowerPointerDown(e, flower)}
                onPointerMove={handleFlowerPointerMove}
                onPointerUp={handleFlowerPointerUp}
                onPointerCancel={handleFlowerPointerUp}
              >
                <FloralIllustration
                  species={flower.type}
                  size={Math.round(size * 0.27)}
                />
              </div>
            );
          })
        )}
      </div>

      {/* FRONT LAYER: Illustrated Glazed Ceramic Pitcher OR Folded Paper & Animated Satin Bow */}
      <svg
        viewBox="0 0 240 260"
        className="pv-bouquet-svg pv-bouquet-front"
        shapeRendering="geometricPrecision"
      >
        {showWrap ? (
          <g key={`wrap-${wrapping}`} className="pv-wrap-anim">
            {/* Left & right overlapping paper folds */}
            <polygon
              points="46,120 132,146 144,234 96,234"
              fill={wrapObj.color}
              stroke="#5c3b23"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <polygon
              points="194,120 108,146 96,234 144,234"
              fill={wrapObj.color}
              stroke="#5c3b23"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Paper crease highlight */}
            <line
              x1="120"
              y1="146"
              x2="104"
              y2="232"
              stroke="#ffffff"
              strokeWidth="2"
              opacity="0.4"
            />

            {/* Animated Satin Ribbon & Bow */}
            <g key={`rib-${ribbon}`} className="pv-bow-anim">
              {/* Trailing ribbon tails */}
              <path
                d="M114 182 Q102 206 94 224"
                fill="none"
                stroke={ribbonObj.color}
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M126 182 Q138 206 146 224"
                fill="none"
                stroke={ribbonObj.color}
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M114 182 Q102 206 94 224"
                fill="none"
                stroke="#4e311d"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              <path
                d="M126 182 Q138 206 146 224"
                fill="none"
                stroke="#4e311d"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
              {/* Waist band */}
              <rect
                x="93"
                y="174"
                width="54"
                height="13"
                rx="5"
                fill={ribbonObj.color}
                stroke="#4e311d"
                strokeWidth="2.8"
              />
              {/* Bow loops */}
              <ellipse
                cx="102"
                cy="180"
                rx="16"
                ry="9"
                transform="rotate(-12 102 180)"
                fill={ribbonObj.color}
                stroke="#4e311d"
                strokeWidth="2.6"
              />
              <ellipse
                cx="138"
                cy="180"
                rx="16"
                ry="9"
                transform="rotate(12 138 180)"
                fill={ribbonObj.color}
                stroke="#4e311d"
                strokeWidth="2.6"
              />
              <circle
                cx="120"
                cy="180"
                r="7"
                fill={ribbonObj.color}
                stroke="#4e311d"
                strokeWidth="2.6"
              />
            </g>
          </g>
        ) : (
          <g className="pv-vase-anim">
            {/* Ceramic handles */}
            <path
              d="M82 148 C56 148 56 192 80 198"
              fill="none"
              stroke="#dfd0b6"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M82 148 C56 148 56 192 80 198"
              fill="none"
              stroke="#7a5b3e"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M158 148 C184 148 184 192 160 198"
              fill="none"
              stroke="#cbb696"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M158 148 C184 148 184 192 160 198"
              fill="none"
              stroke="#7a5b3e"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Glazed ceramic vase body */}
            <path
              d="M85 128 C85 142 70 162 70 194 C70 226 88 240 120 240 C152 240 170 226 170 194 C170 162 155 142 155 128 Q120 136 85 128 Z"
              fill="#f3ead8"
              stroke="#7a5b3e"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Hand-painted sage botanical band */}
            <path
              d="M72 186 Q120 196 168 186 L167 202 Q120 212 73 202 Z"
              fill="#9ab88f"
              opacity="0.55"
            />
            <path
              d="M104 195 Q112 187 120 195 Q128 203 136 195"
              fill="none"
              stroke="#557a4c"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Ceramic glaze highlight */}
            <path
              d="M86 154 C80 172 80 202 90 222"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Front ceramic lip */}
            <path
              d="M83 128 Q120 138 157 128"
              fill="none"
              stroke="#7a5b3e"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
