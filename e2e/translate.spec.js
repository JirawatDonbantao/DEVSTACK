const { expect, test } = require("@playwright/test");

// Browser translation (Google Translate in Chrome, Edge Translator…) replaces each text node with
// <font><font>translated text</font></font>. React still holds the old text nodes, so updating or removing
// them used to crash the page ("Failed to execute 'removeChild' on 'Node'"). This spec reproduces that.
async function waitForHydration(page) {
  // React attaches its internal keys to DOM nodes once hydration has finished.
  // Check the header and the main content: streamed pages hydrate the main area a little later.
  await page.waitForFunction(() => ["header button", "main h1"].every((selector) => {
    const element = document.querySelector(selector);
    return Boolean(element) && Object.keys(element).some((key) => key.startsWith("__reactFiber"));
  }));
}

async function translatePage(page) {
  await waitForHydration(page);
  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.nodeValue.trim() && !node.parentElement.closest("script, style") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const outer = document.createElement("font");
      const inner = document.createElement("font");
      inner.textContent = node.nodeValue; // real translation also changes the words; the wrapping is what breaks React
      outer.append(inner);
      node.parentNode.replaceChild(outer, node);
    }
  });
}

// If translation lands before React has finished hydrating, React reports a recoverable mismatch
// (#418 / "Hydration failed") and re-renders that part on the client. The page keeps working, so that one
// warning is allowed; any other error, such as the removeChild crash, fails the test.
const recoverable = /Minified React error #418|Hydration failed/;

function collectErrors(page) {
  const errors = [];
  page.on("pageerror", (error) => { if (!recoverable.test(error.message)) errors.push(error.message); });
  return errors;
}

test("Explore keeps working after the page is machine-translated", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/technologies");
  await translatePage(page);

  await page.getByLabel(/Search tools/).fill("python");
  await page.getByRole("button", { name: /Search/ }).click();
  await expect(page).toHaveURL(/q=python/);
  await translatePage(page);
  await page.getByRole("navigation", { name: "Filter by role" }).getByRole("link", { name: /Server/ }).click();
  await expect(page).toHaveURL(/role=backend/);
  // Text that changes in place must not stay stuck on the old translated value.
  await expect(page.getByRole("status")).toHaveText("2 tools");
  await translatePage(page);
  await page.getByRole("button", { name: /Compare FastAPI/ }).click();
  await expect(page.getByRole("button", { name: /FastAPI/, pressed: true })).toHaveText(/Added/);
  await page.getByRole("button", { name: /Compare Django/ }).click();
  await translatePage(page);
  await page.getByRole("button", { name: "Remove Django from compare" }).click();
  await page.goBack();
  await page.goBack();
  await expect(page).toHaveURL(/\/technologies$/);
  expect(errors).toEqual([]);
});

test("Compare, Builder, Help me choose and Saved keep working after translation", async ({ page }) => {
  const errors = collectErrors(page);

  await page.goto("/compare?items=react");
  await translatePage(page);
  await page.getByLabel(/Add a tool/).fill("vue");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/items=react,vue/);
  await translatePage(page);
  await page.getByRole("link", { name: "Remove Vue" }).click();
  await expect(page).toHaveURL(/items=react$/);

  await page.goto("/builder?frontend=nextjs&ui=tailwindcss");
  await translatePage(page);
  await page.getByLabel(/UI styling/).selectOption("shadcn");
  await page.getByRole("button", { name: /Check my stack/ }).click();
  await expect(page).toHaveURL(/ui=shadcn/);
  await expect(page.getByText("Next.js + shadcn/ui")).toBeVisible();
  await expect(page.getByText("Next.js + Tailwind CSS")).toHaveCount(0);

  await page.goto("/recommend");
  await translatePage(page);
  await page.locator("input[value=webapp]").check();
  await page.locator("input[value=new]").check();
  await page.locator("input[value=any]").check();
  await page.getByRole("button", { name: /Show my stack/ }).click();
  await expect(page).toHaveURL(/type=webapp/);
  await translatePage(page);
  await page.locator("input[value=api]").check();
  await page.getByRole("button", { name: /Update suggestions/ }).click();
  await expect(page).toHaveURL(/type=api/);
  await expect(page.getByRole("heading", { level: 3 }).first()).toHaveText("Node.js REST API");

  await page.goto("/technologies/react");
  await translatePage(page);
  await page.getByRole("button", { name: "Save React" }).click();
  await expect(page.getByRole("button", { name: "Save React" })).toHaveText("Saved");
  await page.getByRole("button", { name: "Save React" }).click();
  await expect(page.getByRole("button", { name: "Save React" })).toHaveText("Save");
  await page.getByRole("button", { name: /Compare React/ }).click();
  await translatePage(page);
  await page.getByRole("button", { name: /Clear/ }).click();

  expect(errors).toEqual([]);
});
