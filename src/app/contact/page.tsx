import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactList } from "@/components/home/ContactBlock";
import { Reveal, RevealLine } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Soheil Sharshar, UX designer: opportunities, freelance, collaborations.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact — Soheil Sharshar", url: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="pb-24 pt-32 md:pb-36 md:pt-44">
      <div className="container-x grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p className="text-eyebrow text-fg-subtle">Contact</p>
          <h1 className="text-display-xl mt-5">
            <RevealLine>Let&rsquo;s talk</RevealLine>
            <RevealLine delay={0.08} className="text-fg-muted">
              about your project
            </RevealLine>
          </h1>
          <Reveal delay={0.2}>
            <p className="text-lead mt-8 max-w-md text-fg-muted">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean lacinia bibendum nulla sed consectetur.
            </p>
            <ContactList className="mt-12 border-b border-line" />
          </Reveal>
        </div>
        <Reveal className="lg:col-span-6 lg:col-start-7 lg:pt-10" delay={0.15}>
          <h2 className="sr-only">Contact form</h2>
          <ContactForm />
        </Reveal>
      </div>
    </div>
  );
}
