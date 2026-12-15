import { profile } from "@/data/profile";
import { LinkButton } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Reveal } from "@/components/ui/Reveal";

/** Coordonnées réutilisables (accueil, contact). */
export function ContactList({ className }: { className?: string }) {
  const items = [
    { label: "LinkedIn", value: profile.linkedin.label, href: profile.linkedin.url, external: true },
    { label: "Email", value: profile.email, href: `mailto:${profile.email}` },
    { label: "Phone", value: profile.phone, href: profile.phoneHref },
    {
      label: "Address",
      value: profile.address.join(", "),
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.address.join(", "))}`,
      external: true,
    },
    {
      label: "CV",
      value: profile.cv.ready ? profile.cv.label : `${profile.cv.label} — coming soon`,
      href: profile.cv.ready ? profile.cv.url : undefined,
      external: true,
    },
  ];
  return (
    <dl className={className}>
      {items.map((it) => (
        <div key={it.label} className="grid grid-cols-[7.5rem_1fr] items-baseline gap-4 border-t border-line py-4 sm:grid-cols-[10rem_1fr]">
          <dt className="text-eyebrow text-fg-subtle">{it.label}</dt>
          <dd className="min-w-0 break-words">
            {it.href ? (
              <a
                href={it.href}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                {...(it.external ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {it.value}
                {it.external && <span aria-hidden className="ml-1">↗</span>}
              </a>
            ) : (
              <span className="inline-flex min-h-11 items-center text-fg-muted">{it.value}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Bloc contact final de l'accueil. */
export function ContactBlock() {
  return (
    <section aria-labelledby="contact-block-title" className="relative bg-bg py-24 md:py-36">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionTitle id="contact-block-title" eyebrow="Contact" title="Let's work together" size="lg" />
          <Reveal delay={0.1}>
            <p className="text-lead mt-8 max-w-xl text-fg-muted">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec ullamcorper nulla non metus auctor fringilla.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <LinkButton href="/contact">Write a message</LinkButton>
              <LinkButton href="/about" variant="outline">
                Learn more
              </LinkButton>
            </div>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-6" delay={0.15}>
          <ContactList className="border-b border-line" />
        </Reveal>
      </div>
    </section>
  );
}
