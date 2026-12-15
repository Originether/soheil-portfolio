"use client";

import { useEffect, useId, useMemo, useRef, type ComponentProps, type CSSProperties } from "react";
import type { ProjectColor } from "@/data/projects";
import { trackScrollProgress } from "@/lib/scrollVars";
import { cn } from "@/lib/utils";
import { buildShapes, type Shape, type ShapePattern } from "./projectShapes";
import { ShapeArt, ShapeDefs } from "./ShapeArt";

type Props = Omit<ComponentProps<"div">, "color"> & {
  /** Couleurs du projet. Sans elles, le composant lit --p-base / --p-deep / --p-accent hérités. */
  color?: Pick<ProjectColor, "base" | "deep" | "accent">;
  className?: string;
  style?: CSSProperties;
  /**
   * Assombrit le côté du texte pour garder un bon contraste.
   * « left » : voile horizontal ; « bottom » : voile vertical ; « none » : aucun.
   */
  shade?: "left" | "bottom" | "none";
  /** Formes figées (vignettes, éléments cachés). */
  still?: boolean;
  /**
   * « auto » : les formes évoluent selon la position de l'élément dans l'écran.
   * « manual » : le parent pilote lui-même la variable CSS `--pg-c` (-1 → 1),
   * par exemple la section projets épinglée de l'accueil.
   */
  scroll?: "auto" | "manual";
  /**
   * Famille de formes propre au projet (voir projectShapes.ts) : sphères pour
   * Limbo, rectangles pour Duo Play, triangles pour Cyberpunk, hexagones pour
   * PRP, orbites pour frog. Sans motif : formes organiques génériques.
   */
  pattern?: ShapePattern;
  /** Nombre de formes et graine (une composition différente par emplacement). */
  count?: number;
  seed?: string;
};

function ShapeItem({ shape, pattern, id }: { shape: Shape; pattern: ShapePattern; id: string }) {
  return (
    <span
      className="ps-item"
      style={
        {
          left: `${shape.x}%`,
          top: `${shape.y}%`,
          width: `${shape.size}%`,
          opacity: shape.opacity,
          "--rot": `${shape.rot}deg`,
          "--mx": `${shape.mx}cqw`,
          "--my": `${shape.my}cqh`,
          "--mr": `${shape.mr}deg`,
          "--ms": shape.ms,
        } as CSSProperties
      }
    >
      <span
        className={`ps-anim ps-anim-${pattern}`}
        style={{ animationDuration: `${shape.dur}s`, animationDelay: `${shape.delay}s` }}
      >
        <ShapeArt shape={shape} id={id} />
      </span>
    </span>
  );
}

/**
 * Fond d'un projet : dégradé du noir vers la couleur du projet, habité par
 * des formes arrondies qui dérivent lentement (animation CSS) et qui se
 * déplacent, tournent et grandissent au fil du scroll (`--pg-c`).
 * Tout reste dans le cadre du parent (overflow: hidden) ; figé si l'utilisateur
 * préfère réduire les animations.
 */
export function ProjectGradient({
  color,
  className,
  style,
  shade = "none",
  still,
  scroll = "auto",
  pattern,
  count = 9,
  seed = "card",
  ...rest
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const shapes = useMemo(() => (pattern ? buildShapes(pattern, count, seed, "local") : []), [pattern, count, seed]);

  useEffect(() => {
    if (scroll !== "auto" || !ref.current) return;
    return trackScrollProgress(ref.current);
  }, [scroll]);

  const vars = color
    ? ({ "--g-base": color.base, "--g-deep": color.deep, "--g-accent": color.accent } as CSSProperties)
    : undefined;
  return (
    <div
      {...rest}
      ref={ref}
      aria-hidden
      className={cn("project-gradient", still && "is-still", className)}
      data-shade={shade}
      data-pattern={pattern}
      style={{ ...vars, ...style }}
    >
      {pattern ? (
        <>
          <ShapeDefs id={id} />
          {shapes.map((s, i) => (
            <ShapeItem key={i} shape={s} pattern={pattern} id={id} />
          ))}
        </>
      ) : (
        [1, 2, 3, 4].map((n) => (
          <span key={n} className={`pg-move pg-move-${n}`}>
            <span className={`pg-blob pg-blob-${n}`} />
          </span>
        ))
      )}
    </div>
  );
}
