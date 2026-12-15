import type { LogoKey } from "@/data/projects";
import { cn } from "@/lib/utils";
import type { LogoPalette } from "./types";

type Props = { logo: LogoKey; palette: LogoPalette; className?: string; title?: string };

/**
 * Version statique (SVG) de chaque logo : utilisée si WebGL est indisponible,
 * si `prefers-reduced-motion` est actif, pendant le chargement, et comme mini-logo.
 */
export function LogoFallback({ logo, palette, className, title }: Props) {
  const { accent, base } = palette;
  const common = {
    viewBox: "0 0 120 120",
    className: cn("h-full w-full", className),
    role: title ? "img" : undefined,
    "aria-label": title,
    "aria-hidden": title ? undefined : true,
  } as const;

  switch (logo) {
    case "ss":
      // Deux S décalés : contour accent derrière, S plein devant (couleur du texte courant).
      return (
        <svg {...common} fill="none" style={{ fontFamily: "var(--font-display)", fontWeight: 800 }}>
          <ellipse cx="60" cy="62" rx="56" ry="15" stroke={accent} strokeWidth="1" opacity="0.7" transform="rotate(-8 60 62)" />
          <text x="72" y="86" textAnchor="middle" fontSize="74" fill="none" stroke={accent} strokeWidth="2.2">
            S
          </text>
          <text x="48" y="80" textAnchor="middle" fontSize="74" fill="currentColor">
            S
          </text>
        </svg>
      );
    case "limbo":
      return (
        <svg {...common} fill="none" stroke={accent}>
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx="60" cy={44 + i * 14} rx={22 + i * 8} ry={5 + i * 1.6} strokeWidth="1.2" opacity={1 - i * 0.18} />
          ))}
          <circle cx="60" cy="58" r="8" fill={accent} stroke="none" />
          {[[38, 30, 2], [80, 24, 1.6], [70, 14, 1.2], [46, 18, 1]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={accent} stroke="none" opacity={0.7} />
          ))}
        </svg>
      );
    case "duo-play":
      return (
        <svg {...common} fill="none">
          <ellipse cx="24" cy="56" rx="11" ry="16" fill={accent} transform="rotate(-18 24 56)" />
          <rect x="21" y="70" width="5" height="16" rx="2" fill={base} transform="rotate(-18 24 56)" />
          <ellipse cx="96" cy="56" rx="11" ry="16" fill={accent} transform="rotate(18 96 56)" />
          <rect x="94" y="70" width="5" height="16" rx="2" fill={base} transform="rotate(18 96 56)" />
          <path d="M34 54 Q60 14 86 54" stroke={accent} strokeWidth="1.2" strokeDasharray="3 4" />
          <circle cx="60" cy="34" r="4.5" fill="#fffaf0" />
          <line x1="60" y1="78" x2="60" y2="92" stroke={accent} strokeWidth="1.5" />
          <line x1="20" y1="92" x2="100" y2="92" stroke={accent} strokeWidth="1" opacity=".6" />
        </svg>
      );
    case "cyberpunk":
      return (
        <svg {...common} fill="none" strokeWidth="1.2">
          <g stroke="#2ad4ff" opacity=".55" transform="translate(-1.5 0)">
            <path d="M60 18 96 40v40L60 102 24 80V40Z M60 18v84 M24 40l72 40 M96 40 24 80" />
          </g>
          <g stroke="#ff2a4a" opacity=".55" transform="translate(1.5 0)">
            <path d="M60 18 96 40v40L60 102 24 80V40Z M60 18v84 M24 40l72 40 M96 40 24 80" />
          </g>
          <g stroke={accent}>
            <path d="M60 18 96 40v40L60 102 24 80V40Z M60 18v84 M24 40l72 40 M96 40 24 80" />
          </g>
          <path d="M100 30l8-4M104 46l9 1M14 70l-8 3" stroke={accent} />
        </svg>
      );
    case "prp": {
      const pts: [number, number][] = [
        [60, 60], [38, 40], [82, 38], [30, 74], [88, 78], [60, 26], [58, 94], [16, 52], [104, 56],
      ];
      const links = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 6], [1, 7], [2, 8], [3, 7], [4, 8]];
      return (
        <svg {...common} fill="none">
          {links.map(([a, b], i) => (
            <line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={accent} strokeWidth="1" opacity=".6" />
          ))}
          {pts.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i === 0 ? 6 : 3.5} fill={accent} />
          ))}
        </svg>
      );
    }
    case "frog":
      return (
        <svg {...common} fill="none">
          <path d="M22 74c0-22 16-40 36-40 14 0 22 8 22 18 0 8-6 12-12 12" stroke={accent} strokeWidth="1.2" strokeDasharray="2 4" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={64 + c * 13}
                y={56 + r * 13}
                width="10"
                height="10"
                rx="3"
                fill={accent}
                opacity={1 - (r + c) * 0.1}
              />
            )),
          )}
          <circle cx="26" cy="76" r="9" fill={accent} opacity=".85" />
          <circle cx="40" cy="58" r="6" fill={accent} opacity=".6" />
        </svg>
      );
  }
}
