import type { Project } from "@/data/projects";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function ProjectContext({ project: p }: { project: Project }) {
  return (
    <section aria-labelledby="contexte" className="container-x sec-y-24 md:sec-y-36">
      <div className="grid el-gap-10 lg:grid-cols-12">
        <SectionTitle id="contexte" title="Context" className="lg:col-span-4" />
        <Reveal className="lg:col-span-7 lg:col-start-6">
          <p className="text-lead">{p.context}</p>
        </Reveal>
      </div>

      <div className="blk-mt-20 grid el-gap-10 border-t border-line sec-t-14 md:blk-mt-28 lg:grid-cols-12">
        <SectionTitle title="Objectives" size="sm" className="lg:col-span-4" />
        <ul className="grid el-gap-x-8 lg:col-span-7 lg:col-start-6 sm:grid-cols-2">
          {p.objectives.map((o, i) => (
            <li key={i}>
              <Reveal delay={i * 0.06} className="border-t border-line py-5">
                {o}
              </Reveal>
            </li>
          ))}
        </ul>
      </div>

      <div className="blk-mt-20 grid el-gap-10 border-t border-line sec-t-14 md:blk-mt-28 lg:grid-cols-12">
        <SectionTitle title="My role" size="sm" className="lg:col-span-4" />
        <Reveal className="lg:col-span-7 lg:col-start-6">
          <p className="text-fg-muted">{p.role}</p>
        </Reveal>
      </div>

      <dl className="blk-mt-20 grid el-gap-6 sm:grid-cols-3 md:blk-mt-28">
        {p.stats.map((s, i) => (
          <Reveal key={i} delay={i * 0.08} className="rounded-2xl border border-line p-6 md:p-8">
            <dt className="text-eyebrow order-2 text-fg-subtle">{s.label}</dt>
            <dd className="text-display-lg txt-mt-6 text-p-ink">{s.value}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
