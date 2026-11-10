const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
  const keys = ['homeM', 'questionsM', 'resultsM', 'emptyM', 'builderM', 'restoreM', 'menuM', 'homeD', 'resultsD', 'flow'];
  const captures = [];
  for (const key of keys) {
    const width = key.endsWith('D') ? 1280 : key === 'flow' ? 1800 : 375;
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}#${key}`);
    await page.evaluate(() => document.body.classList.add('capture'));
    await page.locator(`#${key}.active`).waitFor();
    const measurement = await page.locator(`#${key}`).evaluate(root => {
      const out = [];
      for (const element of root.querySelectorAll('*')) {
        const r = element.getBoundingClientRect();
        const p = root.getBoundingClientRect();
        if (r.right > p.right + 1 || r.left < p.left - 1) out.push(element.textContent.slice(0, 60));
      }
      return { width: root.offsetWidth, height: root.offsetHeight, horizontalOverflow: out };
    });
    await page.locator(`#${key}`).screenshot({ path: path.join(__dirname, `preview-${key}.png`) });
    captures.push({ key, ...measurement });
  }
  await page.goto(`${base}#homeM`);
  await page.locator('#homeM').getByRole('link', { name: 'Help me choose', exact: true }).click();
  await page.locator('#questionsM.active').waitFor();
  await page.locator('#questionsM').getByRole('link', { name: 'Review starting stacks' }).click();
  await page.locator('#resultsM.active').waitFor();
  await page.locator('#resultsM').getByRole('link', { name: 'Customize this stack' }).click();
  await page.locator('#builderM.active').waitFor();
  await page.locator('#builderM').getByRole('link', { name: 'Back to stack review' }).click();
  await page.locator('#resultsM').getByRole('link', { name: 'Edit project details' }).click();
  await page.locator('#questionsM.active').waitFor();
  const summaryPreserved = await page.locator('#questionsM').getByText('Web application', { exact: true }).count() === 1;
  await page.goto(`${base}#emptyM`);
  await page.locator('#emptyM').getByRole('link', { name: 'Explore tools', exact: true }).click();
  await page.locator('#flow.active').waitFor();
  await page.locator('#flow').getByRole('link', { name: 'Inspect restore issues' }).click();
  await page.locator('#restoreM.active').waitFor();
  const clipboardIsPlaceholder = await page.locator('#restoreM').getByRole('button', { name: 'Copy only restored choices' }).isDisabled();
  const evidence = {
    checkedOn: '2026-10-17', artifact: 'Isolated HTML preview, not a Figma export or application test',
    captures, errors, walkthrough: { homeQuestionsResultsBuilderAndBack: true, staticSummaryPreserved: summaryPreserved, insufficientDataToFlowToRestore: true, clipboardIsPlaceholder },
    limits: 'Static form values; no scoring, form editing, clipboard, persistence, responsive application, keyboard or assistive-technology certification.'
  };
  fs.writeFileSync(path.join(__dirname, 'preview-check.json'), JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
  await browser.close();
  if (errors.length || captures.some(c => c.horizontalOverflow.length)) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
