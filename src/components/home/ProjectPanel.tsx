import type { Project } from "@/data/projects";
import { LinkButton } from "@/components/ui/Button";
import { LogoFallback } from "@/components/three/LogoFallback";
import { ProjectGradient } from "@/components/ui/ProjectGradient";
import { projectGradientCss } from "@/lib/projectGradient";

/** Ligne masquée animée par GSAP (reveal ligne par ligne). */
function L({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden ${className ?? ""}`}>
      <div className="reveal-line will-change-transform">{children}</div>
    </div>
  );
}

type Props = { project: Project; index: number; total: number; showFallback: boolean };

/** Panneau d'un projet dans le défilement de l'accueil. */
export function ProjectPanel({ project: p, index, showFallback }: Props) {
  return (
    <article
      aria-labelledby={`panel-${p.slug}-title`}
      className="project-panel relative isolate flex min-h-svh items-center overflow-hidden pinmode:absolute pinmode:inset-0 pinmode:min-h-0"
      data-index={index}
    >
      {/* Fond dégradé propre au panneau (mode empilé ; en mode épinglé, la scène gère les fonds) */}
      <ProjectGradient color={p.color} pattern={p.logo} shade="bottom" className="-z-10 pinmode:hidden" />
      <div className="container-x grid w-full el-gap-y-6 sec-b-16 sec-t-24 pinmode:py-0 lg:grid-cols-12 lg:el-gap-x-10">
        {/* Emplacement du logo 3D (ancre de la scène partagée) */}
        <div className="lg:order-2 lg:col-span-4 lg:col-start-8 xl:col-span-5 xl:col-start-8">
          <div
            data-anchor={`project-${index}`}
            className="relative mx-auto aspect-square w-[min(62vw,17rem)] lg:w-full lg:max-w-[27rem] xl:mr-24"
          >
            {showFallback && (
              <div className="absolute inset-0 p-[12%]">
                <LogoFallback logo={p.logo} palette={p.color} />
              </div>
            )}
          </div>
        </div>

        <div className="lg:order-1 lg:col-span-7">
          <L>
            <h3 id={`panel-${p.slug}-title`} className="text-display-lg">
              {p.title}
            </h3>
          </L>
          <L className="txt-mt-2">
            <p className="text-lead">{p.subtitle}</p>
          </L>

          <div className="blk-mt-8 grid el-gap-6 sm:grid-cols-2 lg:blk-mt-10">
            <div>
              <L>
                <h4 className="text-eyebrow">Brief</h4>
              </L>
              <L className="txt-mt-2">
                <p className="text-[0.95rem] leading-relaxed">{p.brief}</p>
              </L>
            </div>
            <div>
              <L>
                <h4 className="text-eyebrow">Concept</h4>
              </L>
              <L className="txt-mt-2">
                <p className="text-[0.95rem] leading-relaxed">{p.concept}</p>
              </L>
            </div>
          </div>

          <div className="txt-mt-7">
            <L>
              <h4 className="text-eyebrow">Key takeaways</h4>
            </L>
            <ul className="txt-mt-3 grid gap-2 sm:grid-cols-3 sm:el-gap-4">
              {p.learnings.map((l, i) => (
                <li key={i}>
                  <L>
                    <p className="border-t border-current/25 pt-3 text-sm leading-relaxed">{l}</p>
                  </L>
                </li>
              ))}
            </ul>
          </div>

          <L className="blk-mt-9 pb-1">
            <LinkButton
              href={`/work/${p.slug}`}
              variant="onColor"
              transitionColor={projectGradientCss(p.color)}
              transitionLabel={p.title}
              aria-label={`View the ${p.title} project`}
            >
              View project
            </LinkButton>
          </L>
        </div>
      </div>
    </article>
  );
}
