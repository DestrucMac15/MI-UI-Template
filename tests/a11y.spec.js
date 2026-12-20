// Automated WCAG 2 A/AA checks with axe-core.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const TAGS = ["wcag2a", "wcag2aa"];
const summary = (violations) => violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target}`);

for (const theme of ["light", "dark"]) {
  test(`catalog has no WCAG A/AA violations (${theme})`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("mi-ui:theme", t), theme);
    await page.goto("/docs/index.html", { waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-bs-theme", theme);
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(summary(violations)).toEqual([]);
  });
}

test("collapsed rail has no WCAG A/AA violations", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mi-ui:sidebar-collapsed", "1"));
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/tests/fixtures/rail.html");
  await expect(page.locator("body")).toHaveClass(/sidebar-collapsed/);
  const { violations } = await new AxeBuilder({ page }).include(".sidebar").withTags(TAGS).analyze();
  expect(summary(violations)).toEqual([]);
});

// Default is light and follows the page theme; .sidebar-dark is dark in both themes
for (const theme of ["light", "dark"]) {
  for (const variant of ["", "sidebar-dark", "sidebar-primary"]) {
    test(`sidebar ${variant || "default"} meets WCAG A/AA (${theme})`, async ({ page }) => {
      await page.goto("/templates/dashboard.html");
      await page.evaluate(([t, v]) => {
        document.documentElement.setAttribute("data-bs-theme", t);
        if (v) document.querySelector(".sidebar").classList.add(v);
      }, [theme, variant]);
      const bg = await page.evaluate(() => {
        const probe = document.body.appendChild(Object.assign(document.createElement("i"), { style: "background: var(--mi-surface)" }));
        return [getComputedStyle(document.querySelector(".sidebar")).backgroundColor, getComputedStyle(probe).backgroundColor];
      });
      if (variant) expect(bg[0]).not.toBe(bg[1]);
      else expect(bg[0]).toBe(bg[1]);
      await page.waitForTimeout(300); // color transitions
      const { violations } = await new AxeBuilder({ page }).include(".sidebar").withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target + " " + n.any[0]?.message)}`)).toEqual([]);
    });
  }
}
