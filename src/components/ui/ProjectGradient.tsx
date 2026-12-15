"use client";

import { useEffect, useRef, type ComponentProps, type CSSProperties } from "react";
import type { ProjectColor } from "@/data/projects";
import { trackScrollProgress } from "@/lib/scrollVars";
import { cn } from "@/lib/utils";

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
};

/**
 * Fond d'un projet : dégradé du noir vers la couleur du projet, habité par
 * des formes arrondies qui dérivent lentement (animation CSS) et qui se
 * déplacent, tournent et grandissent au fil du scroll (`--pg-c`).
 * Tout reste dans le cadre du parent (overflow: hidden) ; figé si l'utilisateur
 * préfère réduire les animations.
 */
export function ProjectGradient({ color, className, style, shade = "none", still, scroll = "auto", ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);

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
      style={{ ...vars, ...style }}
    >
      {[1, 2, 3, 4].map((n) => (
        <span key={n} className={`pg-move pg-move-${n}`}>
          <span className={`pg-blob pg-blob-${n}`} />
        </span>
      ))}
    </div>
  );
}
