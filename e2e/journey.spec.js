const { expect, test } = require("@playwright/test");

// The v1 journey: Home → Explore → search + filter → detail → back to results → compare.
test("a visitor can find a tool, read it, go back to results and compare", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Explore tools", exact: true }).click();
  await expect(page).toHaveURL(/\/technologies$/);
  await expect(page.getByRole("heading", { level: 1, name: "Find the right tool" })).toBeVisible();

  await page.getByLabel("Search tools").fill("python");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/q=python/);
  await page.getByRole("navigation", { name: "Filter by role" }).getByRole("link", { name: "Server" }).click();
  await expect(page).toHaveURL(/q=python/);
  await expect(page).toHaveURL(/role=backend/);
  await expect(page.getByRole("status")).toHaveText("2 tools");

  await page.getByRole("link", { name: "FastAPI", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "FastAPI" })).toBeVisible();
  await expect(page.getByText("Source-checked")).toBeVisible();
  await expect(page.getByRole("link", { name: /Read FastAPI documentation/ })).toHaveAttribute("href", /^https:\/\/fastapi\.tiangolo\.com\//);

  await page.getByRole("link", { name: "← Back to results" }).click();
  await expect(page).toHaveURL(/q=python/);
  await expect(page).toHaveURL(/role=backend/);
  await expect(page.getByLabel("Search tools")).toHaveValue("python");

  await page.getByRole("button", { name: "Compare FastAPI" }).click();
  await page.getByRole("button", { name: "Compare Django" }).click();
  const tray = page.getByRole("region", { name: "Compare selection" });
  await expect(tray).toContainText("FastAPI");
  await tray.getByRole("link", { name: "Compare 2 tools" }).click();

  await expect(page).toHaveURL(/\/compare\?items=fastapi,django$/);
  await expect(page.getByRole("heading", { level: 1, name: "Compare tools" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Main trade-off" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: "Django", exact: true })).toBeVisible();
});

test("unknown tool and stack addresses return a 404 page", async ({ page }) => {
  for (const path of ["/technologies/not-a-tool", "/stacks/not-a-stack"]) {
    const response = await page.goto(path);
    expect(response.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1, name: "Page not found." })).toBeVisible();
  }
});

test("starter stacks link to the tools they use", async ({ page }) => {
  await page.goto("/stacks");
  await page.getByRole("link", { name: "View stack for Next.js full-stack app" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Next.js full-stack app" })).toBeVisible();
  await page.getByRole("link", { name: "Details and alternatives for PostgreSQL" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "PostgreSQL" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Used in starter stacks" })).toBeVisible();
});

test("Back to results returns to the same list position, and only when the tool was opened from it", async ({ page }) => {
  await page.goto("/technologies?role=data");
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  await page.getByRole("link", { name: "Redis", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Redis" })).toBeVisible();
  await page.getByRole("link", { name: "← Back to results" }).click();
  await expect(page).toHaveURL(/role=data/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);

  await page.goto("/stacks/react-python-api");
  await page.getByRole("link", { name: "React", exact: true }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "React" })).toBeVisible();
  await expect(page.getByRole("link", { name: "← Explore tools" })).toBeVisible();
  await expect(page.getByRole("link", { name: "← Back to results" })).toHaveCount(0);
});

test("the search box follows the URL on Back, and filters can be cleared while results show", async ({ page }) => {
  await page.goto("/technologies");
  await page.getByLabel("Search tools").fill("python");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page).toHaveURL(/q=python/);
  await page.getByRole("navigation", { name: "Filter by role" }).getByRole("link", { name: "Data" }).click();
  await expect(page.getByRole("status")).toHaveText("1 tool");

  await page.getByRole("link", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/technologies\?q=python$/);
  await page.getByRole("link", { name: "Clear search" }).click();
  await expect(page).toHaveURL(/\/technologies$/);
  await expect(page.getByLabel("Search tools")).toHaveValue("");

  await page.goBack();
  await expect(page).toHaveURL(/q=python/);
  await expect(page.getByLabel("Search tools")).toHaveValue("python");
});

test("Help me choose suggests a stack from three answers and links to it", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name: "Help me choose", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Help me choose" })).toBeVisible();
  await page.getByLabel(/Web app with accounts and data/).check();
  await page.getByLabel("I’ve built a small project").check();
  await page.getByLabel("JavaScript / TypeScript").check();
  await page.getByRole("button", { name: "Show my stack" }).click();
  await expect(page).toHaveURL(/type=webapp&level=some&lang=javascript/);
  await expect(page.getByRole("heading", { level: 3, name: "Next.js full-stack app" })).toBeVisible();
  await expect(page.getByText("Best fit · Strong match")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("JavaScript / TypeScript")).toBeChecked();
  await page.getByRole("link", { name: "See the full stack for Next.js full-stack app" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Next.js full-stack app" })).toBeVisible();
});

test("saved tools and stacks survive a reload and can be removed", async ({ page }) => {
  await page.goto("/technologies/react");
  await page.getByRole("button", { name: "Save React" }).click();
  await expect(page.getByRole("button", { name: "Save React" })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/stacks/portfolio-site");
  await page.getByRole("button", { name: "Save Portfolio or blog" }).click();
  await expect(page.getByRole("link", { name: "Saved (2)" })).toBeVisible();

  await page.getByRole("link", { name: "Saved (2)" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Saved" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("link", { name: "React", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Portfolio or blog" })).toBeVisible();

  await page.getByRole("button", { name: "Remove React from saved" }).click();
  await page.getByRole("button", { name: "Remove Portfolio or blog from saved" }).click();
  await expect(page.getByText("Nothing saved yet.")).toBeVisible();
});

test("Stack Builder checks pairs, never assumes unknown pairs work, and keeps the stack in the URL", async ({ page }) => {
  await page.goto("/stacks/nextjs-fullstack");
  await page.getByRole("link", { name: "Open in Builder" }).click();
  await expect(page).toHaveURL(/\/builder\?frontend=nextjs&database=postgresql&orm=drizzle&hosting=vercel$/);
  await expect(page.getByRole("heading", { level: 1, name: "Stack Builder" })).toBeVisible();
  await expect(page.getByText("PostgreSQL + Drizzle ORM")).toBeVisible();

  await page.getByLabel("UI styling").selectOption("shadcn");
  await page.getByLabel("Browser UI").selectOption("vue");
  await page.getByRole("button", { name: "Check my stack" }).click();
  await expect(page).toHaveURL(/frontend=vue/);
  await expect(page.getByText("Vue + shadcn/ui")).toBeVisible();
  await expect(page.getByText("Doesn’t fit").first()).toBeVisible();
  await expect(page.getByText(/No information yet for \d+ pair/)).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("UI styling")).toHaveValue("shadcn");
});

test("Home explains who the site is for and offers one way in per situation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("A free guide for students and beginners. No account needed.")).toBeVisible();
  const start = page.getByRole("region", { name: "Start from what you know" });
  for (const [situation, path] of [["I have a project idea", "/recommend"], ["I know a tool’s name", "/technologies"], ["I’m stuck between two or three", "/compare"], ["I already have a stack in mind", "/builder"]]) {
    await expect(start.getByRole("link", { name: new RegExp(situation) })).toHaveAttribute("href", path);
  }
});
