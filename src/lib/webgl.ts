import { threeConfig } from "@/config/three";

let cached: boolean | null = null;

const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i;

/**
 * Détecte (une seule fois) si WebGL est disponible ET accéléré matériellement.
 * Un rendu logiciel est traité comme « pas de WebGL » (fallback SVG), sauf si
 * `threeConfig.allowSoftwareRenderer` est activé.
 */
export function hasWebGL(): boolean {
  if (cached !== null) return cached;
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return (cached = false);
    if (!threeConfig.allowSoftwareRenderer) {
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = String(
        info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
      );
      if (SOFTWARE_RENDERER.test(renderer)) return (cached = false);
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    cached = true;
  } catch {
    cached = false;
  }
  return cached;
}
