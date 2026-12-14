/** Réglages des logos 3D. */
export const threeConfig = {
  /**
   * Si `false`, les navigateurs qui rendent WebGL en logiciel (SwiftShader,
   * llvmpipe… : machines sans GPU, VM, navigateurs headless) affichent les
   * logos SVG statiques au lieu de la 3D, bien trop lente sur CPU.
   */
  allowSoftwareRenderer: false,
} as const;
