import { navItems } from "@/config/site";
import { profile } from "@/data/profile";
import { TLink } from "./PageTransition";
import { LogoMark } from "./LogoMark";

export function Footer() {
  return (
    <footer className="relative border-t border-line bg-bg">
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <LogoMark className="h-8 w-auto" />
          <p className="mt-6 max-w-sm text-fg-muted">{profile.footerNote}</p>
        </div>
        <nav aria-label="Pied de page" className="md:col-span-3">
          <p className="text-eyebrow text-fg-subtle">Navigation</p>
          <ul className="mt-4 flex flex-col">
            {navItems.map((n) => (
              <li key={n.href}>
                <TLink href={n.href} className="inline-flex min-h-11 items-center hover:underline">
                  {n.label}
                </TLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <p className="text-eyebrow text-fg-subtle">Contact</p>
          <ul className="mt-4 flex flex-col">
            <li>
              <a className="inline-flex min-h-11 items-center break-all hover:underline" href={`mailto:${profile.email}`}>
                {profile.email}
              </a>
            </li>
            <li>
              <a className="inline-flex min-h-11 items-center hover:underline" href={profile.linkedin.url} target="_blank" rel="noreferrer">
                LinkedIn ↗
              </a>
            </li>
            <li className="inline-flex min-h-11 items-center text-fg-muted">{profile.location}</li>
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-col justify-between gap-2 border-t border-line py-6 text-xs text-fg-subtle sm:flex-row">
        <p>© {profile.copyrightYear} {profile.name}. Tous droits réservés.</p>
        <p>Conçu &amp; développé avec soin — Lorem ipsum dolor sit amet.</p>
      </div>
    </footer>
  );
}
