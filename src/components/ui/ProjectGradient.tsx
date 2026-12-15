import type { ComponentProps, CSSProperties } from "react";
import type { ProjectColor } from "@/data/projects";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<"div">, "color"> & {
  /** Couleurs du projet. Sans elles, le composant lit --p-base / --p-deep / --p-accent hérités. */
  color?: Pick<ProjectColor, "base" | "deep" | "accent">;
  className?: string;
  style?: CSSProperties;
  /**
   * Assombrit le côté gauche (là où se trouvent les textes) pour garder un bon contraste.
   * « left » : voile horizontal ; « bottom » : voile vertical ; « none » : aucun.
   */
  shade?: "left" | "bottom" | "none";
  /** Formes figées (vignettes, éléments cachés). */
  still?: boolean;
};

/**
 * Fond d'un projet : dégradé du noir vers la couleur du projet, habité par
 * des formes arrondies qui dérivent et se déforment lentement.
 * Tout reste dans le cadre du parent (overflow: hidden) ; 100 % CSS (transforms
 * animés par le compositeur), figé si l'utilisateur préfère réduire les animations.
 */
export function ProjectGradient({ color, className, style, shade = "none", still, ...rest }: Props) {
  const vars = color
    ? ({ "--g-base": color.base, "--g-deep": color.deep, "--g-accent": color.accent } as CSSProperties)
    : undefined;
  return (
    <div
      {...rest}
      aria-hidden
      className={cn("project-gradient", still && "is-still", className)}
      data-shade={shade}
      style={{ ...vars, ...style }}
    >
      <span className="pg-blob pg-blob-1" />
      <span className="pg-blob pg-blob-2" />
      <span className="pg-blob pg-blob-3" />
      <span className="pg-blob pg-blob-4" />
    </div>
  );
}

/** Version statique (CSS `background`) : rideau de transition, pastilles, etc. */
export function projectGradientCss(c: Pick<ProjectColor, "base" | "deep" | "accent">) {
  return `radial-gradient(70% 90% at 85% 80%, ${c.base} 0%, transparent 70%), linear-gradient(135deg, #000 0%, #000 25%, ${c.deep} 65%, ${c.base} 100%)`;
}
