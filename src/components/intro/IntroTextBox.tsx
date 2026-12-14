import type { IntroBox } from "@/data/intro";
import { cn } from "@/lib/utils";

/** État initial (avant le 1er tick) : ligne masquée sous son masque. */
const HIDDEN = { transform: "translateY(105%)" } as const;

/**
 * Boîte de texte de l'intro. Son apparition (fondu, translation, lignes une à une)
 * est pilotée par l'horloge dans IntroLoader via `data-intro-box` / `data-intro-line` :
 * aucun timer propre. Décorative pour les lecteurs d'écran (le texte est annoncé
 * par la région `aria-live` d'IntroLoader au moment où la boîte apparaît).
 */
export function IntroTextBox({ box, index, count, className }: { box: IntroBox; index: number; count: number; className?: string }) {
  return (
    <section
      data-intro-box={index}
      aria-hidden
      className={cn("intro-box rounded-2xl border border-line p-4 opacity-0 shadow-[0_10px_40px_rgb(0_0_0/0.08)] md:p-5", className)}
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-subtle">
        {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
      </p>
      <h2 className="mt-1.5 overflow-hidden font-display text-[1.15rem] font-semibold leading-tight tracking-tight md:mt-2 md:text-2xl">
        <span data-intro-line className="block" style={HIDDEN}>
          {box.title}
        </span>
      </h2>
      <div className="mt-1.5 space-y-1 text-[13px] leading-snug text-fg-muted md:mt-3 md:space-y-1.5 md:text-[15px]">
        {box.lines.map((line, j) => (
          <p key={j} className={cn("overflow-hidden", j > 0 && "max-md:hidden")}>
            <span data-intro-line className="block" style={HIDDEN}>
              {line}
            </span>
          </p>
        ))}
      </div>
    </section>
  );
}
