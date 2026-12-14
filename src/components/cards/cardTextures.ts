"use client";

import { useEffect, useState } from "react";
import { useThree } from "@react-three/fiber";
import { LinearMipmapLinearFilter, SRGBColorSpace, TextureLoader, type Texture } from "three";

type Entry = { texture: Texture; refs: number; ready: Promise<Texture> };

const cache = new Map<string, Entry>();
const loader = new TextureLoader();

/** Anisotropie raisonnable : nette en biais sans coût excessif. */
const MAX_ANISOTROPY = 4;

/**
 * Récupère (ou charge) une texture de carte, avec compteur de références :
 * le dos « Background » est partagé par toutes les cartes et n'est chargé qu'une fois.
 */
export function acquireCardTexture(url: string, anisotropy = MAX_ANISOTROPY): Entry {
  let e = cache.get(url);
  if (!e) {
    let resolve!: (t: Texture) => void;
    let reject!: (err: unknown) => void;
    const ready = new Promise<Texture>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    const texture = loader.load(url, (t) => resolve(t), undefined, reject);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = Math.min(anisotropy, MAX_ANISOTROPY);
    texture.minFilter = LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    ready.catch(() => {}); // une face manquante laisse simplement le dos affiché
    e = { texture, refs: 0, ready };
    cache.set(url, e);
  }
  e.refs++;
  return e;
}

/** Libère une référence ; la texture est détruite (GPU + mémoire) à la dernière. */
export function releaseCardTexture(url: string) {
  const e = cache.get(url);
  if (!e) return;
  e.refs--;
  if (e.refs <= 0) {
    e.texture.dispose();
    cache.delete(url);
  }
}

/** Précharge des images (cache HTTP du navigateur) sans créer de texture. */
export function preloadCardImages(urls: string[]) {
  if (typeof window === "undefined") return;
  for (const url of urls) {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
  }
}

/**
 * Texture d'une carte pour un composant R3F : `null` tant qu'elle n'est pas
 * chargée, libérée automatiquement au démontage.
 */
export function useCardTexture(url: string | null | undefined): Texture | null {
  const gl = useThree((s) => s.gl);
  const [state, setState] = useState<{ url: string; texture: Texture } | null>(null);

  useEffect(() => {
    if (!url) return;
    let alive = true;
    const e = acquireCardTexture(url, gl.capabilities.getMaxAnisotropy());
    e.ready.then(
      (texture) => alive && setState({ url, texture }),
      () => {},
    );
    return () => {
      alive = false;
      releaseCardTexture(url);
    };
  }, [url, gl]);

  return state && state.url === url ? state.texture : null;
}
