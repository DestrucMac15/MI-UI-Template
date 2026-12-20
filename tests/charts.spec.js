// Charts add-on (js/charts.js) + dashboard template + dynamic theme icon.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const TAGS = ["wcag2a", "wcag2aa"];
const summary = (violations) => violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target}`);

test("catalog charts render SVGs for all presets without console errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.goto("/docs/index.html#graficas", { waitUntil: "networkidle" });

  for (const id of ["chart-docs-area", "chart-docs-line", "chart-docs-bar", "chart-docs-stacked", "chart-docs-hbar"]) {
    const svg = page.locator(`#${id} svg.apexcharts-svg`);
    await expect(svg, `#${id} should render an ApexCharts SVG`).toBeVisible();
  }

  expect(errors.filter((e) => !/rsms\.me|net::ERR/.test(e))).toEqual([]);
});

test("dashboard template renders charts, switches periods, and toggles theme icon", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.addInitScript(() => localStorage.setItem("mi-ui:theme", "light"));
  await page.goto("/templates/dashboard.html", { waitUntil: "networkidle" });

  // All 3 dashboard charts render
  for (const id of ["chart-revenue", "chart-categories", "chart-channels"]) {
    await expect(page.locator(`#${id} svg.apexcharts-svg`)).toBeVisible();
  }

  // Interactive period switcher updates active button and x-axis labels
  const btn7d = page.locator('.chart-period [data-period="7d"]');
  await btn7d.click();
  await expect(btn7d).toHaveClass(/active/);
  await expect(page.locator("#chart-revenue")).toContainText("Lun");

  // Theme toggle updates data-bs-theme and switches moon <-> sun icon
  const themeBtn = page.locator('[data-mi-toggle="theme"]');
  const themeIcon = themeBtn.locator("i");
  await expect(themeIcon).toHaveClass(/ti-moon/);
  await themeBtn.click();
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
  await expect(themeIcon).toHaveClass(/ti-sun/);

  expect(errors.filter((e) => !/rsms\.me|net::ERR/.test(e))).toEqual([]);
});

for (const theme of ["light", "dark"]) {
  test(`dashboard template meets WCAG A/AA (${theme})`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("mi-ui:theme", t), theme);
    await page.goto("/templates/dashboard.html", { waitUntil: "networkidle" });
    await expect(page.locator("#chart-revenue svg.apexcharts-svg")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-bs-theme", theme);

    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(summary(violations)).toEqual([]);
  });
}

test("KPI content stays inside its card at every width, also after shrinking the window", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 });
  await page.goto("/templates/dashboard.html");
  await expect(page.locator(".stat .stat-sparkline svg.apexcharts-svg")).toHaveCount(4);
  const overflowing = () => page.evaluate(() => [...document.querySelectorAll(".stat")].flatMap((card) => {
    const body = card.querySelector(".card-body");
    const limit = body.getBoundingClientRect().right - parseFloat(getComputedStyle(body).paddingRight) + 1;
    return [".stat-delta", ".stat-sparkline", "svg.apexcharts-svg"].filter((s) => card.querySelector(s).getBoundingClientRect().right > limit);
  }));
  for (const width of [1920, 1440, 1280, 1200, 992, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(overflowing, { message: `${width}px` }).toEqual([]);
  }
});
