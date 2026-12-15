import type { ProjectColor } from "@/data/projects";

/** Version statique (CSS `background`) : rideau de transition, pastilles, etc. */
export function projectGradientCss(c: Pick<ProjectColor, "base" | "deep" | "accent">) {
  return `radial-gradient(70% 90% at 85% 80%, ${c.base} 0%, transparent 70%), linear-gradient(135deg, #000 0%, #000 25%, ${c.deep} 65%, ${c.base} 100%)`;
}
