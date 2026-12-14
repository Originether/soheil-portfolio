"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { introConfig } from "@/config/intro";
import { CARD_BACK_SMALL, cards } from "@/data/cards";
import { introBoxes, introLabels } from "@/data/intro";
import { ScrollTrigger } from "@/lib/gsap";
import { introClock, introStore, markIntroSeen, useIntroPhase } from "@/lib/intro";
import { hasWebGL } from "@/lib/webgl";
import { clamp, lerp, smoothstep } from "@/lib/utils";
import { useMediaQuery, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useLenis } from "@/components/layout/SmoothScroll";
import { useTheme } from "@/components/layout/ThemeProvider";
import { LogoMark } from "@/components/layout/LogoMark";
import { SS_FONT_URL } from "@/components/three/LogoSS";
import { IntroTextBox } from "./IntroTextBox";
import { IntroProgressBar } from "./IntroProgressBar";
import { useIntroTimeline } from "./useIntroTimeline";

const IntroScene = dynamic(() => import("./IntroScene"), { ssr: false });

const noop = () => () => {};
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const LOGO_FORM_TIME =
  introConfig.LOGO.ALIGN_DURATION +
  introConfig.LOGO.STAGGER * (introConfig.LOGO.CARDS_PER_LETTER[0] + introConfig.LOGO.CARDS_PER_LETTER[1] - 1);

/**
 * Écran d'introduction : overlay plein écran au-dessus du site, une seule horloge (15 s max),
 * puis sortie vers l'accueil. Rendu dès le HTML serveur (masqué par CSS si `data-intro` absent),
 * démonté entièrement une fois terminé (canvas, textures et écouteurs libérés).
 */
