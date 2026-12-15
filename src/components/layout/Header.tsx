"use client";

import { useCallback, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { navItems } from "@/config/site";
import { profile } from "@/data/profile";
import { cn } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { TLink } from "./PageTransition";
import { ThemeToggle } from "./ThemeToggle";
import { LogoMark } from "./LogoMark";
import { useLenis } from "./SmoothScroll";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function Header() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const lenis = useLenis();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    const goingDown = y > prev;
    if (y < 120) setHidden(false);
    else if (Math.abs(y - prev) > 4) setHidden(goingDown);
  });

  const toggleMenu = useCallback(
    (next: boolean) => {
      setOpen(next);
      if (next) lenis?.stop();
      else lenis?.start();
    },
    [lenis],
  );
  const close = useCallback(() => toggleMenu(false), [toggleMenu]);

  const menuRef = useRef<HTMLDivElement>(null);
  useFocusTrap(menuRef, open, close);

  return (
    <>
      <a
        href="#contenu"
        className="fixed left-4 top-4 z-[120] -translate-y-24 rounded-full bg-fg px-5 py-3 text-sm text-bg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <motion.header
        className="fixed inset-x-0 top-0 z-50 pt-3 md:pt-4"
        initial={false}
        animate={{ y: hidden && !open ? "-120%" : "0%" }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="container-x">
          <nav
            aria-label="Main navigation"
            className="flex h-14 items-center justify-between gap-4 rounded-full border border-line bg-glass pl-4 pr-2 backdrop-blur-xl md:h-16 md:pl-6"
          >
            <TLink
              href="/"
              aria-label={`${profile.name} — home`}
              className="flex min-h-11 items-center gap-3 text-fg"
              onClick={() => open && close()}
            >
              <LogoMark className="h-6 w-auto" />
              <span className="hidden text-sm font-medium tracking-tight sm:inline">{profile.name}</span>
            </TLink>

            <ul className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <TLink
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative flex min-h-11 items-center rounded-full px-4 text-sm transition-colors",
                        active ? "text-fg" : "text-fg-muted hover:text-fg",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="nav-pill"
                          className="absolute inset-0 rounded-full bg-fg/8 dark:bg-fg/10"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative">{item.label}</span>
                    </TLink>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2">
              <ThemeToggle className="hidden md:flex" />
              <button
                type="button"
                className="flex min-h-11 items-center gap-3 rounded-full px-4 text-sm md:hidden"
                aria-expanded={open}
                aria-controls="menu-mobile"
                onClick={() => toggleMenu(!open)}
              >
                <span>{open ? "Close" : "Menu"}</span>
                <span className="relative block h-3 w-5" aria-hidden>
                  <span
                    className={cn(
                      "absolute left-0 h-px w-full bg-current transition-transform duration-300",
                      open ? "top-1.5 rotate-45" : "top-0.5",
                    )}
                  />
                  <span
                    className={cn(
                      "absolute left-0 h-px w-full bg-current transition-transform duration-300",
                      open ? "top-1.5 -rotate-45" : "top-2.5",
                    )}
                  />
                </span>
              </button>
            </div>
          </nav>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-mobile"
            ref={menuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            tabIndex={-1}
            className="fixed inset-0 z-40 flex flex-col bg-bg pt-24 md:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="container-x flex flex-1 flex-col justify-between pb-10">
              <ul className="flex flex-col gap-1">
                {navItems.map((item, i) => (
                  <li key={item.href} className="overflow-hidden">
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: "0%" }}
                      exit={{ y: "100%", transition: { duration: 0.3, delay: 0 } }}
                      transition={{ duration: 0.6, delay: 0.1 + i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <TLink
                        href={item.href}
                        onClick={close}
                        aria-current={isActive(pathname, item.href) ? "page" : undefined}
                        className="flex min-h-11 items-baseline gap-4 py-1 text-display-lg"
                      >
                        <span className="text-eyebrow text-fg-subtle">0{i + 1}</span>
                        {item.label}
                      </TLink>
                    </motion.div>
                  </li>
                ))}
              </ul>
              <motion.div
                className="flex flex-col gap-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.4 } }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-eyebrow text-fg-subtle">Theme</span>
                  <ThemeToggle />
                </div>
                <div className="flex flex-col gap-1 text-sm text-fg-muted">
                  <a className="min-h-11 py-2" href={`mailto:${profile.email}`}>{profile.email}</a>
                  <a className="min-h-11 py-2" href={profile.phoneHref}>{profile.phone}</a>
                  <a className="min-h-11 py-2" href={profile.linkedin.url} target="_blank" rel="noreferrer">
                    LinkedIn ↗
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
