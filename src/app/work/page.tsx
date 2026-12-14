import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { WorkGrid } from "@/components/work/WorkGrid";
import { RevealLine, Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "My Work",
  description: "Sélection de projets de Soheil Sharshar : UX research, design d'application, design produit, design fiction.",
  alternates: { canonical: "/work" },
  openGraph: { title: "My Work — Soheil Sharshar", url: "/work" },
};

export default function WorkPage() {
  return (
    <div className="pb-24 pt-32 md:pb-36 md:pt-44">
      <header className="container-x grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="text-eyebrow text-fg-subtle">Sélection — {projects.length} projets</p>
          <h1 className="text-display-xl mt-5">
            <RevealLine>My Work</RevealLine>
          </h1>
        </div>
        <Reveal className="lg:col-span-4" delay={0.2}>
          <p className="text-lead text-fg-muted">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras mattis consectetur purus sit amet fermentum.
          </p>
        </Reveal>
      </header>
      <div className="container-x mt-14 md:mt-20">
        <WorkGrid />
      </div>
    </div>
  );
}