export function IntroLoader() {
  const phase = useIntroPhase();
  const running = phase === "active" || phase === "exiting";
  const reduced = usePrefersReducedMotion();
  const lite = !useMediaQuery("(min-width: 768px)", true);
  const webgl = useSyncExternalStore(noop, hasWebGL, () => null);
  const { theme } = useTheme();
  const lenis = useLenis();
  const router = useRouter();
  const pathname = usePathname();

  const root = useRef<HTMLDivElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const ui = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const value = useRef<HTMLSpanElement>(null);
  const last = useRef({ pct: -1, blur: -1, revealed: 0 });
  const [revealed, setRevealed] = useState(0);

  // ---- Mise à jour du DOM à chaque tick de l'horloge (aucun re-render React) ----
  const onTick = useCallback(
    (t: number) => {
      const tm = introClock.timings;
      const el = root.current;
      if (!tm || !el) return;
      const L = last.current;

      // Barre de chargement
      const p = clamp(t / tm.total);
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
      const pct = Math.round(p * 100);
      if (pct !== L.pct) {
        L.pct = pct;
        if (value.current) value.current.textContent = `${pct}%`;
        bar.current?.setAttribute("aria-valuenow", String(pct));
      }

      // Boîtes de texte : fondu + translation, puis lignes une à une
      el.querySelectorAll<HTMLElement>("[data-intro-box]").forEach((box) => {
        const at = tm.boxesAt[Number(box.dataset.introBox)] ?? 0;
        const k = (t - at) / introConfig.BOX_REVEAL;
        const e = easeOut(k);
        box.style.opacity = String(e);
        box.style.transform = tm.reduced ? "" : `translateY(${(1 - e) * 18}px)`;
        box.querySelectorAll<HTMLElement>("[data-intro-line]").forEach((line, j) => {
          const lk = (t - at - 0.12 - j * introConfig.LINE_STAGGER) / 0.75;
          line.style.transform = tm.reduced
            ? t >= at
              ? "none"
              : ""
            : `translateY(${(1 - easeOut(lk)) * 105}%)`;
        });
      });
      const count = tm.boxesAt.filter((a) => t >= a).length;
      if (count > L.revealed) {
        L.revealed = count;
        setRevealed(count);
      }

      // Flou de la scène : fort pendant les orbites, s'estompe quand le logo se forme
      if (stage.current) {
        const blur = tm.reduced
          ? 0
          : t < tm.alignAt
            ? introConfig.BLUR_ORBIT
            : lerp(introConfig.BLUR_ORBIT, introConfig.BLUR_ON_LOGO, smoothstep((t - tm.alignAt) / LOGO_FORM_TIME));
        const rounded = Math.round(blur * 10) / 10;
        if (rounded !== L.blur) {
          L.blur = rounded;
          stage.current.style.filter = rounded > 0 ? `blur(${rounded}px)` : "";
        }
      }

      // Sortie : le fond s'efface, l'interface disparaît, la scène plonge puis s'éteint
      const x = clamp((t - tm.exitAt) / tm.exitDuration);
      if (bg.current) bg.current.style.opacity = String(1 - smoothstep(x));
      if (ui.current) ui.current.style.opacity = String(1 - clamp(x * 2.2));
      if (stage.current) {
        const enter = tm.reduced ? clamp(t / 0.8) : 1;
        const out = tm.reduced ? x : smoothstep((x - 0.45) / 0.55);
        stage.current.style.opacity = String(enter * (1 - out));
      }
    },
    [],
  );

  const onExit = useCallback(() => {
    introStore.set("exiting"); // le hero de l'accueil commence son entrée sous l'overlay qui s'efface
    if (root.current) root.current.style.pointerEvents = "none";
    if (introConfig.REDIRECT_TO_HOME && pathname !== "/") router.replace("/");
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true });
  }, [pathname, router, lenis]);

  const onDone = useCallback(() => {
    markIntroSeen();
    document.documentElement.removeAttribute("data-intro");
    introStore.set("done");
  }, []);

  const { skip } = useIntroTimeline({ enabled: running, reduced, onTick, onExit, onDone });

  // ---- Site bloqué pendant l'intro : scroll, focus (inert), touche Échap --------
  useEffect(() => {
    if (!running) return;
    const overlay = root.current;
    const others = Array.from(document.body.children).filter(
      (n): n is HTMLElement => n instanceof HTMLElement && n !== overlay && n.tagName !== "SCRIPT",
    );
    others.forEach((n) => (n.inert = true));
    overlay?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      others.forEach((n) => (n.inert = false));
      window.removeEventListener("keydown", onKey);
    };
  }, [running, skip]);

  useEffect(() => {
    if (!lenis || !running) return;
    lenis.stop();
    return () => {
      lenis.start();
      ScrollTrigger.refresh();
    };
  }, [lenis, running]);

  // Une fois l'intro terminée : focus rendu au contenu.
  useEffect(() => {
    if (phase !== "done" || !last.current.revealed) return;
    document.getElementById("contenu")?.focus({ preventScroll: true });
  }, [phase]);

  // ---- Préchargement de l'accueil en tâche de fond pendant l'intro --------------
  useEffect(() => {
    if (!running) return;
    router.prefetch("/");
    fetch(SS_FONT_URL).catch(() => {});
    if (webgl && !reduced) import("@/components/three/HomeScene").catch(() => {});
  }, [running, router, webgl, reduced]);

  if (phase === "done") return null;

  const showScene = running && webgl === true;
  const showFallback = running && webgl === false;
  const exiting = phase === "exiting";

  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Introduction"
      className="intro-overlay fixed inset-0 z-[9000] outline-none"
    >
      <div ref={bg} className="intro-bg absolute inset-0" />

      {/* Scène 3D (floutée en CSS pendant les orbites) */}
      <div ref={stage} className="absolute inset-0" aria-hidden>
        {showScene && <IntroScene reduced={reduced} theme={theme} lite={lite} />}
      </div>

      {/* Interface : en-tête, boîtes de texte, zone du logo, barre */}
      <div ref={ui} className="relative flex h-full flex-col px-5 pb-5 pt-4 md:px-10 md:pb-8 md:pt-7">
        <div className="flex items-center justify-between gap-4">
          <p className="flex items-center gap-3 text-sm font-medium">
            <LogoMark className="h-5 w-auto" />
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.18em] text-fg-muted sm:inline">
              {introLabels.overline}
            </span>
          </p>
          <button
            type="button"
            onClick={skip}
            disabled={exiting}
            className="group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line px-4 text-sm text-fg-muted transition-colors hover:border-line-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg disabled:opacity-0"
          >
            {introLabels.skip}
            <kbd className="hidden rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-fg-subtle sm:inline">Échap</kbd>
          </button>
        </div>

        <div className="mt-4 flex min-h-0 flex-1 flex-col gap-2.5 lg:mt-6 lg:grid lg:grid-cols-[minmax(14rem,19rem)_1fr_minmax(14rem,19rem)] lg:grid-rows-2 lg:gap-x-6 lg:gap-y-6">
          {/* Zone où gravitent les cartes et se forme le logo SS (le centre n'est jamais masqué) */}
          <div
            data-intro-zone
            aria-hidden
            className="relative min-h-0 flex-1 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            {showFallback && <CardBackGrid />}
          </div>
          <IntroTextBox box={introBoxes[0]} index={0} count={introBoxes.length} className="lg:col-start-1 lg:row-start-1 lg:self-start" />
          <IntroTextBox box={introBoxes[1]} index={1} count={introBoxes.length} className="lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:self-center" />
          <IntroTextBox box={introBoxes[2]} index={2} count={introBoxes.length} className="lg:col-start-1 lg:row-start-2 lg:self-end" />
        </div>

        <div className="mt-4 md:mt-6">
          <IntroProgressBar barRef={bar} fillRef={fill} valueRef={value} />
        </div>
      </div>

      {/* Annonce des textes aux lecteurs d'écran, au fil de leur apparition */}
      <div className="sr-only" aria-live="polite">
        {introBoxes.slice(0, revealed).map((b) => (
          <p key={b.id}>
            {b.title}. {b.lines.join(" ")}
          </p>
        ))}
      </div>
    </div>
  );
}

/** Fallback sans WebGL : grille de dos de cartes en CSS. */
function CardBackGrid() {
  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="flex max-h-full w-full max-w-[30rem] flex-wrap justify-center gap-2 p-2 sm:gap-3">
        {cards.map((c, i) => (
          <div
            key={c.id}
            className="intro-card-back w-[calc(14.28%-0.5rem)] sm:w-[calc(14.28%-0.75rem)]"
            style={{ backgroundImage: `url(${CARD_BACK_SMALL})`, ["--i" as string]: i }}
          />
        ))}
      </div>
    </div>
  );
}
