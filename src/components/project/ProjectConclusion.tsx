import type { Project } from "@/data/projects";
import { pad2 } from "@/lib/utils";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function ProjectConclusion({ project: p }: { project: Project }) {
  const [first, ...rest] = p.renders;
  return (
    <section aria-labelledby="conclusion" className="border-t border-line py-24 md:py-36">
      <div className="container-x">
        <SectionTitle eyebrow="03 — Résultat" title="Rendus finaux" size="lg" />
        <div className="mt-14 grid gap-4 md:mt-20 md:grid-cols-2 md:gap-6">
          {first && (
            <Reveal className="md:col-span-2">
              <Media media={first} parallax sizes="100vw" />
            </Reveal>
          )}
          {rest.map((m, i) => (
            <Reveal key={m.src} delay={i * 0.08}>
              <Media media={m} parallax sizes="(min-width: 768px) 50vw, 100vw" />
            </Reveal>
          ))}
        </div>

        <div className="mt-24 grid gap-10 md:mt-36 lg:grid-cols-12">
          <SectionTitle id="conclusion" title="Conclusion" className="lg:col-span-4" />
          <Reveal className="lg:col-span-7 lg:col-start-6">
            <p className="text-lead">{p.conclusion}</p>
          </Reveal>
        </div>

        <div className="mt-20 grid gap-10 border-t border-line pt-14 md:mt-28 lg:grid-cols-12">
          <SectionTitle title="Mes apprentissages" size="sm" className="lg:col-span-4" />
          <ol className="lg:col-span-7 lg:col-start-6">
            {p.takeaways.map((t, i) => (
              <li key={i}>
                <Reveal delay={i * 0.06} className="flex items-baseline gap-6 border-b border-line py-6">
                  <span className="text-display-sm text-p-ink">{pad2(i + 1)}</span>
                  <span className="text-lead">{t}</span>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
