import type { Lang, PlanetKey } from '../engines/types';
import { PLANET_INFO, RASHIS } from '../engines/vedic';

export interface ChartOccupant {
  planet: PlanetKey;
  retrograde?: boolean;
  combust?: boolean;
}

interface VedicChartSvgProps {
  style: 'north' | 'south';
  lang: Lang;
  title: string;
  lagnaRashi: number; // 0..11
  placements: Array<{ planet: PlanetKey; rashi: number; house: number; retrograde?: boolean; combust?: boolean }>;
  fixedLalKitab?: boolean;
}

// North Indian diamond coordinates for houses 1..12 (400x400 viewBox)
const NORTH_HOUSE_CENTERS: Record<number, { tx: number; ty: number; rashiX: number; rashiY: number }> = {
  1: { tx: 200, ty: 105, rashiX: 200, rashiY: 162 },
  2: { tx: 100, ty: 48, rashiX: 100, rashiY: 84 },
  3: { tx: 46, ty: 100, rashiX: 80, rashiY: 102 },
  4: { tx: 105, ty: 200, rashiX: 162, rashiY: 202 },
  5: { tx: 46, ty: 300, rashiX: 80, rashiY: 302 },
  6: { tx: 100, ty: 356, rashiX: 100, rashiY: 324 },
  7: { tx: 200, ty: 295, rashiX: 200, rashiY: 242 },
  8: { tx: 300, ty: 356, rashiX: 300, rashiY: 324 },
  9: { tx: 354, ty: 300, rashiX: 320, rashiY: 302 },
  10: { tx: 295, ty: 200, rashiX: 238, rashiY: 202 },
  11: { tx: 354, ty: 100, rashiX: 320, rashiY: 102 },
  12: { tx: 300, ty: 48, rashiX: 300, rashiY: 84 },
};

// South Indian fixed sign grid (4x4 outer cells)
const SOUTH_SIGN_POS: Array<{ rashi: number; col: number; row: number }> = [
  { rashi: 11, col: 0, row: 0 }, { rashi: 0, col: 1, row: 0 }, { rashi: 1, col: 2, row: 0 }, { rashi: 2, col: 3, row: 0 },
  { rashi: 10, col: 0, row: 1 }, { rashi: 3, col: 3, row: 1 },
  { rashi: 9, col: 0, row: 2 }, { rashi: 4, col: 3, row: 2 },
  { rashi: 8, col: 0, row: 3 }, { rashi: 7, col: 1, row: 3 }, { rashi: 6, col: 2, row: 3 }, { rashi: 5, col: 3, row: 3 },
];

