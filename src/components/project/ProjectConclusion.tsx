import type { Project } from "@/data/projects";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";

export function ProjectConclusion({ project: p }: { project: Project }) {
  const [first, ...rest] = p.renders;
  return (
    <section aria-labelledby="conclusion" className="border-t border-line sec-y-24 md:sec-y-36">
      <div className="container-x">
        <SectionTitle title="Final renders" size="lg" />
        <div className="blk-mt-14 grid el-gap-4 md:blk-mt-20 md:grid-cols-2 md:el-gap-6">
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

        <div className="blk-mt-24 grid el-gap-10 md:blk-mt-36 lg:grid-cols-12">
          <SectionTitle id="conclusion" title="Conclusion" className="lg:col-span-4" />
          <Reveal className="lg:col-span-7 lg:col-start-6">
            <p className="text-lead">{p.conclusion}</p>
          </Reveal>
        </div>

        <div className="blk-mt-20 grid el-gap-10 border-t border-line sec-t-14 md:blk-mt-28 lg:grid-cols-12">
          <SectionTitle title="What I learned" size="sm" className="lg:col-span-4" />
          <ul className="lg:col-span-7 lg:col-start-6">
            {p.takeaways.map((t, i) => (
              <li key={i}>
                <Reveal delay={i * 0.06} className="text-lead border-b border-line py-6">
                  {t}
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
