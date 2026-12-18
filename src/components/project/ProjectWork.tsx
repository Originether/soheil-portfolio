import type { Project, WorkBlock } from "@/data/projects";
import { cn } from "@/lib/utils";
import { Media } from "@/components/ui/Media";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";

const galleryCols: Record<number, string> = {
  1: "grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
};

function Block({ block, flip }: { block: WorkBlock; flip: boolean }) {
  switch (block.type) {
    case "text":
      return (
        <div className="grid el-gap-6 lg:grid-cols-12">
          {block.title && (
            <Reveal className="lg:col-span-4">
              <h3 className="text-display-sm">{block.title}</h3>
            </Reveal>
          )}
          <Reveal className="lg:col-span-7 lg:col-start-6" delay={0.08}>
            <p className="text-lead text-fg-muted">{block.text}</p>
          </Reveal>
        </div>
      );
    case "image":
    case "video":
      return (
        <figure>
          <Reveal>
            <Media media={block.media} parallax sizes="100vw" />
          </Reveal>
          {block.caption && <figcaption className="txt-mt-4 text-sm text-fg-subtle">{block.caption}</figcaption>}
        </figure>
      );
    case "text-image":
      return (
        <div className="grid items-center el-gap-8 lg:grid-cols-12 lg:el-gap-12">
          <Reveal className={cn("lg:col-span-7", flip && "lg:order-2 lg:col-start-6")}>
            <Media media={block.media} parallax />
          </Reveal>
          <Reveal className={cn("lg:col-span-4", flip ? "lg:order-1 lg:col-start-1" : "lg:col-start-9")} delay={0.1}>
            {block.title && <h3 className="text-display-sm">{block.title}</h3>}
            <p className="txt-mt-4 text-fg-muted">{block.text}</p>
          </Reveal>
        </div>
      );
    case "gallery":
      return (
        <div>
          {block.title && (
            <Reveal>
              <h3 className="text-display-sm">{block.title}</h3>
            </Reveal>
          )}
          <ul className={cn("blk-mt-8 grid el-gap-4 md:el-gap-6", galleryCols[Math.min(block.items.length, 4)] ?? "sm:grid-cols-3")}>
            {block.items.map((m, i) => (
              <li key={m.src}>
                <Reveal delay={i * 0.07}>
                  <Media media={m} sizes="(min-width: 1024px) 33vw, 50vw" />
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      );
  }
}

/** « Mes travaux » : blocs mixtes générés depuis `workBlocks`. */
export function ProjectWork({ project: p }: { project: Project }) {
  let textImageCount = 0;
  return (
    <section aria-labelledby="travaux" className="border-t border-line sec-y-24 md:sec-y-36">
      <div className="container-x">
        <SectionTitle id="travaux" title="My work" size="lg" />
        <div className="blk-mt-16 flex flex-col blk-gap-24 md:blk-mt-24 md:blk-gap-36">
          {p.workBlocks.map((b, i) => {
            const flip = b.type === "text-image" && textImageCount++ % 2 === 1;
            return <Block key={i} block={b} flip={flip} />;
          })}
          {/* Images supplémentaires déposées dans Figma (cadre « #projects.<slug>.extraImages »). */}
          {!!p.extraImages?.length && <Block block={{ type: "gallery", items: p.extraImages }} flip={false} />}
        </div>
      </div>
    </section>
  );
}
