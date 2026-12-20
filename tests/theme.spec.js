// Color themes: picker, persistence, and that every component follows the chosen color.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import * as sass from "sass";
import postcss from "postcss";

const DASHBOARD = "/templates/dashboard.html";
const COLORS = ["indigo", "violet", "pink", "red", "orange", "yellow", "green", "teal", "slate"];
const TEAL = "rgb(15, 118, 110)";
const panel = (page) => page.locator("#theme-panel");
const item = (page) => page.locator(".sidebar").getByRole("button", { name: "Apariencia" });
// Bootstrap moves the focus into the panel, and so listens to Escape, once it finishes sliding in
async function settled(page) {
  await expect(panel(page)).toHaveClass(/\bshow\b/);
  await expect(panel(page)).not.toHaveClass(/showing/);
  await expect.poll(() => panel(page).evaluate((el) => el.contains(document.activeElement))).toBe(true);
}
async function open(page) {
  if (!(await item(page).isVisible())) {
    const menu = page.locator('[data-mi-toggle="sidebar"]');
    if ((await menu.getAttribute("aria-expanded")) === "false") await menu.click();
    const parent = page.locator('.sidebar [href="#menu-config"]');
    if (await parent.count()) await parent.click();
  }
  await item(page).click();
  await settled(page);
}
const mode = (page, name) => page.getByRole("group", { name: "Modo" }).getByRole("radio", { name });
const sidebarStyle = (page, name) => page.getByRole("group", { name: "Barra lateral" }).getByRole("radio", { name });
const bg = (locator) => locator.evaluate((el) => getComputedStyle(el).backgroundColor);

test("picking a color recolors the page and survives a reload without a flash", async ({ page }) => {
  await page.goto(DASHBOARD);
  await open(page);
  await expect(page.getByRole("radio", { name: "Predeterminado" })).toBeChecked();
  await page.getByRole("radio", { name: "Turquesa" }).check();

  await expect(page.locator("html")).toHaveAttribute("data-mi-color", "teal");
  await expect(page.getByRole("radio", { name: "Turquesa" })).toBeVisible(); // the panel stays open
  await expect.poll(() => bg(page.locator(".btn-primary").first())).toBe(TEAL);
  await expect.poll(() => bg(page.locator(".sidebar-link.active .ti").first())).toBe(TEAL);

  // The inline script of the template applies it, not the bundle
  await page.route("**/mi-ui.min.js", (route) => route.abort());
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-mi-color", "teal");
});

test("mode and color are independent, and the picker follows the toggle button", async ({ page }) => {
  await page.goto(DASHBOARD);
  await open(page);
  await expect(mode(page, "Automático")).toBeChecked();
  await page.getByRole("radio", { name: "Violeta" }).check();
  await mode(page, "Oscuro").check();
  await expect(page.locator("html")).toHaveAttribute("data-bs-theme", "dark");
  await expect(page.locator("html")).toHaveAttribute("data-mi-color", "violet");
  expect(await page.evaluate(() => window.MiUI.getTheme())).toEqual({ mode: "dark", color: "violet", sidebar: "light" });

  await page.evaluate(() => window.MiUI.toggleTheme());
  await expect(mode(page, "Claro")).toBeChecked();
});

test("works with the keyboard", async ({ page }) => {
  await page.goto(DASHBOARD);
  await open(page);
  await page.getByRole("radio", { name: "Predeterminado" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Índigo" })).toBeChecked();
  await expect(page.locator("html")).toHaveAttribute("data-mi-color", "indigo");
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(item(page)).toBeFocused();
});

test("the app's initial color applies until the user picks one, including the default", async ({ page }) => {
  await page.route("**" + DASHBOARD, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace("<html", '<html data-mi-color="teal"') });
  });
  await page.goto(DASHBOARD);
  await open(page);
  await expect(page.getByRole("radio", { name: "Turquesa" })).toBeChecked();
  await page.getByRole("radio", { name: "Predeterminado" }).check();
  await page.reload();
  await expect.poll(() => bg(page.locator(".btn-primary").first())).toBe("rgb(37, 99, 235)");
});

