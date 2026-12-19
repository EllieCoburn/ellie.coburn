// Full-page screenshots at the DESIGN.md §17 widths.
//
//   npm run build && npm start            (in one terminal)
//   node scripts/screenshots.mjs          (in another)
//
// Options (environment variables):
//   BASE=http://localhost:3000   PAGES=/,/inquire   WIDTHS=375,1440   OUT=qa/screens   SCALE=1
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const BASE = process.env.BASE || "http://localhost:3000";
const OUT = process.env.OUT || "qa/screens";
const SCALE = Number(process.env.SCALE || 1);
const WIDTHS = (process.env.WIDTHS || "320,375,390,430,768,1024,1280,1440,1728,1920").split(",").map(Number);
const PAGES = (
  process.env.PAGES ||
  [
    "/",
    "/services/postpartum",
    "/services/infancy-childhood",
    "/services/housekeeping",
    "/services/organization",
    "/services/kitchen-pantry",
    "/services/family-concierge",
    "/inquire",
    "/thank-you",
    "/privacy",
    "/terms",
  ].join(",")
).split(",");

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const problems = [];

for (const width of WIDTHS) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: SCALE, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const route of PAGES) {
    await page.goto(BASE + route, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    // Horizontal overflow check (DESIGN.md §12).
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) problems.push(`${route} @${width}: overflows by ${overflow}px`);
    const name = (route === "/" ? "home" : route.slice(1).replace(/\//g, "_")) + `@${width}.png`;
    await page.screenshot({ path: path.join(OUT, name), fullPage: true });
  }
  await context.close();
}
await browser.close();

console.log(`Saved ${WIDTHS.length * PAGES.length} screenshots to ${OUT}`);
if (problems.length) {
  console.log("Horizontal overflow:\n  " + problems.join("\n  "));
  process.exitCode = 1;
}
