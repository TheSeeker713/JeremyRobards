import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("serves the intended content, PDF, metadata, and genuine 404", async ({ request }) => {
  const home = await request.get("/");
  expect(home.status()).toBe(200);
  expect(await home.text()).toContain("Creative Technologist");
  const resume = await request.get("/resume/");
  expect(resume.status()).toBe(200);
  expect(await resume.text()).toContain("Download résumé PDF");
  const pdf = await request.get("/jeremy-robards-resume.pdf");
  expect(pdf.status()).toBe(200);
  expect(pdf.headers()["content-type"]).toContain("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/work/liminal-sin/");
  const cases = [...sitemap.matchAll(/<loc>https:\/\/www\.jeremyrobards\.com(\/work\/[^/]+\/)<\/loc>/g)];
  expect(cases).toHaveLength(11);
  for (const [, path] of cases) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(await response.text()).toContain("My role");
  }
  for (const path of ["/AGENTS.md", "/MEMORIES.md", "/package-lock.json", "/missing-portfolio-route/"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test("supports URL filters, browser history, and all 11 project pages", async ({ page }) => {
  await page.goto("/work/");
  const projectCards = page.locator(".project-card");
  await expect(projectCards).toHaveCount(11);
  await page.getByRole("link", { name: "Applied AI" }).click();
  await expect(page).toHaveURL(/discipline=ai/);
  await expect(projectCards).toHaveCount(5);
  await page.reload();
  await expect(projectCards).toHaveCount(5);
  await page.goBack();
  await expect(projectCards).toHaveCount(11);
  await projectCards.filter({ hasText: "Liminal Sin" }).getByRole("link").click();
  await expect(page.getByRole("heading", { name: "Liminal Sin", exact: true })).toBeVisible();
  await expect(page.getByText("My role", { exact: true })).toBeVisible();
});

test("keeps the pond interactive with reduced motion and without WebGPU", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => Reflect.deleteProperty(Navigator.prototype, "gpu"));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Jeremy Robards." })).toBeVisible();
  const pond = page.getByRole("button", { name: /Interactive koi pond/ });
  await expect(pond).toHaveAttribute("data-pond-ready", "true");
  await pond.press("Enter");
  const initialFrame = await pond.evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());
  await expect.poll(async () =>
    pond.evaluate((canvas, previousFrame) => (canvas as HTMLCanvasElement).toDataURL() !== previousFrame, initialFrame)
  ).toBe(true);
  await expect(page.locator("[data-renderer]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Background motion" })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.getByRole("button", { name: "Dark theme" }).click();
  await page.getByRole("link", { name: "View résumé" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.getByRole("button", { name: "Dark theme" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("reel renders 13 previews, delays YouTube, supports portrait + Contra, and respects reduced motion", async ({ page, request }) => {
  await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "" }));
  await page.goto("/reel/");
  await expect(page.locator(".video-card")).toHaveCount(13);
  await expect(page.locator(".video-card-portrait")).toHaveCount(1);
  await expect(page.locator("iframe")).toHaveCount(0);
  await expect(page.locator(".video-frame video")).toHaveCount(13);
  await expect(page.getByRole("link", { name: /Watch Maestro University on Contra/i })).toHaveAttribute(
    "href",
    "https://contra.com/p/Z7sPMqg2-i-am-excited-to-submit"
  );
  const webmRes = await request.get("/media/reel-waterfall-water.webm");
  expect(webmRes.status()).toBe(200);
  await page.getByRole("button", { name: "Play streets" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /HG8b4Mh3lXQ.*start=9/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/reel/");
  await expect(page.locator(".video-frame video")).toHaveCount(0);
  await expect(page.locator(".video-frame img")).toHaveCount(13);
});

test("retains legacy collections and writing links", async ({ page, request }) => {
  for (const [path, title] of [
    ["/mpd.html", "Motion Picture & Design"], ["/aidev.html", "AI Development"],
    ["/iis.html", "Interactive Immersive Systems"], ["/writing.html", "Writing"],
  ]) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    await expect(await response.text()).toContain(title.replaceAll("&", "&amp;"));
  }
  await page.goto("/article.html?slug=2025-10-16-this-is-the-actual-test");
  await expect(page).toHaveURL(/\/writing\/this-is-the-actual-test\/$/);
  await expect(page.getByRole("heading", { name: "This is the actual test" })).toBeVisible();
});

test("keeps primary information available with JavaScript disabled", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await page.goto("/work/");
    await expect(page.locator(".project-card")).toHaveCount(11);
    await page.goto("/resume/");
    await expect(page.getByRole("link", { name: "Download résumé PDF" })).toBeVisible();
  } finally {
    await context.close();
  }
});

test("homepage, work, and résumé pass the automated WCAG AA scan", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/work/", "/resume/", "/reel/"]) {
    await page.goto(path);
    const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), path).toEqual([]);
  }
});
