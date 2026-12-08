/**
 * High-resolution handcrafted botanical illustrations with full stems,
 * layered petal shading, leaf veins, and transparent backgrounds.
 * Shared across the Bouquet Studio catalog, composition canvas, and GiftView.
 */
export function FloralIllustration({ species = 'rose', size = 96 }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.55)}
      viewBox="0 0 100 155"
      aria-hidden="true"
      style={{ overflow: 'visible', display: 'block', pointerEvents: 'none' }}
    >
      {/* Full graceful botanical stem reaching down into vase/wrapper */}
      <path
        d="M50 46 C48 82 49 116 50 150"
        stroke="#3e6e30"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M49 46 C47 82 48 116 49 150"
        stroke="#639e4e"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Detailed veined botanical leaves (Lycoris radiata has slender naked scape) */}
      {species !== 'red_spider_lily' && (
        <g>
          <path
            d="M49 96 C30 86 20 95 24 104 C31 110 42 105 49 99 Z"
            fill="#568f42"
            stroke="#325925"
            strokeWidth="1.6"
          />
          <path
            d="M48 98 Q34 96 26 101"
            stroke="#82bd6a"
            strokeWidth="1.2"
            fill="none"
          />
          <path
            d="M51 82 C70 72 80 81 76 90 C69 96 58 91 51 85 Z"
            fill="#68a652"
            stroke="#325925"
            strokeWidth="1.6"
          />
          <path
            d="M52 84 Q66 82 74 87"
            stroke="#97cf7e"
            strokeWidth="1.2"
            fill="none"
          />
        </g>
      )}

      {/* ROSE — Layered velvety garden rose */}
      {species === 'rose' && (
        <g>
          <path d="M40 46 L50 53 L60 46 L55 40 L45 40 Z" fill="#3e6e30" />
          <ellipse cx="50" cy="32" rx="23" ry="20" fill="#a62132" stroke="#5e101a" strokeWidth="1.8" />
          <ellipse cx="41" cy="29" rx="14" ry="13" fill="#cf3648" />
          <ellipse cx="59" cy="30" rx="14" ry="13" fill="#d94153" />
          <ellipse cx="50" cy="36" rx="15" ry="12" fill="#e65566" />
          <ellipse cx="50" cy="27" rx="12" ry="9" fill="#f07180" />
          <path
            d="M41 28 C45 20 56 20 59 28 C57 35 44 35 43 29 C45 25 53 25 54 29"
            fill="none"
            stroke="#ffd4da"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* TULIP — Sculpted golden-amber cup petals */}
      {species === 'tulip' && (
        <g>
          <path
            d="M36 22 C36 12 44 10 50 18 C56 10 64 12 64 22"
            fill="#d97a1e"
            stroke="#733d0a"
            strokeWidth="1.8"
          />
          <path
            d="M29 26 C28 45 38 51 50 51 C62 51 72 45 71 26 C66 16 59 18 56 27 C53 15 47 15 44 27 C41 18 34 16 29 26 Z"
            fill="#f5a633"
            stroke="#733d0a"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M39 25 C40 43 45 48 50 48 C55 48 60 43 61 25 C56 18 44 18 39 25 Z"
            fill="#ffc95c"
          />
          <path
            d="M46 23 C47 34 49 41 50 44"
            stroke="#fff0b8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* DAISY — 12 delicate cream-white ray petals & textured pollen disk */}
      {species === 'daisy' && (
        <g>
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, idx) => (
            <ellipse
              key={deg}
              cx="50"
              cy="13"
              rx="5.5"
              ry="15"
              fill={idx % 2 === 0 ? '#fffdf8' : '#f7efe0'}
              stroke="#c9bca6"
              strokeWidth="1.1"
              transform={`rotate(${deg} 50 31)`}
            />
          ))}
          <circle cx="50" cy="31" r="10.5" fill="#e09f1f" stroke="#8a5c0b" strokeWidth="1.8" />
          <circle cx="50" cy="30" r="8" fill="#f7c83b" />
          <circle cx="47" cy="27" r="2.2" fill="#fff099" />
          <circle cx="53" cy="32" r="1.5" fill="#c98712" />
        </g>
      )}

      {/* SUNFLOWER — Double ring of golden petals & seeded cocoa center */}
      {species === 'sunflower' && (
        <g>
          {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((deg) => (
            <path
              key={`back-${deg}`}
              d="M50 4 C55 11 55 20 50 26 C45 20 45 11 50 4 Z"
              fill="#e09119"
              stroke="#8c5408"
              strokeWidth="1"
              transform={`rotate(${deg} 50 31)`}
            />
          ))}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <path
              key={`front-${deg}`}
              d="M50 3 C55 11 55 21 50 27 C45 21 45 11 50 3 Z"
              fill="#ffc336"
              stroke="#9e620c"
              strokeWidth="1.1"
              transform={`rotate(${deg} 50 31)`}
            />
          ))}
          <circle cx="50" cy="31" r="13.5" fill="#4f2f17" stroke="#2e190a" strokeWidth="2" />
          <circle cx="50" cy="31" r="10" fill="#694022" />
          {[
            [46, 27],
            [52, 26],
            [45, 33],
            [54, 32],
            [50, 35],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="1.3" fill="#9c673e" />
          ))}
        </g>
      )}

      {/* LAVENDER — Fragrant multi-whorl botanical violet spike */}
      {species === 'lavender' && (
        <g>
          <path d="M50 10 L50 52" stroke="#4b7d3b" strokeWidth="3" strokeLinecap="round" />
          {[12, 19, 26, 33, 40, 47].map((cy, idx) => (
            <g key={cy}>
              <ellipse
                cx={44 - (idx % 2) * 2}
                cy={cy}
                rx="5.5"
                ry="3.8"
                transform={`rotate(-28 ${44} ${cy})`}
                fill="#8c60c7"
                stroke="#4a2d73"
                strokeWidth="1.1"
              />
              <ellipse
                cx={56 + (idx % 2) * 2}
                cy={cy + 1}
                rx="5.5"
                ry="3.8"
                transform={`rotate(28 ${56} ${cy + 1})`}
                fill="#a37ade"
                stroke="#4a2d73"
                strokeWidth="1.1"
              />
              <ellipse
                cx="50"
                cy={cy - 2}
                rx="4.8"
                ry="3.6"
                fill="#cbb5f0"
                stroke="#4a2d73"
                strokeWidth="1"
              />
            </g>
          ))}
        </g>
      )}

      {/* RED SPIDER LILY (Lycoris radiata) — Crown of recurved ruffled crimson tepals & sweeping stamens */}
      {species === 'red_spider_lily' && (
        <g>
          {/* Sweeping delicate arched stamens */}
          {[
            ['M50 35 Q22 14 10 24', 10, 24],
            ['M50 35 Q26 4 18 10', 18, 10],
            ['M50 35 Q36 -2 31 3', 31, 3],
            ['M50 35 Q47 -4 45 1', 45, 1],
            ['M50 35 Q53 -4 55 1', 55, 1],
            ['M50 35 Q64 -2 69 3', 69, 3],
            ['M50 35 Q74 4 82 10', 82, 10],
            ['M50 35 Q78 14 90 24', 90, 24],
          ].map(([d, ax, ay], i) => (
            <g key={i}>
              <path d={d} stroke="#ff6b86" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <ellipse cx={ax} cy={ay} rx="2.3" ry="1.4" fill="#ffe066" />
            </g>
          ))}
          {/* Recurved ruffled crimson spider tepals */}
          {[
            'M50 38 Q30 24 16 38 Q26 42 46 39',
            'M50 38 Q70 24 84 38 Q74 42 54 39',
            'M50 37 Q32 16 23 26 Q33 31 48 37',
            'M50 37 Q68 16 77 26 Q67 31 52 37',
            'M50 37 Q38 14 35 19 Q41 27 49 36',
            'M50 37 Q62 14 65 19 Q59 27 51 36',
            'M50 39 Q38 46 30 48 Q40 49 49 41',
            'M50 39 Q62 46 70 48 Q60 49 51 41',
          ].map((d, idx) => (
            <path
              key={idx}
              d={d}
              fill={idx % 2 === 0 ? '#d62235' : '#f03e50'}
              stroke="#780d19"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          ))}
          <circle cx="50" cy="36" r="5" fill="#ff8fa3" />
          <circle cx="50" cy="36" r="2.5" fill="#ffe066" />
        </g>
      )}

      {/* CHRYSANTHEMUM — Lush multi-layered coral-peach pompon petals */}
      {species === 'chrysanthemum' && (
        <g>
          {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288, 312, 336].map((deg) => (
            <ellipse
              key={`outer-${deg}`}
              cx="50"
              cy="15"
              rx="4.8"
              ry="13"
              fill="#d96550"
              stroke="#8c3223"
              strokeWidth="1"
              transform={`rotate(${deg} 50 32)`}
            />
          ))}
          {[12, 42, 72, 102, 132, 162, 192, 222, 252, 282, 312, 342].map((deg) => (
            <ellipse
              key={`mid-${deg}`}
              cx="50"
              cy="20"
              rx="4.2"
              ry="10"
              fill="#f2927c"
              stroke="#a84432"
              strokeWidth="0.9"
              transform={`rotate(${deg} 50 32)`}
            />
          ))}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <ellipse
              key={`inner-${deg}`}
              cx="50"
              cy="25"
              rx="3.4"
              ry="6.5"
              fill="#ffd1ba"
              transform={`rotate(${deg} 50 32)`}
            />
          ))}
          <circle cx="50" cy="32" r="5.5" fill="#ffe599" stroke="#c78d24" strokeWidth="1.2" />
        </g>
      )}

      {/* WHITE LILY (Lilium candidum) — 6 sculpted snowy star petals & golden stamens */}
      {species === 'white_lily' && (
        <g>
          {[30, 90, 150, 210, 270, 330].map((deg, idx) => (
            <path
              key={`lily-${deg}`}
              d="M50 33 C42 22 44 8 50 3 C56 8 58 22 50 33 Z"
              fill={idx % 2 === 0 ? '#ffffff' : '#f7f3e8'}
              stroke="#bfb5a2"
              strokeWidth="1.3"
              strokeLinejoin="round"
              transform={`rotate(${deg} 50 33)`}
            />
          ))}
          {/* Soft sage-cream throat */}
          <circle cx="50" cy="33" r="6.5" fill="#e1ebc2" />
          {/* Delicate golden stamens */}
          {[
            [50, 33, 41, 21],
            [50, 33, 50, 17],
            [50, 33, 59, 21],
            [50, 33, 43, 42],
            [50, 33, 57, 42],
          ].map(([x1, y1, x2, y2], idx) => (
            <g key={idx}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#88ab5c" strokeWidth="1.4" />
              <ellipse cx={x2} cy={y2} rx="2.6" ry="1.5" fill="#e8b438" stroke="#9e6d10" strokeWidth="0.7" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
