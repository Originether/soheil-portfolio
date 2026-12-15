import { getAdjacentProjects, type Project } from "@/data/projects";
import { TLink } from "@/components/layout/PageTransition";
import { LogoFallback } from "@/components/three/LogoFallback";
import { ProjectGradient } from "@/components/ui/ProjectGradient";
import { projectGradientCss } from "@/lib/projectGradient";

/** Navigation bas de page : projet précédent / suivant, dans leur couleur. */
export function ProjectPager({ project }: { project: Project }) {
  const { prev, next } = getAdjacentProjects(project.slug);
  const items = [
    { p: prev, dir: "Previous project", arrow: "←" },
    { p: next, dir: "Next project", arrow: "→" },
  ];
  return (
    <nav aria-label="Adjacent projects" className="grid md:grid-cols-2">
      {items.map(({ p, dir, arrow }, i) => (
        <TLink
          key={dir}
          href={`/work/${p.slug}`}
          transitionColor={projectGradientCss(p.color)}
          transitionLabel={p.title}
          data-cursor={i === 0 ? "Previous" : "Next"}
          className="group relative isolate flex min-h-[18rem] flex-col justify-between overflow-hidden p-8 md:min-h-[24rem] md:p-12"
          style={{ background: "#000", color: p.color.onColor }}
        >
          <ProjectGradient color={p.color} pattern={p.logo} seed="pager" shade="left" className="-z-20" />
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(80%_80%_at_50%_120%,rgb(255_255_255/0.14),transparent)] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          />
          <span className="text-eyebrow flex items-center gap-3">
            {i === 0 && <span aria-hidden>{arrow}</span>}
            {dir}
            {i === 1 && <span aria-hidden>{arrow}</span>}
          </span>
          <span className="flex items-end justify-between gap-6">
            <span>
              <span className="text-display-lg block transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-1">
                {p.title}
              </span>
              <span className="mt-2 block">{p.subtitle}</span>
            </span>
            <span className="hidden size-24 shrink-0 transition-transform duration-700 group-hover:rotate-6 group-hover:scale-110 sm:block">
              <LogoFallback logo={p.logo} palette={p.color} />
            </span>
          </span>
        </TLink>
      ))}
    </nav>
  );
}
