const { expect, test } = require("@playwright/test");

test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (["error", "warning"].includes(message.type())) errors.push(message.text());
  });
  await page.goto("/ui-audit");
  await expect(page.getByTestId("primitive-audit")).toHaveAttribute("data-hydrated", "true");
  page.auditErrors = errors;
});

test.afterEach(async ({ page }) => {
  expect(page.auditErrors).toEqual([]);
});

test("drawer forwards content props, focuses inside, traps Tab, and restores focus on Escape", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open audit drawer" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const drawer = page.getByRole("dialog", { name: "Audit drawer" });
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute("data-testid", "audit-drawer");
  await expect(drawer.getByRole("button", { name: "First drawer action" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(drawer.getByRole("button", { name: "Close audit drawer" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(drawer.getByRole("button", { name: "First drawer action" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("form controls preserve labels, validation, disabled state, and link semantics", async ({ page }) => {
  const input = page.getByRole("textbox", { name: "Project name" });
  await expect(input).toHaveAccessibleDescription("Use a descriptive name.");
  await input.focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Submit audit form" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(input).toBeFocused();
  expect(await input.evaluate((element) => element.validity.valueMissing)).toBe(true);
  await input.fill("My project");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Audit form submitted", { exact: true })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Disabled input" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Disabled action" })).toBeDisabled();
  await expect(page.getByRole("link", { name: "Jump to feedback" })).toHaveAttribute("href", "#feedback-heading");
});

test("select supports arrows, typeahead, disabled options, selection, and Escape", async ({ page }) => {
  const select = page.getByRole("combobox", { name: "Technology" });
  await select.focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("option", { name: "Vue", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(select).toHaveText("Vue");
  await expect(select).toBeFocused();
  await page.keyboard.press("Space");
  await page.keyboard.press("r");
  await expect(page.getByRole("option", { name: "React", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(select).toHaveText("Vue");
  await expect(select).toBeFocused();
});

test("tabs link their active panel and skip disabled triggers during arrow navigation", async ({ page }) => {
  const overview = page.getByRole("tab", { name: "Overview", exact: true });
  await overview.focus();
  await page.keyboard.press("ArrowRight");
  const tradeoffs = page.getByRole("tab", { name: "Trade-offs", exact: true });
  await expect(tradeoffs).toBeFocused();
  await expect(tradeoffs).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel", { name: "Trade-offs" })).toHaveText("Trade-off content");
  await page.keyboard.press("Home");
  await expect(overview).toBeFocused();
  await expect(overview).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("tabpanel", { name: "Overview" })).toBeFocused();
});

test("accordion supports keyboard expansion, collapse, and trigger navigation", async ({ page }) => {
  const details = page.getByRole("button", { name: "Technology details" });
  await details.focus();
  await page.keyboard.press("Enter");
  await expect(details).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("region", { name: "Technology details" })).toContainText("Technology details content");
  await page.keyboard.press("ArrowDown");
  const resources = page.getByRole("button", { name: "Official resources" });
  await expect(resources).toBeFocused();
  await page.keyboard.press("Space");
  await expect(details).toHaveAttribute("aria-expanded", "false");
  await expect(resources).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(resources).toHaveAttribute("aria-expanded", "false");
});

test("dialog names, descriptions, focus trap, and restoration survive keyboard dismissal", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open audit dialog" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Audit dialog", exact: true });
  await expect(dialog).toHaveAccessibleDescription("Check focus and dismissal.");
  await expect(dialog.getByRole("button", { name: "First dialog action" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "Close dialog" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "First dialog action" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  await page.getByRole("button", { name: "Open title-only dialog" }).click();
  const titleOnly = page.getByRole("dialog", { name: "Title-only dialog" });
  await expect(titleOnly).toBeVisible();
  await expect(titleOnly).not.toHaveAttribute("aria-describedby");
  await titleOnly.getByRole("button", { name: "Close dialog" }).press("Enter");
  await expect(titleOnly).toBeHidden();
});

test("tooltip is described on focus and dismissible with Escape", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Scoring help" });
  await page.getByRole("button", { name: "Open audit drawer" }).focus();
  await trigger.scrollIntoViewIfNeeded();
  await page.keyboard.press("Tab");
  await expect(trigger).toBeFocused();
  await expect(page.getByRole("tooltip")).toHaveText("Scores depend on your project context.");
  await expect(trigger).toHaveAccessibleDescription("Scores depend on your project context.");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("progress and skeleton expose loading semantics without extra keyboard stops", async ({ page }) => {
  const progress = page.getByRole("progressbar", { name: "Steps completed" });
  await expect(progress).toHaveAttribute("aria-valuenow", "5");
  await expect(progress).toHaveAttribute("aria-valuemax", "10");
  await expect(progress).toHaveAttribute("aria-valuetext", "50%");
  await expect(page.getByRole("progressbar", { name: "Catalog loading" })).not.toHaveAttribute("aria-valuenow");
  await expect(page.getByTestId("skeleton-region")).toHaveAttribute("aria-busy", "true");
  await page.getByRole("button", { name: "Scoring help" }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Show audit toast" })).toBeFocused();
});

test("toast announces politely, supports its keyboard shortcut, and can be dismissed", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Show audit toast" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const region = page.getByRole("region", { name: "Notifications alt+T" });
  await expect(region).toHaveAttribute("aria-live", "polite");
  await expect(region.getByText("Audit notification", { exact: true })).toBeVisible();
  await page.keyboard.press("Alt+t");
  await expect(region.locator("[data-sonner-toaster]")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(region.locator("[data-sonner-toast]")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(region.getByRole("button", { name: "Close toast" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(region.getByText("Audit notification", { exact: true })).toBeHidden();
});

for (const theme of ["light", "dark"]) {
  test(`primitive foregrounds and keyboard focus remain legible in ${theme} theme`, async ({ page }) => {
    await page.evaluate((value) => localStorage.setItem("theme", value), theme);
    await page.reload();
    const danger = page.getByRole("button", { name: "Danger action" });
    const contrasts = await danger.evaluate((element) => {
      const style = getComputedStyle(element);
      function luminance(color) {
        // Production CSS can shorten #ffffff to #fff.
        if (/^#[0-9a-f]{3}$/i.test(color)) {
          color = `#${[...color.slice(1)].map((digit) => digit.repeat(2)).join("")}`;
        }
        const values = color.startsWith("#")
          ? [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16))
          : color.match(/[\d.]+/g).slice(0, 3).map(Number);
        const channels = values.map((channel) => {
          const value = Number(channel) / 255;
          return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        });
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
      }
      function contrast(foreground, background) {
        const first = luminance(foreground.trim());
        const second = luminance(background.trim());
        return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
      }
      const tokens = getComputedStyle(document.documentElement);
      return [
        { name: "rendered danger button", ratio: contrast(style.color, style.backgroundColor), minimum: 4.5 },
        ...[
          ["foreground", "background"],
          ["muted-foreground", "surface"],
          ["muted-foreground", "muted"],
          ["primary-foreground", "primary"],
          ["primary-foreground", "primary-hover"],
          ["accent-foreground", "accent"],
          ["danger-foreground", "danger"],
          ["ring", "surface"],
        ].map(([foreground, background]) => ({
          name: `${foreground} on ${background}`,
          ratio: contrast(tokens.getPropertyValue(`--${foreground}`), tokens.getPropertyValue(`--${background}`)),
          minimum: foreground === "ring" ? 3 : 4.5,
        })),
      ];
    });
    for (const { name, ratio, minimum } of contrasts) {
      expect(ratio, `${theme}: ${name}`).toBeGreaterThanOrEqual(minimum);
    }
    for (const control of [page.getByRole("textbox", { name: "Project name" }), page.getByRole("combobox", { name: "Technology" }), page.getByRole("tab", { name: "Overview", exact: true }), page.getByRole("button", { name: "Technology details" }), danger]) {
      const baseline = await control.evaluate((element) => {
        const style = getComputedStyle(element);
        return { outline: `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`, shadow: style.boxShadow };
      });
      await control.focus();
      const visibleFocus = await control.evaluate((element, before) => {
        const style = getComputedStyle(element);
        const outline = `${style.outlineWidth} ${style.outlineStyle} ${style.outlineColor}`;
        return element.matches(":focus-visible") && (
          (parseFloat(style.outlineWidth) > 0 && style.outlineStyle !== "none" && outline !== before.outline)
          || (style.boxShadow !== "none" && style.boxShadow !== before.shadow)
        );
      }, baseline);
      expect(visibleFocus).toBe(true);
    }
  });
}

test("long overlay content stays inside a short viewport and its last action is reachable", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 360 });
  await page.getByRole("combobox", { name: "Technology" }).click();
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  const selectBox = await listbox.boundingBox();
  expect(selectBox.y).toBeGreaterThanOrEqual(0);
  expect(selectBox.y + selectBox.height).toBeLessThanOrEqual(360);
  await page.keyboard.press("End");
  await expect(page.getByRole("option", { name: "Tool 30", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("combobox")).toHaveText("Tool 30");
  await page.getByRole("button", { name: "Open audit drawer" }).click();
  const drawer = page.getByRole("dialog", { name: "Audit drawer" });
  await expect(drawer).toBeVisible();
  // Wait for Vaul's entrance animation before measuring viewport bounds.
  await expect.poll(async () => {
    const box = await drawer.boundingBox();
    return box.y + box.height;
  }).toBeLessThanOrEqual(361);
  const drawerBox = await drawer.boundingBox();
  expect(drawerBox.y).toBeGreaterThanOrEqual(0);
  expect(drawerBox.y + drawerBox.height).toBeLessThanOrEqual(361);
  const close = drawer.getByRole("button", { name: "Close audit drawer" });
  await close.focus();
  await expect(close).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(drawer).toBeHidden();
});
