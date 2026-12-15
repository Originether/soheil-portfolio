/**
 * Petit registre partagé : pour chaque élément inscrit, écrit à chaque scroll la
 * variable CSS `--pg-c` (de -1 quand l'élément entre par le bas de l'écran à
 * +1 quand il sort par le haut, 0 quand il est centré). Un seul écouteur et
 * un seul requestAnimationFrame pour toute la page ; aucun re-render React.
 */
const els = new Set<HTMLElement>();
let raf = 0;

function update() {
  raf = 0;
  const vh = window.innerHeight;
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.height === 0 || r.bottom < -200 || r.top > vh + 200) continue;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    el.style.setProperty("--pg-c", (p * 2 - 1).toFixed(4));
  }
}

function schedule() {
  if (!raf) raf = requestAnimationFrame(update);
}

export function trackScrollProgress(el: HTMLElement) {
  els.add(el);
  if (els.size === 1) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  schedule();
  return () => {
    els.delete(el);
    if (els.size === 0) {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
}
