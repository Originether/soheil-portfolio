"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { Media as MediaData } from "@/data/projects";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import { MediaPlaceholder } from "./MediaPlaceholder";

type Props = {
  media: MediaData;
  className?: string;
  /** Remplit le parent (positionné) au lieu d'imposer un ratio. */
  fill?: boolean;
  /** Parallaxe légère au scroll. */
  parallax?: boolean;
  priority?: boolean;
  sizes?: string;
};

/** Vidéo muette en boucle, chargée et lue uniquement lorsqu'elle est visible. */
function LazyVideo({ media, className }: { media: MediaData; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!el.src) el.src = media.src;
          if (!reduced) el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [media.src, reduced]);
  return (
    <video
      ref={ref}
      className={cn("h-full w-full object-cover", className)}
      muted
      loop
      playsInline
      preload="none"
      poster={media.poster}
      aria-label={media.alt}
      controls={reduced}
    />
  );
}

/**
 * Affiche un média réel si `media.ready === true`, sinon son placeholder.
 * Avec `parallax`, le contenu glisse légèrement au scroll.
 */
export function Media({ media, className, fill, parallax, priority, sizes = "(min-width: 1024px) 50vw, 100vw" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);
  const useParallax = parallax && !reduced;

  const inner = media.ready ? (
    media.type === "video" ? (
      <LazyVideo media={media} />
    ) : (
      <Image src={media.src} alt={media.alt} fill sizes={sizes} priority={priority} className="object-cover" />
    )
  ) : (
    <MediaPlaceholder type={media.type} ratio="fill" label={media.label} alt={media.alt} />
  );

  return (
    <div
      ref={ref}
      className={cn("overflow-hidden", fill ? "absolute inset-0" : "relative w-full rounded-2xl", className)}
      style={fill ? undefined : { aspectRatio: media.ratio }}
    >
      {useParallax ? (
        <motion.div className="absolute inset-x-0 -inset-y-[7%]" style={{ y }}>
          {inner}
        </motion.div>
      ) : (
        <div className="absolute inset-0">{inner}</div>
      )}
    </div>
  );
}
