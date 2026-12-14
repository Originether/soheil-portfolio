import type { Project } from "@/data/projects";
import { pad2 } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function ProjectContext({ project: p }: { project: Project }) {
  return (
    <section aria-labelledby="contexte" className="container-x py-24 md:py-36">
      <div className="grid gap-10 lg:grid-cols-12">
        <SectionTitle id="contexte" eyebrow="01 — Introduction" title="Contexte" className="lg:col-span-4" />
        <Reveal className="lg:col-span-7 lg:col-start-6">
          <p className="text-lead">{p.context}</p>
        </Reveal>
      </div>

      <div className="mt-20 grid gap-10 border-t border-line pt-14 md:mt-28 lg:grid-cols-12">
        <SectionTitle eyebrow="Ce que nous visions" title="Objectifs" size="sm" className="lg:col-span-4" />
        <ol className="grid gap-x-8 lg:col-span-7 lg:col-start-6 sm:grid-cols-2">
          {p.objectives.map((o, i) => (
            <li key={i}>
              <Reveal delay={i * 0.06} className="flex gap-4 border-t border-line py-5">
                <span className="font-mono text-sm text-p-ink">{pad2(i + 1)}</span>
                <span>{o}</span>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-20 grid gap-10 border-t border-line pt-14 md:mt-28 lg:grid-cols-12">
        <SectionTitle eyebrow="Responsabilités" title="Mon rôle" size="sm" className="lg:col-span-4" />
        <Reveal className="lg:col-span-7 lg:col-start-6">
          <p className="text-fg-muted">{p.role}</p>
        </Reveal>
      </div>

      <dl className="mt-20 grid gap-6 sm:grid-cols-3 md:mt-28">
        {p.stats.map((s, i) => (
          <Reveal key={i} delay={i * 0.08} className="rounded-2xl border border-line p-6 md:p-8">
            <dt className="text-eyebrow order-2 text-fg-subtle">{s.label}</dt>
            <dd className="text-display-lg mt-6 text-p-ink">{s.value}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
