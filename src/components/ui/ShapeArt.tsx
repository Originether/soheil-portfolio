"use client";

import type { CSSProperties } from "react";
import type { Shape } from "./projectShapes";

/**
 * Dégradés SVG partagés par les formes d'un même calque.
 * Les couleurs viennent des variables CSS --gb (base), --gd (deep), --ga (accent).
 */
export function ShapeDefs({ id }: { id: string }) {
  return (
    <svg aria-hidden width="0" height="0" className="absolute" focusable="false">
      <defs>
        {/* Sphère brillante : reflet décentré */}
        <radialGradient id={`${id}-sph`} cx="36%" cy="30%" r="74%">
          <stop offset="0%" style={{ stopColor: "color-mix(in oklab, var(--ga) 70%, white)" }} />
          <stop offset="22%" style={{ stopColor: "var(--ga)" }} />
          <stop offset="55%" style={{ stopColor: "var(--gb)" }} />
          <stop offset="100%" style={{ stopColor: "var(--gd)" }} />
        </radialGradient>
        {/* Bulle : centre transparent, bord coloré */}
        <radialGradient id={`${id}-bub`} cx="50%" cy="50%" r="50%">
          <stop offset="55%" style={{ stopColor: "var(--gb)", stopOpacity: 0.05 }} />
          <stop offset="88%" style={{ stopColor: "var(--gb)", stopOpacity: 0.45 }} />
          <stop offset="100%" style={{ stopColor: "var(--ga)", stopOpacity: 0.75 }} />
        </radialGradient>
        <linearGradient id={`${id}-l0`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--ga)" }} />
          <stop offset="45%" style={{ stopColor: "var(--gb)" }} />
          <stop offset="100%" style={{ stopColor: "var(--gd)" }} />
        </linearGradient>
        <linearGradient id={`${id}-l1`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--gb)" }} />
          <stop offset="100%" style={{ stopColor: "var(--gd)" }} />
        </linearGradient>
        <linearGradient id={`${id}-l2`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "color-mix(in oklab, var(--ga) 80%, white)" }} />
          <stop offset="100%" style={{ stopColor: "var(--gb)" }} />
        </linearGradient>
      </defs>
    </svg>
  );
}

const HEX = "25,0 75,0 100,43.3 75,86.6 25,86.6 0,43.3";

function hexAt(cx: number, cy: number, r: number) {
  const h = r * 0.866;
  return `${cx - r / 2},${cy - h} ${cx + r / 2},${cy - h} ${cx + r},${cy} ${cx + r / 2},${cy + h} ${cx - r / 2},${cy + h} ${cx - r},${cy}`;
}

