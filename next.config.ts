import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Site 100 % statique : pas besoin de Cache Components. On le désactive pour
  // que les pages quittées soient réellement démontées (pins GSAP, canvas 3D).
  cacheComponents: false,
  reactStrictMode: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
