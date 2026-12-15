import type { Metadata } from "next";
import { profile, timeline, tools } from "@/data/profile";
import { AboutHero } from "@/components/about/AboutHero";
import { AboutAtmosphere } from "@/components/about/AboutAtmosphere";
import { Skills } from "@/components/about/Skills";
import { Reveal } from "@/components/ui/Reveal";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { LinkButton } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "About",
  description: "Background, skills and tools of Soheil Sharshar, UX designer.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About — Soheil Sharshar", url: "/about" },
};

export default function AboutPage() {
  return (
    <AboutAtmosphere>
      <AboutHero />

      <section aria-label="Manifesto" className="container-x pt-32 md:pt-44">
        <Reveal>
          <blockquote className="text-display-md max-w-5xl">
            <span aria-hidden className="text-fg-subtle">“</span>
            {profile.about.statement}
            <span aria-hidden className="text-fg-subtle">”</span>
          </blockquote>
        </Reveal>
      </section>

      <Skills />

      <section aria-labelledby="outils" className="border-t border-line py-24 md:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionTitle id="outils" eyebrow="Toolbox" title="Tools" className="lg:col-span-4" />
          <ul className="flex flex-wrap gap-2 lg:col-span-8 md:gap-3">
            {tools.map((t, i) => (
              <li key={t}>
                <Reveal delay={i * 0.03} y={12}>
                  <span className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-sm transition-colors hover:border-fg hover:bg-fg hover:text-bg">
                    {t}
                  </span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="parcours" className="border-t border-line py-24 md:py-32">
        <div className="container-x grid gap-10 lg:grid-cols-12">
          <SectionTitle id="parcours" eyebrow="Education & experience" title="Journey" className="lg:col-span-4" />
          <ol className="relative lg:col-span-8">
            <span aria-hidden className="absolute bottom-2 left-[5px] top-2 w-px bg-line md:left-[calc(9rem+5px)]" />
            {timeline.map((t, i) => (
              <li key={i} className="relative grid gap-2 pb-12 pl-8 last:pb-0 md:grid-cols-[9rem_1fr] md:gap-8 md:pl-0">
                <span aria-hidden className="absolute left-0 top-1.5 size-[11px] rounded-full border-2 border-bg bg-fg md:left-36" />
                <Reveal y={16}>
                  <p className="font-mono text-sm text-fg-subtle">{t.period}</p>
                </Reveal>
                <Reveal y={16} delay={0.06} className="md:pl-8">
                  <h3 className="text-display-sm">{t.title}</h3>
                  <p className="mt-1 text-sm text-fg-subtle">{t.place}</p>
                  <p className="mt-3 max-w-xl text-fg-muted">{t.text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="cta" className="border-t border-line py-24 md:py-36">
        <div className="container-x flex flex-col items-start gap-10 md:flex-row md:items-end md:justify-between">
          <SectionTitle id="cta" eyebrow="What's next" title="Explore my work or start a conversation?" size="lg" className="max-w-3xl" />
          <Reveal className="flex flex-wrap gap-3" delay={0.1}>
            <LinkButton href="/work">My Work</LinkButton>
            <LinkButton href="/contact" variant="outline">
              Contact
            </LinkButton>
          </Reveal>
        </div>
      </section>
    </AboutAtmosphere>
  );
}