/** Une forme, dessinée dans un viewBox de 100 de large. */
export function ShapeArt({ shape, id }: { shape: Shape; id: string }) {
  const H = Math.round(100 * shape.aspect * 10) / 10;
  const lin = `url(#${id}-l${shape.tone})`;
  const stroke = shape.tone === 1 ? "var(--gb)" : "var(--ga)";
  let body: React.ReactNode = null;

  switch (shape.kind) {
    case "sphere":
      body = (
        <>
          <circle cx="50" cy="50" r="50" fill={`url(#${id}-sph)`} />
          <ellipse cx="34" cy="26" rx="13" ry="8" fill="white" opacity="0.28" transform="rotate(-30 34 26)" />
        </>
      );
      break;
    case "bubble":
      body = (
        <>
          <circle cx="50" cy="50" r="49" fill={`url(#${id}-bub)`} stroke="var(--ga)" strokeOpacity="0.55" strokeWidth="0.8" />
          <path d="M22 34 A32 32 0 0 1 44 18" fill="none" stroke="white" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
        </>
      );
      break;
    case "rect":
      body =
        shape.fill === "outline" ? (
          <rect x="1" y="1" width="98" height={H - 2} rx="3" fill="none" stroke={stroke} strokeWidth="1.4" />
        ) : (
          <>
            <rect x="0" y="0" width="100" height={H} rx="3" fill={lin} />
            {/* Ligne centrale façon table de ping-pong */}
            {shape.aspect > 0.45 && shape.aspect < 0.8 && (
              <line x1="50" y1="3" x2="50" y2={H - 3} stroke="white" strokeOpacity="0.28" strokeWidth="0.8" />
            )}
          </>
        );
      break;
    case "bar":
      body = <rect x="0" y="0" width="100" height={H} rx={H / 2} fill={`url(#${id}-l2)`} />;
      break;
    case "triangle": {
      const pts = `50,0 100,${H} 0,${H}`;
      if (shape.fill === "solid") body = <polygon points={pts} fill={lin} />;
      else if (shape.fill === "glow")
        body = (
          <polygon points={pts} fill="var(--ga)" fillOpacity="0.06" stroke="var(--ga)" strokeWidth="1.6" strokeLinejoin="round" />
        );
      else
        body = (
          <>
            <polygon points={pts} fill="none" stroke={stroke} strokeWidth="0.8" />
            <polygon points={`50,${H * 0.36} 76,${H * 0.86} 24,${H * 0.86}`} fill={lin} opacity="0.7" />
          </>
        );
      break;
    }
    case "hexagon":
      body =
        shape.fill === "outline" ? (
          <>
            <polygon points={HEX} fill="none" stroke={stroke} strokeWidth="1.3" />
            <polygon points={hexAt(50, 43.3, 30)} fill="none" stroke={stroke} strokeOpacity="0.45" strokeWidth="0.8" />
          </>
        ) : (
          <polygon points={HEX} fill={lin} />
        );
      break;
    case "hexcluster": {
      const r = 20;
      const cells: [number, number][] = [
        [50, 52],
        [50, 52 - 1.732 * r],
        [50, 52 + 1.732 * r],
        [50 - 1.5 * r, 52 - 0.866 * r],
        [50 + 1.5 * r, 52 - 0.866 * r],
        [50 - 1.5 * r, 52 + 0.866 * r],
        [50 + 1.5 * r, 52 + 0.866 * r],
      ];
      body = cells.map(([cx, cy], i) => (
        <polygon
          key={i}
          points={hexAt(cx, cy, r - 1.5)}
          fill={i === 0 || i === 4 ? lin : "none"}
          stroke={stroke}
          strokeOpacity={i === 0 ? 0 : 0.8}
          strokeWidth="0.9"
        />
      ));
      break;
    }
    case "rings":
      body = [48, 37, 26, 15].map((r, i) => (
        <circle
          key={r}
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={i % 2 ? "var(--gb)" : "var(--ga)"}
          strokeOpacity={1 - i * 0.15}
          strokeWidth={i === 0 ? 1.6 : 0.9}
        />
      ));
      break;
    case "dotring":
      body = (
        <>
          <circle cx="50" cy="50" r="47" fill="none" stroke="var(--ga)" strokeWidth="2.4" strokeDasharray="0.1 7" strokeLinecap="round" />
          <circle cx="50" cy="50" r="31" fill="none" stroke="var(--gb)" strokeWidth="1" strokeDasharray="16 9" />
          <circle cx="50" cy="19" r="4" fill="var(--ga)" />
        </>
      );
      break;
    case "arc":
      body = (
        <>
          <path d="M50 3 A47 47 0 1 1 6 66" fill="none" stroke={`url(#${id}-l0)`} strokeWidth="3" strokeLinecap="round" />
          <circle cx="6" cy="66" r="4.5" fill="var(--ga)" />
        </>
      );
      break;
    case "disc":
      body = (
        <>
          <circle cx="50" cy="50" r="50" fill="var(--gb)" />
          <circle cx="62" cy="58" r="26" fill="var(--gd)" opacity="0.85" />
        </>
      );
      break;
  }

  return (
    <svg
      viewBox={`0 0 100 ${H}`}
      overflow="visible"
      className={`ps-svg ps-${shape.kind} ps-fill-${shape.fill}`}
      style={{ aspectRatio: `100 / ${H}` } as CSSProperties}
      focusable="false"
    >
      {body}
    </svg>
  );
}
