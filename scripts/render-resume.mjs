import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const content = JSON.parse(await readFile(new URL("../src/content/resume.json", import.meta.url), "utf8"));
const escaped = (value) => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

const sections = content.sections.map(({ title, items }) => `<section><h2>${escaped(title)}</h2>${items.map((item) => [
  item.title ? `<h3>${escaped(item.title)}</h3>` : "",
  item.detail ? `<p class="detail">${escaped(item.detail)}</p>` : "",
  item.points.length === 1 ? `<p>${escaped(item.points[0])}</p>` : `<ul>${item.points.map((point) => `<li>${escaped(point)}</li>`).join("")}</ul>`,
  item.link ? `<p><a href="${escaped(item.link.href)}">${escaped(item.link.label)}</a></p>` : "",
].join("")).join("")}</section>`).join("");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Jeremy Robards | Résumé</title><style>
  body{font:10pt/1.32 Arial,sans-serif;color:#171d23}
  h1{font-size:25pt;margin:0} h2{font-size:13pt;margin:14pt 0 4pt;border-top:1pt solid #abb3b5;padding-top:6pt}
  h3{font-size:10.5pt;margin:6pt 0 2pt;break-after:avoid} p{margin:3pt 0} ul{margin:3pt 0;padding-left:14pt}
  a{color:#255461}.detail{color:#48565b} h2{break-after:avoid}
</style></head><body><main><h1>${escaped(content.name)}</h1><p>${escaped(content.tagline)}</p><p><a href="mailto:${escaped(content.email)}">${escaped(content.email)}</a> · ${Object.entries(content.links).map(([label, href]) => `<a href="${escaped(href)}">${escaped(label)}</a>`).join(" · ")}</p>${sections}</main></body></html>`;

const output = process.argv[2] ?? ".next/jeremy-robards-resume-review.pdf";
await mkdir(path.dirname(output), { recursive: true });
const browser = await chromium.launch(process.env.PORTFOLIO_CHROME_PATH ? { executablePath: process.env.PORTFOLIO_CHROME_PATH } : {});
try {
  const page = await browser.newPage();
  await page.setContent(html);
  await page.pdf({ path: output, format: "Letter", tagged: true, outline: true, margin: { top: "0.6in", bottom: "0.6in", left: "0.65in", right: "0.65in" } });
} finally {
  await browser.close();
}
console.log(output);
