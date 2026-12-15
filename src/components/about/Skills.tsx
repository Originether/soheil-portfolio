import { skills } from "@/data/profile";
import { cn, pad2 } from "@/lib/utils";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";

/** Compétences : 4 sections alternées puis une grille masonry. */
export function Skills() {
  const alternating = skills.slice(0, 4);
  const masonry = skills.slice(4);
  return (
    <section aria-labelledby="competences" className="py-24 md:py-36">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <SectionTitle id="competences" eyebrow={`${skills.length} areas of expertise`} title="Skills" size="lg" className="lg:col-span-7" />
          <Reveal className="lg:col-span-4 lg:col-start-9">
            <p className="text-fg-muted">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla vitae elit libero, a pharetra augue.
            </p>
          </Reveal>
        </div>

        <ol className="mt-16 flex flex-col gap-20 md:mt-24 md:gap-32">
          {alternating.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <li key={s.title} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                <Reveal className={cn("lg:col-span-6", flip && "lg:order-2 lg:col-start-7")}>
                  <Media media={s.media} parallax />
                </Reveal>
                <Reveal
                  className={cn("lg:col-span-5", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-8")}
                  delay={0.1}
                >
                  <span className="text-eyebrow text-fg-subtle">{pad2(i + 1)}</span>
                  <h3 className="text-display-md mt-4">{s.title}</h3>
                  <p className="mt-5 text-fg-muted">{s.text}</p>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <ol className="mt-24 gap-6 [column-fill:_balance] sm:columns-2 md:mt-36 lg:gap-8" start={5}>
          {masonry.map((s, i) => (
            <li key={s.title} className="mb-6 break-inside-avoid lg:mb-8">
              <Reveal delay={(i % 2) * 0.1} className="rounded-3xl border border-line bg-bg-elev/55 p-3 backdrop-blur-md">
                <Media media={s.media} className="rounded-2xl" />
                <div className="p-4 pt-6 md:p-6">
                  <span className="text-eyebrow text-fg-subtle">{pad2(i + 5)}</span>
                  <h3 className="text-display-sm mt-3">{s.title}</h3>
                  <p className="mt-3 text-sm text-fg-muted">{s.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