test("setColor ignores unknown names", async ({ page }) => {
  await page.goto(DASHBOARD);
  await page.evaluate(() => window.MiUI.setColor("nope"));
  expect(await page.evaluate(() => window.MiUI.getTheme().color)).toBe("default");
});

test("charts without custom colors follow the theme", async ({ page }) => {
  await page.goto(DASHBOARD);
  const line = page.locator("#dash-spark-1 .apexcharts-area-series path[stroke]:not([stroke=none]), #dash-spark-1 .apexcharts-line-series path[stroke]:not([stroke=none])").first();
  await expect(line).toHaveAttribute("stroke", /2563eb|37, ?99, ?235/i);
  await page.evaluate(() => window.MiUI.setColor("teal"));
  await expect(line).toHaveAttribute("stroke", /0f766e|15, ?118, ?110/i);
});

for (const mode of ["light", "dark"]) {
  for (const color of COLORS) {
    test(`${color} meets WCAG A/AA (${mode})`, async ({ page }) => {
      test.slow();
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.addInitScript(([m, c]) => {
        localStorage.setItem("mi-ui:theme", m);
        localStorage.setItem("mi-ui:color", c);
      }, [mode, color]);
      const problems = async () => (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze())
        .violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target} ${n.any[0]?.message}`));

      await page.goto(DASHBOARD, { waitUntil: "networkidle" });
      await open(page);
      expect(await problems()).toEqual([]);
      await page.goto("/docs/index.html", { waitUntil: "networkidle" });
      expect(await problems()).toEqual([]);
      await open(page);
      expect(await problems()).toEqual([]);
    });
  }
}

// Guards new components: a fixed primary shade would not change with the theme.
// Compiles with two primaries; only the token definitions may differ.
test("no component has the primary color compiled in", () => {
  const compile = (file, primary) => {
    const { css } = sass.compileString(`$primary: ${primary}; @import "${file}";`, {
      loadPaths: ["scss", "node_modules"], quietDeps: true, logger: sass.Logger.silent,
    });
    const decls = new Map();
    postcss.parse(css).walkDecls((d) => {
      if (d.parent.type === "rule") decls.set(`${d.parent.selector.replace(/\s+/g, " ")} { ${d.prop} }`, d.value);
    });
    return decls;
  };
  // Overridden at runtime: tokens, the table variant, the default swatch and the link hover
  const allowed = /^(:root|\[data-bs-theme=\w+\] \{)|^\.table-primary |^\.theme-swatch |^\.link-primary:hover/;
  for (const file of ["mi-ui", "mi-ui.forms", "mi-ui.datatables"]) {
    const a = compile(file, "#2563eb"), b = compile(file, "#be185d");
    expect([...a.keys()].filter((k) => a.get(k) !== b.get(k) && !allowed.test(k)), file).toEqual([]);
  }
});

for (const width of [1280, 320]) {
  test(`picker options fit their boxes (${width}px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.goto(DASHBOARD);
    await open(page);
    const overflowing = await page.locator(".theme-option-label").evaluateAll((els) =>
      els.filter((el) => el.scrollWidth > el.clientWidth).map((el) => el.textContent));
    expect(overflowing).toEqual([]);
    const box = await page.locator(".theme-picker").boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
  });
}

test("opens from the collapsed rail and returns the focus to it", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mi-ui:sidebar-collapsed", "1"));
  await page.goto(DASHBOARD);
  const parent = page.locator('.sidebar [href="#menu-config"]');
  await parent.focus();
  await page.keyboard.press("Enter");
  await page.locator(".sidebar-flyout").getByRole("button", { name: "Apariencia" }).press("Enter");
  await settled(page);
  await expect(page.locator(".sidebar-flyout")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(parent).toBeFocused();
});

test("opens from the mobile drawer, which closes and gets the focus back on its button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(DASHBOARD);
  await open(page);
  await expect(page.locator("body")).not.toHaveClass(/sidebar-open/);
  await panel(page).getByRole("button", { name: "Cerrar" }).click();
  await expect(panel(page)).toBeHidden();
  await expect(page.locator('[data-mi-toggle="sidebar"]')).toBeFocused();
});

