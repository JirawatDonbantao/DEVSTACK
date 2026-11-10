const { expect, test } = require("@playwright/test");

const connectedRoutes = [
  ["/", "Choose your project’s tools."],
  ["/about", "Decisions before dependencies"],
  ["/builder", "Stack builder isn’t available yet."],
  ["/compare", "Compare technologies"],
  ["/favorites", "Saved items isn’t available yet."],
  ["/learning-paths", "Learning paths isn’t available yet."],
  ["/recommend", "Stack recommendations isn’t available yet."],
  ["/stacks", "Stack templates"],
  ["/technologies", "Explore technologies"],
];

test("an unknown route exposes the page heading and a way home", async ({ page }) => {
  await page.goto("/unknown-foundation-route");
  await expect(page.getByRole("heading", { level: 1, name: "This page is not in the stack" })).toBeVisible();
  await page.getByRole("link", { name: "Return home" }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("the shared shell leads from Home to Explore", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Choose your project’s tools.",
    }),
  ).toBeVisible();

  const desktopNavigation = page.getByRole("navigation", {
    name: "Primary navigation",
  });

  if (await desktopNavigation.isVisible()) {
    await desktopNavigation.getByRole("link", { name: "Explore" }).click();
  } else {
    await page.getByRole("button", { name: "Open navigation menu" }).click();
    await page
      .getByRole("navigation", { name: "Mobile navigation" })
      .getByRole("link", { name: "Explore" })
      .click();
  }

  await expect(page).toHaveURL(/\/technologies$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Explore technologies" }),
  ).toBeVisible();
});

test("the chosen color theme survives a reload", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("theme", "light"));
  await page.reload();

  await page.getByRole("button", { name: "Toggle color theme" }).click();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("theme")))
    .toBe("dark");

  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("every connected route survives navigation and reload without runtime errors", async ({ page }) => {
  const runtimeErrors = [];
  page.on("pageerror", (error) => runtimeErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") runtimeErrors.push(message.text());
  });

  for (const [route, heading] of connectedRoutes) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }

  expect(runtimeErrors).toEqual([]);
});

test("the mobile navigation remains reachable in a short landscape viewport", async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation menu" }).click();

  const dialog = page.getByRole("dialog", { name: "Navigation menu" });
  const dialogBox = await dialog.boundingBox();

  expect(dialogBox).not.toBeNull();
  expect(dialogBox.y).toBeGreaterThanOrEqual(0);
  expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(360);

  const lastLink = dialog.getByRole("link", { name: "Compare" });
  await lastLink.scrollIntoViewIfNeeded();
  await expect(lastLink).toBeVisible();
});

test("motion is disabled when the user requests reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const animationDuration = await page.evaluate(() => {
    const animatedElement = document.createElement("div");
    animatedElement.className = "animate-pulse";
    document.body.append(animatedElement);
    const duration = getComputedStyle(animatedElement).animationDuration;
    animatedElement.remove();
    return duration;
  });

  expect(animationDuration).toBe("0s");
});
