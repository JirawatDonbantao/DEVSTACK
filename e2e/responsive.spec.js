const { expect, test } = require("@playwright/test");
const { mkdirSync } = require("node:fs");
const { join } = require("node:path");

const routes = ["/", "/about", "/builder", "/compare", "/compare?items=react,vue,svelte", "/favorites", "/learning-paths", "/recommend", "/stacks", "/stacks/nextjs-fullstack", "/technologies", "/technologies?role=data&q=sql", "/technologies/react", "/technologies/vue", "/ui-audit"];
const evidenceDirectory = join(process.cwd(), "output", "playwright", "foundation");

for (const width of [375, 768, 1280]) {
  for (const theme of ["light", "dark"]) {
    test(`connected routes fit ${width}px in ${theme} theme`, async ({ page }, testInfo) => {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (["error", "warning"].includes(message.type())) errors.push(message.text());
      });
      await page.setViewportSize({ width, height: 800 });
      await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
      mkdirSync(evidenceDirectory, { recursive: true });

      for (const route of routes) {
        await page.goto(route);
        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${theme}\\b`));
        const dimensions = await page.evaluate(() => ({
          content: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
        }));
        expect(dimensions.content, `${route} should not overflow`).toBeLessThanOrEqual(dimensions.viewport);
        if (["/", "/ui-audit"].includes(route)) {
          const name = route === "/" ? "home" : "audit";
          await page.screenshot({ path: join(evidenceDirectory, `${testInfo.project.name}-${name}-${theme}-${width}.png`), fullPage: true });
        }
        if (route === "/ui-audit") {
          await testInfo.attach("primitive-accessibility-tree", { body: await page.getByRole("main").ariaSnapshot(), contentType: "text/plain" });
        }
      }
      expect(errors).toEqual([]);
    });
  }
}

test("skip link and mobile menu work from keyboard with visible focus", async ({ page }) => {
  mkdirSync(evidenceDirectory, { recursive: true });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  const trigger = page.getByRole("button", { name: "Open navigation menu" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(menu.getByRole("button", { name: "Close dialog" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link", { name: "Explore" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(menu.getByRole("button", { name: "Close dialog" })).toBeFocused();
  await page.screenshot({ path: join(evidenceDirectory, `${test.info().project.name}-mobile-menu.png`) });
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
