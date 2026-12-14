"use client";

import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "./ThemeProvider";
import { SmoothScroll } from "./SmoothScroll";
import { PageTransitionProvider } from "./PageTransition";
import { installPointerTracking } from "@/lib/pointer";
import { ScrollTrigger } from "@/lib/gsap";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    installPointerTracking();
    // Recalcule les ScrollTriggers une fois les polices chargées.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <SmoothScroll>
          <PageTransitionProvider>{children}</PageTransitionProvider>
        </SmoothScroll>
      </ThemeProvider>
    </MotionConfig>
  );
}
