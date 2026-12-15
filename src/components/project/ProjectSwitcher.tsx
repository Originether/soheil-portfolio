"use client";

import { useCallback, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { projects } from "@/data/projects";
import { cn, pad2 } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { TLink } from "@/components/layout/PageTransition";
import { projectGradientCss } from "@/components/ui/ProjectGradient";
import { LogoFallback } from "@/components/three/LogoFallback";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Sélecteur de projet flottant, toujours accessible sur les pages projet.
 * Bas droite (desktop) / bas centre (mobile). Échap, clic extérieur ou bouton pour fermer.
 */
export function ProjectSwitcher({ currentSlug }: { currentSlug: string }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);
  useFocusTrap(panelRef, open, close);

  const index = projects.findIndex((p) => p.slug === currentSlug);
  const current = projects[index];

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            aria-hidden
            className="fixed inset-0 z-[58] bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
        )}
      </AnimatePresence>

      <div className="fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4 md:inset-x-auto md:bottom-6 md:right-6 md:justify-end md:px-0">
        <div className="relative flex flex-col items-center md:items-end">
          <AnimatePresence>
            {open && (
              <motion.div
                key="panel"
                id={panelId}
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-label="Choose a project"
                tabIndex={-1}
                className="mb-3 w-[min(92vw,24rem)] origin-bottom overflow-hidden rounded-3xl border border-line bg-bg-elev/95 p-2 text-fg shadow-2xl backdrop-blur-xl md:origin-bottom-right"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.97 }}
                transition={{ duration: 0.4, ease }}
              >
                <div className="flex items-center justify-between px-3 py-2">
                  <p className="text-eyebrow text-fg-subtle">Projects</p>
                  <button
                    type="button"
                    onClick={close}
                    className="grid size-11 place-items-center rounded-full hover:bg-fg/8"
                    aria-label="Close the project switcher"
                  >
                    <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                      <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                  </button>
                </div>
                <ul className="flex flex-col gap-1">
                  {projects.map((p, i) => {
                    const active = p.slug === currentSlug;
                    return (
                      <motion.li
                        key={p.slug}
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.04 * i, duration: 0.35, ease }}
                      >
                        <TLink
                          href={`/work/${p.slug}`}
                          aria-current={active ? "page" : undefined}
                          transitionColor={projectGradientCss(p.color)}
                          transitionLabel={p.title}
                          onClick={close}
                          className={cn(
                            "group flex min-h-14 items-center gap-4 rounded-2xl p-2 pr-4 transition-colors",
                            active ? "text-[color:var(--sw-on)]" : "hover:bg-fg/6",
                          )}
                          style={
                            {
                              "--sw-on": p.color.onColor,
                              background: active ? projectGradientCss(p.color) : undefined,
                            } as React.CSSProperties
                          }
                        >
                          <span
                            className="grid size-12 shrink-0 place-items-center rounded-xl p-1.5"
                            style={{ background: projectGradientCss(p.color) }}
                          >
                            <LogoFallback logo={p.logo} palette={p.color} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate font-medium">{p.title}</span>
                            <span className={cn("block truncate text-xs", active ? "" : "text-fg-subtle")}>
                              {p.subtitle}
                            </span>
                          </span>
                          <span className={cn("font-mono text-xs", !active && "text-fg-subtle")}>{pad2(i + 1)}</span>
                        </TLink>
                      </motion.li>
                    );
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            ref={triggerRef}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            aria-haspopup="dialog"
            onClick={() => setOpen((v) => !v)}
            className="flex min-h-12 items-center gap-3 rounded-full border border-line bg-glass py-1.5 pl-1.5 pr-5 text-sm text-fg shadow-lg backdrop-blur-xl transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="grid size-9 place-items-center rounded-full p-1" style={{ background: current ? projectGradientCss(current.color) : undefined }}>
              {current && <LogoFallback logo={current.logo} palette={current.color} />}
            </span>
            <span className="font-medium">{open ? "Close" : "Projects"}</span>
            <span className="font-mono text-xs text-fg-subtle">
              {pad2(index + 1)}/{pad2(projects.length)}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
