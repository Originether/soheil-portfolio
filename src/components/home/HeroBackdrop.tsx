"use client";

import { useEffect, useRef } from "react";
import type { Media } from "@/data/projects";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

/**
 * Fond du bloc d'introduction de l'accueil : vidéo en boucle, muette, légèrement
 * floutée, recouverte d'un voile dans la couleur du thème pour que le texte reste
 * lisible. Tant que la vidéo n'est pas fournie (`ready: false`), un fond animé
 * flou tient sa place. Le bas se fond dans la page.
 */
export function HeroBackdrop({ media, play }: { media: Media; play: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (play && !reduced) v.play().catch(() => {});
    else v.pause();
  }, [play, reduced]);

  return (
    <div aria-hidden className="hero-backdrop absolute inset-0 -z-10 overflow-hidden">
      {media.ready ? (
        <video
          ref={video}
          className="hero-backdrop-media absolute inset-0 h-full w-full object-cover"
          src={media.src}
          poster={media.poster}
          muted
          loop
          playsInline
          preload="auto"
        />
      ) : (
        <div className="hero-backdrop-media hero-backdrop-ph absolute inset-0">
          <span className="pg-blob hb-blob-1" />
          <span className="pg-blob hb-blob-2" />
          <span className="pg-blob hb-blob-3" />
        </div>
      )}
      {/* Voile de lisibilité (plus dense côté texte) + fondu vers la page en bas */}
      <div className="hero-backdrop-scrim absolute inset-0" />
      {!media.ready && (
        <span className="text-eyebrow absolute bottom-24 right-[clamp(1.25rem,0.6rem+3vw,4rem)] hidden rounded-full border border-line px-3 py-1.5 text-fg-subtle lg:block">
          {media.label ?? "Background video"} · coming soon
        </span>
      )}
    </div>
  );
}
