// Takes the still pictures of the observatory that frame the panels.
// Run with: node scripts/stills.mjs [name ...]
import { mkdir } from "node:fs/promises";
import { build } from "esbuild";
import { chromium } from "playwright-core";
import sharp from "sharp";

const stills = {
  "opening-wide": { view: "opening", time: 0, size: [1600, 900], sky: false },
  "opening-tall": { view: "opening", time: 0, size: [520, 1000], sky: false },
  dome: { view: "dome", time: 0.42, size: [1000, 1000], sky: true },
  lake: { view: "lake", time: 0.3, size: [1600, 900], sky: true },
  wide: { view: "wide", time: 0.55, size: [1600, 800], sky: true },
  sky: { view: "sky", time: 0.45, size: [1600, 900], sky: true },
  sunrise: { view: "wide", time: 1, size: [1920, 900], sky: true },
  morning: { view: "hill", time: 0.93, size: [1400, 1000], sky: true }
};

const only = process.argv.slice(2);
const { outputFiles } = await build({
  stdin: {
    contents: `import { createObservatory } from "./scene/observatory"; import { views } from "./scene/views";
      window.take = ({ view, time, sky }) => new Promise(done => {
        createObservatory(document.querySelector("canvas"), { view: views[view], time, sky, onFrame: n => n === 12 && done() });
      });`,
    resolveDir: process.cwd()
  },
  bundle: true, write: false, format: "iife"
});
await mkdir("scene/stills", { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
await Promise.all(
  Object.entries(stills).filter(([name]) => !only.length || only.includes(name)).map(async ([name, still]) => {
    const [width, height] = still.size;
    const page = await browser.newPage({ viewport: { width, height } });
    page.on("pageerror", error => console.error(name, error.message));
    page.on("console", m => m.type() === "error" && console.error(name, m.text()));
    await page.setContent(`<style>*{margin:0}body{background:transparent}canvas{display:block;width:100vw;height:100vh}</style><canvas></canvas>`);
    await page.addScriptTag({ content: outputFiles[0].text });
    await page.evaluate(s => window.take(s), still);
    const shot = await page.screenshot({ omitBackground: true });
    const { size } = await sharp(shot).webp({ quality: 82, alphaQuality: 90 }).toFile(`scene/stills/${name}.webp`);
    console.log(name, `${Math.round(size / 1024)} kB`);
  })
);
await browser.close();
