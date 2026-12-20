// MiUI.confirm() and data-mi-confirm (js/plugins/confirm.js).
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/tests/fixtures/confirm.html");
});

const dialog = (page) => page.getByRole("alertdialog");
const button = (page, name) => dialog(page).getByRole("button", { name, exact: true });
const log = (page) => page.evaluate(() => window.log);

// Opens a dialog from #opener; the answer is read later with answer()
async function open(page, options) {
  await page.locator("#opener").focus();
  await page.evaluate((o) => { window.answer = window.MiUI.confirm(o); }, options);
  await expect(dialog(page)).toBeVisible();
}
const answer = (page) => page.evaluate(() => window.answer);

test("resolves true on confirm, removes the dialog and returns focus", async ({ page }) => {
  await open(page, { title: "¿Publicar?", message: "Será visible.", confirmText: "Publicar" });
  await expect(dialog(page)).toHaveAccessibleName("¿Publicar?");
  await expect(dialog(page)).toHaveAccessibleDescription("Será visible.");
  await button(page, "Publicar").click();
  expect(await answer(page)).toBe(true);
  await expect(page.locator("dialog")).toHaveCount(0);
  await expect(page.locator("#opener")).toBeFocused();
});

test("cancel button, Escape and backdrop resolve false", async ({ page }) => {
  await open(page, "¿Seguro?");
  await button(page, "Cancelar").click();
  expect(await answer(page)).toBe(false);

  await open(page, "¿Seguro?");
  await page.keyboard.press("Escape");
  expect(await answer(page)).toBe(false);

  await open(page, "¿Seguro?");
  await page.mouse.click(5, 5);
  expect(await answer(page)).toBe(false);
});

test("danger focuses cancel, other variants focus confirm", async ({ page }) => {
  await open(page, { title: "¿Eliminar?", variant: "danger" });
  await expect(button(page, "Cancelar")).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await answer(page)).toBe(false);

  await open(page, "¿Continuar?");
  await expect(button(page, "Confirmar")).toBeFocused();
  await page.keyboard.press("Enter");
  expect(await answer(page)).toBe(true);
});

test("title and message are escaped", async ({ page }) => {
  await open(page, { title: "<b>a</b>", message: "<img src=x>" });
  await expect(dialog(page)).toContainText("<b>a</b>");
  await expect(dialog(page)).toContainText("<img src=x>");
  await expect(dialog(page).locator("img, b")).toHaveCount(0);
});

test("form: validates first, then submits once with its submitter only if confirmed", async ({ page }) => {
  await page.locator("#submit").click();
  await expect(dialog(page)).toHaveCount(0); // required field is empty

  await page.locator("#reason").fill("Duplicada");
  await page.locator("#submit").click();
  await expect(dialog(page)).toHaveAccessibleName("¿Eliminar factura?");
  await button(page, "Cancelar").click();
  await expect(dialog(page)).toHaveCount(0);
  expect(await log(page)).toEqual([]);

  await page.locator("#submit").click();
  await button(page, "Eliminar").click();
  await expect.poll(() => log(page)).toEqual(["submit:delete"]);

  await page.locator("#submit").click(); // asks again every time
  await expect(dialog(page)).toBeVisible();
});

test("link navigates only if confirmed", async ({ page }) => {
  await page.locator("#link").click();
  await button(page, "Cancelar").click();
  await expect(dialog(page)).toHaveCount(0);
  expect(page.url()).not.toContain("#confirmed");
  await page.locator("#link").click();
  await button(page, "Confirmar").click();
  await expect(page).toHaveURL(/#confirmed$/);
});

test("dropdown item: closes the menu, returns focus to its toggle and runs the action", async ({ page }) => {
  await page.locator("#menu-toggle").click();
  await page.locator("#menu-item").click();
  await expect(dialog(page)).toBeVisible();
  await expect(page.locator(".dropdown-menu")).toBeHidden();
  await button(page, "Confirmar").click();
  await expect.poll(() => log(page)).toEqual(["archive"]);
  await expect(page.locator("#menu-toggle")).toBeFocused();
});

test("stacks over an open Bootstrap modal", async ({ page }) => {
  await page.locator("#open-modal").click();
  await page.locator("#in-modal").click();
  await expect(button(page, "Confirmar")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.locator("#modal")).toBeVisible();

  await page.locator("#in-modal").click();
  await button(page, "Confirmar").click();
  await expect(page.locator("#modal")).toBeHidden();
});

for (const theme of ["light", "dark"]) {
  for (const variant of ["primary", "danger", "warning", "success", "info"]) {
    test(`meets WCAG A/AA (${variant}, ${theme})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.evaluate((t) => document.documentElement.setAttribute("data-bs-theme", t), theme);
      await open(page, { title: "¿Continuar?", message: "No se puede deshacer.", variant });
      const { violations } = await new AxeBuilder({ page }).include("dialog").withTags(["wcag2a", "wcag2aa"]).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
    });
  }
}
