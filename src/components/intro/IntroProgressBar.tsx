import type { Ref } from "react";
import { introLabels } from "@/data/intro";


/** Barre de chargement (0 → 100 % sur la durée de l'intro), mise à jour par l'horloge. */
export function IntroProgressBar({
  barRef,
  fillRef,
  valueRef,
}: {
  barRef: Ref<HTMLDivElement>;
  fillRef: Ref<HTMLDivElement>;
  valueRef: Ref<HTMLSpanElement>;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-fg-subtle">{introLabels.loading}</span>
      <div
        ref={barRef}
        role="progressbar"
        aria-label={introLabels.progressLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        className="relative h-px flex-1 overflow-hidden bg-line-strong"
      >
        <div ref={fillRef} className="absolute inset-y-[-1px] left-0 w-full origin-left scale-x-0 bg-fg" />
      </div>
      <span
        ref={valueRef}
        aria-hidden
        className="w-[4ch] text-right font-mono text-sm tabular-nums text-fg"
      >
        0%
      </span>
    </div>
  );
}
