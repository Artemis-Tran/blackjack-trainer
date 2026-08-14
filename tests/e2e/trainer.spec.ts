import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const unexpectedErrors = new WeakMap<Page, string[]>();

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  unexpectedErrors.set(page, errors);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/blackjack-trainer/#/practice/scenario');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test.afterEach(({ page }) => {
  expect(unexpectedErrors.get(page) ?? []).toEqual([]);
});

test('practices a scenario and restores progress after reload', async ({
  page,
}) => {
  await page.getByRole('button', { name: /^Hit\b/ }).click();
  await expect(page.getByRole('status')).toContainText(/Correct|Correction/);
  await expect(page.getByRole('button', { name: /Continue/ })).toBeEnabled();

  await page.reload();
  await page.getByRole('link', { name: 'Training Progress' }).click();
  const scenarioPanel = page
    .getByRole('heading', { name: 'Scenario Practice' })
    .locator('..');
  await expect(
    scenarioPanel.getByRole('row', { name: /Overall 1 (0|100)%/ }),
  ).toBeVisible();
});

test('grades and retries an on-demand chart cell', async ({ page }) => {
  await page.getByRole('link', { name: 'Chart Practice' }).click();
  await page
    .getByRole('button', { name: 'Hard 16 against dealer 10, unanswered' })
    .click();
  await page.getByRole('button', { name: /^Surrender\b/ }).click();
  await expect(page.getByRole('status')).toContainText('Correct');

  await page
    .getByRole('button', { name: 'Hard 16 against dealer 10, correct' })
    .click();
  await expect(page.getByRole('button', { name: /^Hit\b/ })).toBeEnabled();
});

test('stages Table Rules and removes unavailable actions', async ({ page }) => {
  await page.getByRole('button', { name: 'Change Table Rules' }).click();
  await page.getByRole('checkbox', { name: 'Late surrender' }).uncheck();
  await page.getByRole('button', { name: 'Apply Table Rules' }).click();

  await expect(page.getByText(/No LS/).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /^Surrender\b/ })).toHaveCount(
    0,
  );
});

test('has no serious or critical automated accessibility violations', async ({
  page,
}) => {
  const scenarioResults = await new AxeBuilder({ page }).analyze();
  expect(
    scenarioResults.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);

  await page.getByRole('button', { name: 'Change Table Rules' }).click();
  const dialogResults = await new AxeBuilder({ page }).analyze();
  expect(
    dialogResults.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);
});

test('keeps page content within the viewport', async ({ page }) => {
  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);

  await page.getByRole('link', { name: 'Chart Practice' }).click();
  const chartDimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(chartDimensions.document).toBeLessThanOrEqual(
    chartDimensions.viewport,
  );
});