export function VedicChartSvg({ style, lang, title, lagnaRashi, placements, fixedLalKitab = false }: VedicChartSvgProps) {
  const shortLabel = (p: PlanetKey, ret?: boolean) => {
    const info = PLANET_INFO[p];
    const base = lang === 'hi' ? info.shortHi : info.shortEn;
    return ret && p !== 'Rahu' && p !== 'Ketu' ? `${base}(R)` : base;
  };

  if (style === 'south') {
    const cell = 100;
    return (
      <div className="w-full max-w-[380px] mx-auto">
        <svg viewBox="0 0 400 400" className="w-full h-auto rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)]">
          {/* Outer Grid */}
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <line x1={i * cell} y1={0} x2={i * cell} y2={i === 0 || i === 4 ? 400 : 100} stroke="var(--border)" strokeWidth="1.5" />
              <line x1={i * cell} y1={i === 0 || i === 4 ? 0 : 300} x2={i * cell} y2={400} stroke="var(--border)" strokeWidth="1.5" />
              <line x1={0} y1={i * cell} x2={i === 0 || i === 4 ? 400 : 100} y2={i * cell} stroke="var(--border)" strokeWidth="1.5" />
              <line x1={i === 0 || i === 4 ? 0 : 300} y1={i * cell} x2={400} y2={i * cell} stroke="var(--border)" strokeWidth="1.5" />
            </g>
          ))}
          <rect x={100} y={100} width={200} height={200} fill="var(--bg-muted)" stroke="var(--border)" strokeWidth="1.5" />
          <text x={200} y={188} textAnchor="middle" fill="var(--accent)" fontSize="16" fontWeight="700">
            {title}
          </text>
          <text x={200} y={214} textAnchor="middle" fill="var(--text-muted)" fontSize="12">
            {fixedLalKitab
              ? lang === 'hi' ? 'स्थिर मेष भाव' : 'Fixed Aries Houses'
              : lang === 'hi' ? `लग्न: ${RASHIS[lagnaRashi].hi}` : `Lagna: ${RASHIS[lagnaRashi].en}`}
          </text>

          {SOUTH_SIGN_POS.map(({ rashi, col, row }) => {
            const occ = fixedLalKitab
              ? placements.filter((p) => p.house === rashi + 1)
              : placements.filter((p) => p.rashi === rashi);
            const isAsc = !fixedLalKitab && rashi === lagnaRashi;
            const x = col * cell;
            const y = row * cell;
            return (
              <g key={rashi}>
                {isAsc && (
                  <>
                    <line x1={x} y1={y + 22} x2={x + 22} y2={y} stroke="var(--accent)" strokeWidth="2.5" />
                    <text x={x + 92} y={y + 18} textAnchor="end" fill="var(--accent)" fontSize="10" fontWeight="700">
                      {lang === 'hi' ? 'लग्न' : 'ASC'}
                    </text>
                  </>
                )}
                <text x={x + 8} y={y + 17} fill="var(--text-muted)" fontSize="10" fontWeight="600">
                  {fixedLalKitab ? `H${rashi + 1}` : lang === 'hi' ? RASHIS[rashi].hi : RASHIS[rashi].en.slice(0, 3)}
                </text>
                {occ.map((p, idx) => {
                  const rx = x + 22 + (idx % 3) * 28;
                  const ry = y + 46 + Math.floor(idx / 3) * 22;
                  return (
                    <text
                      key={p.planet}
                      x={rx}
                      y={ry}
                      textAnchor="middle"
                      fill={PLANET_INFO[p.planet].color}
                      fontSize="13"
                      fontWeight="700"
                    >
                      {shortLabel(p.planet, p.retrograde)}
                    </text>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // Classic North Indian Diamond Chart
  return (
    <div className="w-full max-w-[380px] mx-auto">
      <svg viewBox="0 0 400 400" className="w-full h-auto rounded-xl border-2 border-[var(--accent)]/60 bg-[var(--bg-elevated)]">
        {/* Outer frame */}
        <rect x="4" y="4" width="392" height="392" fill="none" stroke="var(--accent)" strokeWidth="2" opacity="0.55" />
        {/* Diagonals */}
        <line x1="4" y1="4" x2="396" y2="396" stroke="var(--border)" strokeWidth="2" />
        <line x1="396" y1="4" x2="4" y2="396" stroke="var(--border)" strokeWidth="2" />
        {/* Inner diamond */}
        <polygon points="200,4 396,200 200,396 4,200" fill="none" stroke="var(--accent)" strokeWidth="2" opacity="0.7" />

        {/* Houses 1..12 */}
        {Array.from({ length: 12 }, (_, idx) => {
          const house = idx + 1;
          const signIdx = fixedLalKitab ? idx : (lagnaRashi + idx) % 12;
          const occ = placements.filter((p) => p.house === house);
          const pos = NORTH_HOUSE_CENTERS[house];
          return (
            <g key={house}>
              {/* Sign number (1..12) */}
              <text
                x={pos.rashiX}
                y={pos.rashiY}
                textAnchor="middle"
                fill="var(--text-muted)"
                fontSize="12"
                fontWeight="700"
              >
                {signIdx + 1}
              </text>
              {/* Planet list */}
              {occ.length <= 3 ? (
                <text
                  x={pos.tx}
                  y={pos.ty}
                  textAnchor="middle"
                  fontSize="13.5"
                  fontWeight="700"
                  fill="var(--text)"
                >
                  {occ.map((p, i) => (
                    <tspan key={p.planet} fill={PLANET_INFO[p.planet].color} dx={i === 0 ? 0 : 5}>
                      {shortLabel(p.planet, p.retrograde)}
                    </tspan>
                  ))}
                </text>
              ) : (
                <>
                  <text x={pos.tx} y={pos.ty - 9} textAnchor="middle" fontSize="12.5" fontWeight="700">
                    {occ.slice(0, 3).map((p, i) => (
                      <tspan key={p.planet} fill={PLANET_INFO[p.planet].color} dx={i === 0 ? 0 : 4}>
                        {shortLabel(p.planet, p.retrograde)}
                      </tspan>
                    ))}
                  </text>
                  <text x={pos.tx} y={pos.ty + 10} textAnchor="middle" fontSize="12.5" fontWeight="700">
                    {occ.slice(3).map((p, i) => (
                      <tspan key={p.planet} fill={PLANET_INFO[p.planet].color} dx={i === 0 ? 0 : 4}>
                        {shortLabel(p.planet, p.retrograde)}
                      </tspan>
                    ))}
                  </text>
                </>
              )}
              {house === 1 && !fixedLalKitab && (
                <text x={200} y={42} textAnchor="middle" fill="var(--accent)" fontSize="10" fontWeight="700">
                  {lang === 'hi' ? 'लग्न' : 'LAGNA'}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="text-center text-xs text-[var(--text-muted)] mt-2 font-medium">{title}</p>
    </div>
  );
}
