/* rasterize.mjs — SVG → 투명 배경 PNG (512×512) */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import pw from "/opt/node22/lib/node_modules/playwright/index.js";
const { chromium } = pw;

const ROOT = new URL("../../assets/products/", import.meta.url).pathname;
const files = readdirSync(ROOT + "svg").filter((f) => f.endsWith(".svg")).sort();

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 512, height: 512 }, deviceScaleFactor: 1 });

for (const f of files) {
  const svg = readFileSync(`${ROOT}svg/${f}`, "utf8");
  await page.setContent(
    `<style>html,body{margin:0;padding:0;background:transparent}svg{display:block}</style>${svg}`,
    { waitUntil: "load" }
  );
  const buf = await page.screenshot({ omitBackground: true, type: "png" });
  writeFileSync(`${ROOT}png/${f.replace(".svg", ".png")}`, buf);
}

await browser.close();
console.log(`PNG ${files.length}개 생성 완료`);
