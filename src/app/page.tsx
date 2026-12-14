import type { Metadata } from "next";
import { HomeExperience } from "@/components/home/HomeExperience";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} — ${siteConfig.role}` },
  description: siteConfig.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <HomeExperience />;
}
