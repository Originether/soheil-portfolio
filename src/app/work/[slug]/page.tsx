import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProject, projectCssVars, projects } from "@/data/projects";
import { ProjectHero } from "@/components/project/ProjectHero";
import { ProjectContext } from "@/components/project/ProjectContext";
import { ProjectWork } from "@/components/project/ProjectWork";
import { ProjectConclusion } from "@/components/project/ProjectConclusion";
import { ProjectPager } from "@/components/project/ProjectPager";
import { ProjectSwitcher } from "@/components/project/ProjectSwitcher";
import { ProjectAtmosphere } from "@/components/project/ProjectAtmosphere";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.title} — ${p.subtitle}`,
    description: p.summary,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: {
      title: `${p.title} — Soheil Sharshar`,
      description: p.summary,
      url: `/work/${p.slug}`,
      type: "article",
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  if (!project) notFound();

  return (
    <div data-project style={projectCssVars(project)}>
      {/* Formes du projet en fond, du hero jusqu'au pager (pied de page exclu) */}
      <ProjectAtmosphere pattern={project.logo}>
        <ProjectHero project={project} index={index} />
        <ProjectContext project={project} />
        <ProjectWork project={project} />
        <ProjectConclusion project={project} />
        <ProjectPager project={project} />
      </ProjectAtmosphere>
      <ProjectSwitcher currentSlug={project.slug} />
    </div>
  );
}
