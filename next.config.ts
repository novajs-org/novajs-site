import type { NextConfig } from "next";

// BASE=/NovaJS builds for a sub-folder such as GitHub Pages.
const base = (process.env.BASE ?? "").replace(/\/$/, "");
const novaLoader = { loaders: ["./loaders/nova-loader.cjs"], as: "*.js" };

const config: NextConfig = {
  output: "export",
  // Strict mode runs React components twice in development, which would double React's count in the comparison.
  reactStrictMode: false,
  basePath: base,
  images: { unoptimized: true },
  devIndicators: false,
  turbopack: {
    root: import.meta.dirname,
    rules: { "*.nova.tsx": novaLoader, "*.demo.tsx": novaLoader, "*.snippet.txt": novaLoader }
  }
};

export default config;
