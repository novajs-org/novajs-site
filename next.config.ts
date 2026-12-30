import type { NextConfig } from "next";

// BASE=/NovaJS builds for a sub-folder such as GitHub Pages.
const base = (process.env.BASE ?? "").replace(/\/$/, "");
const novaLoader = { loaders: ["./loaders/nova-loader.cjs"], as: "*.js" };

const config: NextConfig = {
  output: "export",
  basePath: base,
  images: { unoptimized: true },
  devIndicators: false,
  turbopack: {
    root: import.meta.dirname,
    rules: { "*.nova.tsx": novaLoader, "*.demo.tsx": novaLoader }
  }
};

export default config;
