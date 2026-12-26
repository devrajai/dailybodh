import type { PalmSelection } from '../engines/palmistry';
import type { Lang } from '../engines/types';

interface PalmMapSvgProps {
  selection: PalmSelection;
  lang: Lang;
  photoUrl?: string | null;
  photoOpacity?: number;
}

const MOUNT_COORDS: Record<PalmSelection['mountHighlight'], { cx: number; cy: number; r: number; en: string; hi: string }> = {
  jupiter: { cx: 112, cy: 175, r: 22, en: 'Jupiter', hi: 'गुरु' },
  saturn: { cx: 158, cy: 162, r: 22, en: 'Saturn', hi: 'शनि' },
  apollo: { cx: 205, cy: 170, r: 21, en: 'Sun', hi: 'सूर्य' },
  mercury: { cx: 245, cy: 194, r: 19, en: 'Mercury', hi: 'बुध' },
  venus: { cx: 102, cy: 292, r: 30, en: 'Venus', hi: 'शुक्र' },
  moon: { cx: 228, cy: 296, r: 26, en: 'Moon', hi: 'चंद्र' },
};

export function PalmMapSvg({ selection, lang, photoUrl, photoOpacity = 0.45 }: PalmMapSvgProps) {
  const m = MOUNT_COORDS[selection.mountHighlight];

  const lifePath =
    selection.lifeLine === 'wide_curve'
      ? 'M 94 218 Q 168 242 152 348'
      : selection.lifeLine === 'short_faint'
      ? 'M 94 218 Q 132 252 130 296'
      : selection.lifeLine === 'chained'
      ? 'M 94 218 Q 142 252 136 278 T 142 320 T 134 348'
      : 'M 94 218 Q 146 250 138 348';

  const headPath =
    selection.headLine === 'curved_sloping'
      ? 'M 96 218 Q 168 228 226 286'
      : selection.headLine === 'short_clear'
      ? 'M 96 218 Q 145 224 182 232'
      : selection.headLine === 'forked'
      ? 'M 96 218 Q 158 222 216 238 M 216 238 L 236 256'
      : 'M 96 218 Q 164 224 236 240';

  const heartPath =
    selection.heartLine === 'jupiter_end'
      ? 'M 248 216 Q 178 214 114 182'
      : selection.heartLine === 'saturn_end'
      ? 'M 248 216 Q 204 206 160 184'
      : selection.heartLine === 'straight_deep'
      ? 'M 248 216 Q 190 210 128 206'
      : 'M 248 216 Q 190 206 128 188 M 168 200 L 146 184 M 192 206 L 178 190';

  const fatePath =
    selection.fateLine === 'absent'
      ? ''
      : selection.fateLine === 'starts_middle'
      ? 'M 176 268 Q 170 220 162 178'
      : selection.fateLine === 'faint_broken'
      ? 'M 180 348 L 176 292 M 173 266 L 166 226 M 164 206 L 160 180'
      : 'M 180 348 Q 174 260 160 176';

  return (
    <div className="relative w-full max-w-[320px] mx-auto rounded-2xl overflow-hidden border border-[var(--border)] bg-[var(--bg-muted)]">
      {photoUrl && (
        <img
          src={photoUrl}
          alt={lang === 'hi' ? 'स्थानीय हथेली चित्र' : 'Local palm guide'}
          style={{ opacity: photoOpacity }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}
      <svg viewBox="0 0 320 390" className="relative w-full h-auto">
        {/* Stylized Hand Silhouette */}
        <path
          d="M 88 262
             L 52 214 Q 40 198 54 188 Q 66 180 78 196 L 100 222
             L 98 112 Q 98 92 114 92 Q 130 92 130 112 L 132 162
             L 138 78 Q 138 56 156 56 Q 174 56 174 78 L 174 156
             L 184 90 Q 184 68 202 68 Q 218 68 218 90 L 214 166
             L 228 122 Q 230 106 244 108 Q 258 112 254 130 L 244 198
             Q 264 268 238 332 L 222 368 L 116 368 Q 92 326 88 262 Z"
          fill={photoUrl ? 'rgba(255,250,240,0.35)' : 'var(--bg-elevated)'}
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Highlighted Mount */}
        <circle cx={m.cx} cy={m.cy} r={m.r} fill="var(--accent)" opacity="0.22" stroke="var(--accent)" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x={m.cx} y={m.cy + 4} textAnchor="middle" fill="var(--accent)" fontSize="10" fontWeight="700">
          {lang === 'hi' ? m.hi : m.en}
        </text>

        {/* Fate Line */}
        {fatePath && (
          <path
            d={fatePath}
            fill="none"
            stroke="#7C3AED"
            strokeWidth={selection.fateLine === 'faint_broken' ? 2 : 3}
            strokeLinecap="round"
            strokeDasharray={selection.fateLine === 'faint_broken' ? '6 5' : undefined}
          />
        )}
        {/* Life Line */}
        <path
          d={lifePath}
          fill="none"
          stroke="#15803D"
          strokeWidth={selection.lifeLine === 'short_faint' ? 2.5 : 4}
          strokeLinecap="round"
          strokeDasharray={selection.lifeLine === 'chained' ? '5 4' : undefined}
        />
        {/* Head Line */}
        <path d={headPath} fill="none" stroke="#2563EB" strokeWidth="3.5" strokeLinecap="round" />
        {/* Heart Line */}
        <path d={heartPath} fill="none" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
      </svg>

      <div className="flex flex-wrap justify-center gap-3 px-3 pb-3 text-[11px] font-semibold">
        <span className="flex items-center gap-1 text-[#15803D]"><span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />{lang === 'hi' ? 'जीवन' : 'Life'}</span>
        <span className="flex items-center gap-1 text-[#2563EB]"><span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />{lang === 'hi' ? 'मस्तिष्क' : 'Head'}</span>
        <span className="flex items-center gap-1 text-[#DC2626]"><span className="w-2.5 h-2.5 rounded-full bg-[#DC2626]" />{lang === 'hi' ? 'हृदय' : 'Heart'}</span>
        <span className="flex items-center gap-1 text-[#7C3AED]"><span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED]" />{lang === 'hi' ? 'भाग्य' : 'Fate'}</span>
      </div>
    </div>
  );
}
