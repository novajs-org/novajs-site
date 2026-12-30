// Turns the logo into 2,000 points for the opening screen: node scripts/mark.mjs
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const COUNT = 2000;
const { data, info } = await sharp("components/logo-source.png").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const inside = (x, y) => {
  const i = (Math.round(y) * info.width + Math.round(x)) * 4;
  return Math.max(data[i], data[i + 1], data[i + 2]) > 74 && data[i + 3] > 200;
};
const sample = gap => {
  const points = [];
  for (let row = 0, y = 20; y < info.height - 20; row++, y += gap * 0.866)
    for (let x = 20 + (row % 2) * (gap / 2); x < info.width - 20; x += gap) if (inside(x, y)) points.push([x, y]);
  return points;
};
let [low, high] = [2, 20];
for (let i = 0; i < 40; i++) {
  const gap = (low + high) / 2;
  if (sample(gap).length >= COUNT) low = gap;
  else high = gap;
}
const points = sample(low).slice(0, COUNT);
const bytes = Buffer.from(points.flatMap(([x, y]) => [Math.round((x / info.width) * 255), Math.round((y / info.height) * 255)]));
writeFileSync("nova/mark.ts", `/** The logo as ${points.length} points, two bytes each. Made by scripts/mark.mjs. */\nexport const MARK =\n  "${bytes.toString("base64")}";\n`);
console.log(points.length, "points");
