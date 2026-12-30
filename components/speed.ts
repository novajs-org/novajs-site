import { REPO } from "./links";

/**
 * NovaJS timed against two other frameworks on Octane's benchmark suite.
 * Copied from section 19 of documentation/performance-experiments.md in the NovaJS repo:
 * one run on 11 November 2026. A ratio is NovaJS's time divided by the other framework's.
 */
export const JOURNAL = `${REPO}/blob/main/documentation/performance-experiments.md`;
export const SIZE_CHECKS = `${REPO}/tree/main/scripts/size`;
export const measured = "11 November 2026";

export const boards = [
  {
    against: "Octane",
    version: "0.16.7",
    ratio: 0.891,
    suites: 23,
    slower: [
      ["streaming-ssr", 1.63],
      ["dbmon", 1.28],
      ["svg-dashboard", 1.17],
      ["effectful-list", 1.13],
      ["js-framework", 1.1],
      ["uibench", 1.07]
    ]
  },
  {
    against: "Vue Vapor",
    version: "3.6.0-rc.10",
    ratio: 0.966,
    suites: 22,
    slower: [
      ["js-framework", 1.33],
      ["ssr-throughput", 1.22],
      ["scaling-curves", 1.21],
      ["effectful-list", 1.18],
      ["chat-stream", 1.15],
      ["hydration-interactivity", 1.12]
    ]
  }
] as const;

/** The brotli size limits CI enforces, from scripts/size/floor-caps.json in the NovaJS repo. */
export const caps = [
  { size: "7.58", what: "Signals, memos and effects on their own" },
  { size: "9.85", what: "An app that renders one signal" },
  { size: "19.53", what: "An app that picks up a server-rendered page, with Show, For, Loading, Errored and lazy" },
  { size: "23.81", what: "Rendering a page to a string on the server" }
];
