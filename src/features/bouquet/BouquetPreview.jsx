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
            <ellipse cx="120" cy="144" rx="33" ry="7" fill="#5e785c" />
          </g>
        )}
      </svg>

      {/* MIDDLE LAYER: High-resolution full-stem botanical illustrations */}
      <div className="pv-bouquet-flowers-stage">
        {sortedItems.length === 0 ? (
          <div className="pv-bouquet-empty">
            <span>🌿</span>
            <p>Toca o arrastra flores aquí</p>
          </div>
        ) : (
          sortedItems.map((flower, idx) => {
            const isSelected = interactive && selectedUid === flower.uid;
            // Constrain horizontal spread gently so stems always enter the vase/wrapper mouth
            const pxX = (flower.x || 0) * (size * 0.28);
            const pxY = (flower.y || 0) * (size * 0.2);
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
                  size={Math.round(size * 0.28)}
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
            <defs>
              <clipPath id="pv-wrap-front-clip">
                <polygon points="46,120 132,146 144,234 96,234" />
                <polygon points="194,120 108,146 96,234 144,234" />
              </clipPath>
            </defs>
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

            {/* Pattern overlays for exclusive Botanical Market papers */}
            {wrapObj.pattern === 'vintage_floral' && (
              <g clipPath="url(#pv-wrap-front-clip)" opacity="0.72">
                {[
                  [78, 148, '#c9798d'],
                  [156, 146, '#c9798d'],
                  [102, 194, '#d98a6c'],
                  [138, 206, '#c9798d'],
                  [90, 170, '#789e6b'],
                  [148, 174, '#789e6b'],
                ].map(([cx, cy, col], i) => (
                  <g key={i} transform={`translate(${cx}, ${cy})`}>
                    <circle cx="-3" cy="0" r="3" fill={col} />
                    <circle cx="3" cy="0" r="3" fill={col} />
                    <circle cx="0" cy="-3" r="3" fill={col} />
                    <circle cx="0" cy="3" r="3" fill={col} />
                    <circle cx="0" cy="0" r="1.8" fill="#f7e29c" />
                  </g>
                ))}
              </g>
            )}

            {wrapObj.pattern === 'celestial' && (
              <g clipPath="url(#pv-wrap-front-clip)">
                {[
                  [76, 146, 1],
                  [162, 144, 0.9],
                  [96, 172, 0.75],
                  [146, 170, 1.05],
                  [112, 212, 0.85],
                  [136, 204, 0.7],
                ].map(([sx, sy, sc], i) => (
                  <path
                    key={i}
                    d="M0,-6 L1.5,-1.5 L6,0 L1.5,1.5 L0,6 L-1.5,1.5 L-6,0 L-1.5,-1.5 Z"
                    fill="#ffe599"
                    opacity="0.88"
                    transform={`translate(${sx}, ${sy}) scale(${sc})`}
                  />
                ))}
                <circle cx="88" cy="196" r="1.5" fill="#d9e8ff" opacity="0.8" />
                <circle cx="154" cy="190" r="1.5" fill="#d9e8ff" opacity="0.8" />
                <circle cx="122" cy="158" r="1.6" fill="#ffe599" opacity="0.75" />
              </g>
            )}

            {wrapObj.pattern === 'watercolor' && (
              <g clipPath="url(#pv-wrap-front-clip)" opacity="0.58">
                <ellipse cx="84" cy="156" rx="28" ry="18" fill="#f2c4d0" />
                <ellipse cx="154" cy="162" rx="30" ry="20" fill="#b8d9c0" />
                <ellipse cx="116" cy="208" rx="32" ry="18" fill="#c7dcf2" />
                <path
                  d="M78 166 Q94 152 108 164 M134 154 Q148 168 162 156"
                  fill="none"
                  stroke="#5d8752"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </g>
            )}

            {/* Paper crease highlight */}
            <line
              x1="120"
              y1="146"
              x2="104"
              y2="232"
              stroke="#ffffff"
              strokeWidth="2"
              opacity={wrapObj.pattern === 'celestial' ? '0.2' : '0.4'}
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
              {/* Luminous silk sheen for exclusive Market silk ribbons */}
              {ribbonObj.sheen && (
                <g opacity="0.72">
                  <line
                    x1="98"
                    y1="178"
                    x2="142"
                    y2="178"
                    stroke={ribbonObj.sheen}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <ellipse cx="101" cy="178" rx="8" ry="3" fill={ribbonObj.sheen} />
                  <ellipse cx="139" cy="178" rx="8" ry="3" fill={ribbonObj.sheen} />
                </g>
              )}
            </g>
          </g>
        ) : (
          <g className="pv-vase-anim">
            {/* Ceramic handles */}
            <path
              d="M86 160 C62 160 62 198 84 204"
              fill="none"
              stroke="#dfd0b6"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M86 160 C62 160 62 198 84 204"
              fill="none"
              stroke="#7a5b3e"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M154 160 C178 160 178 198 156 204"
              fill="none"
              stroke="#cbb696"
              strokeWidth="7.5"
              strokeLinecap="round"
            />
            <path
              d="M154 160 C178 160 178 198 156 204"
              fill="none"
              stroke="#7a5b3e"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Glazed ceramic vase body (balanced height so flowers stand tall above it) */}
            <path
              d="M88 144 C88 156 74 172 74 200 C74 228 90 242 120 242 C150 242 166 228 166 200 C166 172 152 156 152 144 Q120 152 88 144 Z"
              fill="#f3ead8"
              stroke="#7a5b3e"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            {/* Hand-painted sage botanical band */}
            <path
              d="M76 194 Q120 203 164 194 L163 208 Q120 217 77 208 Z"
              fill="#9ab88f"
              opacity="0.55"
            />
            <path
              d="M104 202 Q112 195 120 202 Q128 209 136 202"
              fill="none"
              stroke="#557a4c"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Ceramic glaze highlight */}
            <path
              d="M89 166 C84 182 84 208 93 226"
              fill="none"
              stroke="#ffffff"
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.65"
            />
            {/* Front ceramic lip */}
            <path
              d="M86 144 Q120 154 154 144"
              fill="none"
              stroke="#7a5b3e"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        )}
      </svg>
    </div>
  );
}
