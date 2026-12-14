"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
} from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { useLenis } from "./SmoothScroll";

type Rect = { top: number; left: number; width: number; height: number };
type NavigateOptions = { color?: string; label?: string; fromRect?: Rect };
type Phase = "idle" | "cover" | "covered" | "reveal";

type TransitionState = {
  phase: Phase;
  href: string;
  color: string;
  label?: string;
  fromRect?: Rect;
};

const TransitionContext = createContext<{
  navigate: (href: string, options?: NavigateOptions) => void;
} | null>(null);

export function usePageTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("usePageTransition doit être utilisé dans <PageTransitionProvider>");
  return ctx;
}

const DEFAULT_COLOR = "var(--fg)";
const EASE = [0.76, 0, 0.24, 1] as const;

function rectToInset(r: Rect) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  return `inset(${r.top}px ${vw - r.left - r.width}px ${vh - r.top - r.height}px ${r.left}px round 20px)`;
}

/**
 * Transitions de page : un rideau de couleur couvre l'écran (depuis le bas,
 * ou en s'étendant depuis une carte), la route change, puis le rideau se retire
 * vers le haut et le contenu apparaît (voir app/template.tsx).
 */
export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const reduced = usePrefersReducedMotion();
  const [state, setState] = useState<TransitionState>({ phase: "idle", href: "", color: DEFAULT_COLOR });
  const pathRef = useRef(pathname);

  const navigate = useCallback(
    (href: string, options: NavigateOptions = {}) => {
      if (state.phase !== "idle") return;
      const target = href.split("#")[0] || "/";
      if (target === pathname) {
        lenis?.scrollTo(0);
        if (!lenis) window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
        return;
      }
      lenis?.stop();
      setState({
        phase: "cover",
        href,
        color: options.color ?? DEFAULT_COLOR,
        label: options.label,
        fromRect: reduced ? undefined : options.fromRect,
      });
    },
    [state.phase, pathname, lenis, reduced],
  );

  // La nouvelle route est rendue : on remet le scroll en haut puis on lève le rideau.
  useEffect(() => {
    if (pathRef.current === pathname) return;
    pathRef.current = pathname;
    if (state.phase !== "covered") return;
    window.scrollTo(0, 0);
    lenis?.scrollTo(0, { immediate: true, force: true });
    lenis?.start();
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      setState((s) => ({ ...s, phase: "reveal" }));
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, state.phase, lenis]);

  // Sécurité : si la navigation échoue, on ne reste pas bloqué derrière le rideau.
  useEffect(() => {
    if (state.phase !== "covered") return;
    const id = setTimeout(() => {
      lenis?.start();
      setState((s) => ({ ...s, phase: "reveal" }));
    }, 4000);
    return () => clearTimeout(id);
  }, [state.phase, lenis]);

  const onCurtainDone = useCallback(() => {
    if (state.phase === "cover") {
      setState((s) => ({ ...s, phase: "covered" }));
      router.push(state.href);
    } else if (state.phase === "reveal") {
      setState({ phase: "idle", href: "", color: DEFAULT_COLOR });
    }
  }, [state.phase, state.href, router]);

  const ctx = useMemo(() => ({ navigate }), [navigate]);

  const full = "inset(0px 0px 0px 0px round 0px)";
  const initialClip = state.fromRect ? rectToInset(state.fromRect) : "inset(100% 0px 0px 0px round 0px)";

  return (
    <TransitionContext.Provider value={ctx}>
      {children}
      <AnimatePresence>
        {state.phase !== "idle" && (
          <motion.div
            key="curtain"
            aria-hidden
            className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center"
            style={{ background: state.color }}
            initial={reduced ? { opacity: 0 } : { clipPath: initialClip }}
            animate={
              reduced
                ? { opacity: state.phase === "reveal" ? 0 : 1 }
                : { clipPath: state.phase === "reveal" ? "inset(0px 0px 100% 0px round 0px)" : full }
            }
            transition={{ duration: reduced ? 0.2 : state.phase === "reveal" ? 0.75 : 0.7, ease: EASE }}
            onAnimationComplete={onCurtainDone}
          >
            {state.label && (
              <motion.span
                className="text-display-sm text-stage-ink"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: state.phase === "reveal" ? 0 : 1, y: 0 }}
                transition={{ duration: 0.35, delay: state.phase === "reveal" ? 0 : 0.25 }}
              >
                {state.label}
              </motion.span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
}

type TLinkProps = ComponentProps<typeof Link> & {
  transitionColor?: string;
  transitionLabel?: string;
  /** Si vrai, le rideau s'étend depuis la boîte de l'élément cliqué. */
  expandFromSelf?: boolean;
};

/** Lien interne qui déclenche la transition de page (clics modifiés = comportement natif). */
export const TLink = forwardRef<HTMLAnchorElement, TLinkProps>(function TLink(
  { href, onClick, transitionColor, transitionLabel, expandFromSelf, ...rest },
  ref,
) {
  const { navigate } = usePageTransition();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const url = typeof href === "string" ? href : (href.pathname ?? "/");
    if (url.startsWith("http") || url.startsWith("mailto:") || url.startsWith("tel:")) return;
    e.preventDefault();
    const r = expandFromSelf ? e.currentTarget.getBoundingClientRect() : undefined;
    navigate(url, {
      color: transitionColor,
      label: transitionLabel,
      fromRect: r ? { top: r.top, left: r.left, width: r.width, height: r.height } : undefined,
    });
  };
  return <Link ref={ref} href={href} onClick={handle} {...rest} />;
});