test("sidebar style changes live, survives a reload without a flash and keeps mode and color", async ({ page }) => {
  await page.goto(DASHBOARD);
  await open(page);
  await expect(sidebarStyle(page, "Claro")).toBeChecked();
  await page.getByRole("radio", { name: "Turquesa" }).check();
  await sidebarStyle(page, "Color").check();
  const sidebar = page.locator(".page > .sidebar");
  await expect.poll(() => bg(sidebar)).toBe("rgb(12, 94, 88)"); // teal shaded 20%
  await sidebarStyle(page, "Oscuro").check();
  await expect.poll(() => bg(sidebar)).toBe("rgb(11, 17, 32)");
  await expect(sidebar).not.toHaveClass(/sidebar-primary/);
  expect(await page.evaluate(() => window.MiUI.getTheme())).toEqual({ mode: "auto", color: "teal", sidebar: "dark" });

  await page.route("**/mi-ui.min.js", (route) => route.abort()); // the template's inline script applies it
  await page.reload();
  await expect(sidebar).toHaveClass(/sidebar-dark/);
});

test("the sidebar class in the HTML is the default until the user picks one", async ({ page }) => {
  await page.route("**" + DASHBOARD, async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('<aside class="sidebar">', '<aside class="sidebar sidebar-dark">') });
  });
  await page.goto(DASHBOARD);
  await open(page);
  await expect(sidebarStyle(page, "Oscuro")).toBeChecked();
  await sidebarStyle(page, "Claro").check();
  await page.reload();
  await expect(page.locator(".page > .sidebar")).not.toHaveClass(/sidebar-dark/);
});

test("changing the catalog's sidebar leaves the example sidebars alone", async ({ page }) => {
  await page.goto("/docs/index.html");
  const examples = () => page.locator(".docs-preview .sidebar").evaluateAll((els) => els.map((el) => el.className));
  const before = await examples();
  await page.evaluate(() => window.MiUI.setSidebarStyle("primary"));
  await expect(page.locator(".page > .sidebar").first()).toHaveClass(/sidebar-primary/);
  expect(await examples()).toEqual(before);
});

for (const theme of ["light", "dark"]) {
  test(`dark and colored sidebars meet WCAG A/AA with every color (${theme})`, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(DASHBOARD);
    await page.evaluate((t) => window.MiUI.setTheme(t), theme);
    for (const color of COLORS) {
      for (const style of ["dark", "primary"]) {
        await page.evaluate(([c, s]) => { window.MiUI.setColor(c); window.MiUI.setSidebarStyle(s); }, [color, style]);
        await page.waitForTimeout(300); // color transitions
        const { violations } = await new AxeBuilder({ page }).include(".page > .sidebar").withTags(["wcag2a", "wcag2aa"]).analyze();
        expect(violations.flatMap((v) => v.nodes.map((n) => `${n.target} ${n.any[0]?.message}`)), `${color} ${style}`).toEqual([]);
      }
    }
  });
}

test("a light color keeps its tone in fills and puts dark text on top", async ({ page }) => {
  const DARK = "rgb(15, 23, 42)", WHITE = "rgb(255, 255, 255)", YELLOW = "rgb(250, 204, 21)";
  const style = (selector) => page.locator(selector).first().evaluate((el) => {
    const s = getComputedStyle(el);
    return { color: s.color, background: s.backgroundColor, mark: s.backgroundImage };
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/docs/index.html");
  await page.evaluate(() => { window.MiUI.setColor("yellow"); window.MiUI.setSidebarStyle("primary"); });

  await expect.poll(() => style(".btn-primary:not(:disabled)")).toMatchObject({ color: DARK, background: YELLOW });
  await expect.poll(() => style(".page > .sidebar")).toMatchObject({ background: YELLOW });
  expect((await style('.form-check-input[type="checkbox"]:checked:not(:disabled)')).mark).toContain("%230f172a");
  // As text on a light page it is darkened; on a dark one the color itself is readable
  const link = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--mi-primary-text").trim());
  expect(await link()).toBe("#a16207");
  await page.evaluate(() => window.MiUI.setTheme("dark"));
  expect(await link()).toBe("#facc15");

  await page.evaluate(() => window.MiUI.setColor("teal"));
  await expect.poll(() => style(".btn-primary:not(:disabled)")).toMatchObject({ color: WHITE });
});
