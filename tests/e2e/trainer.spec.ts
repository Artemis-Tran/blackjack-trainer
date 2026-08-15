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
  page.on('requestfailed', (request) => {
    if (request.url().includes('/blackjack-trainer/')) {
      errors.push(`Request failed: ${request.url()}`);
    }
  });
  page.on('response', (response) => {
    if (
      response.url().includes('/blackjack-trainer/') &&
      response.status() >= 400
    ) {
      errors.push(`Response ${response.status()}: ${response.url()}`);
    }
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

test('normalizes unknown routes and preserves browser history', async ({
  page,
}) => {
  await page.goto('/blackjack-trainer/');
  await expect(
    page.getByRole('heading', { name: 'Scenario Practice' }),
  ).toBeVisible();
  await expect(page).toHaveURL(/#\/practice\/scenario$/);

  await page.goto('/blackjack-trainer/#/not-a-route');
  await expect(
    page.getByRole('heading', { name: 'Scenario Practice' }),
  ).toBeVisible();
  await expect(page).toHaveURL(/#\/practice\/scenario$/);

  await page.getByRole('link', { name: 'Chart Practice' }).click();
  await page.getByRole('link', { name: 'Training Progress' }).click();
  await page.goBack();
  await expect(
    page.getByRole('heading', { name: 'Chart Practice' }),
  ).toBeVisible();
  await page.goForward();
  await expect(
    page.getByRole('heading', { name: 'Training Progress' }),
  ).toBeVisible();
});

test('switches between S17 and H17 reference charts', async ({ page }) => {
  await page.getByRole('link', { name: 'Reference Chart' }).click();
  await expect(
    page.getByRole('heading', { name: 'Reference Chart' }),
  ).toBeVisible();
  await expect(
    page.getByRole('cell', { name: 'Soft 18 against dealer 2: Stand' }),
  ).toContainText('S');

  await page.getByRole('radio', { name: 'H17' }).check();
  await expect(
    page.getByRole('cell', {
      name: 'Soft 18 against dealer 2: Double, otherwise stand',
    }),
  ).toContainText('D/S');
});

test('honors cancellation and confirmation for both clear operations', async ({
  page,
}) => {
  await page.getByRole('link', { name: 'Chart Practice' }).click();
  const cell = page.getByRole('button', {
    name: 'Hard 16 against dealer 10, unanswered',
  });
  await cell.click();
  await page.getByRole('button', { name: /^Surrender\b/ }).click();

  page.once('dialog', (dialog) => dialog.dismiss());
  await page.getByRole('button', { name: 'Clear chart' }).click();
  await expect(
    page.getByRole('button', {
      name: 'Hard 16 against dealer 10, correct',
    }),
  ).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Clear chart' }).click();
  await expect(cell).toBeVisible();

  await page.getByRole('link', { name: 'Training Progress' }).click();
  page.once('dialog', (dialog) => dialog.dismiss());
  await page
    .getByRole('button', { name: 'Clear all Training Progress' })
    .click();
  await expect(
    page.getByRole('row', { name: /Overall 1 100%/ }).first(),
  ).toBeVisible();

  page.once('dialog', (dialog) => dialog.accept());
  await page
    .getByRole('button', { name: 'Clear all Training Progress' })
    .click();
  await expect(
    page.getByRole('row', { name: /Overall 0 No data/ }).first(),
  ).toBeVisible();
});

test('persists reduced motion and recovers from malformed storage', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const systemTransitionSeconds = await page
    .getByRole('button', { name: /^Hit\b/ })
    .evaluate((button) =>
      Number.parseFloat(getComputedStyle(button).transitionDuration),
    );
  expect(systemTransitionSeconds).toBeLessThanOrEqual(0.001);

  const reduceMotion = page.getByRole('checkbox', { name: 'Reduce motion' });
  await reduceMotion.check();
  await page.reload();
  await expect(reduceMotion).toBeChecked();

  await page.evaluate(() =>
    localStorage.setItem('blackjack-trainer:v1', '{malformed'),
  );
  await page.reload();
  await expect(page.getByRole('alert')).toContainText(
    'Saved progress could not be read',
  );
  const warningResults = await new AxeBuilder({ page }).analyze();
  expect(
    warningResults.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);

  await page.getByRole('link', { name: 'Reference Chart' }).click();
  const referenceResults = await new AxeBuilder({ page }).analyze();
  expect(
    referenceResults.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);
});

test('continues practice when storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('blocked');
    };
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
  });
  await page.reload();

  await expect(page.getByRole('alert')).toContainText('cannot be saved');
  await page.getByRole('button', { name: /^Hit\b/ }).click();
  await expect(page.getByRole('status')).toContainText(/Correct|Correction/);
});

test('continues practice when a storage write fails', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error('quota');
    };
  });
  await page.reload();

  await page.getByRole('checkbox', { name: 'Reduce motion' }).check();
  await expect(page.getByRole('alert')).toContainText('cannot be saved');
  await page.getByRole('button', { name: /^Hit\b/ }).click();
  await expect(page.getByRole('status')).toContainText(/Correct|Correction/);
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

  await page.getByRole('button', { name: 'Cancel' }).click();
  await page.getByRole('link', { name: 'Chart Practice' }).click();
  await page
    .getByRole('button', { name: 'Hard 16 against dealer 10, unanswered' })
    .click();
  await page.getByRole('button', { name: /^Surrender\b/ }).click();
  const correctChartResults = await new AxeBuilder({ page }).analyze();
  expect(
    correctChartResults.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);

  await page
    .getByRole('button', { name: 'Hard 16 against dealer 10, correct' })
    .click();
  await page.getByRole('button', { name: /^Hit\b/ }).click();
  const incorrectChartResults = await new AxeBuilder({ page }).analyze();
  expect(
    incorrectChartResults.violations.filter((violation) =>
      ['serious', 'critical'].includes(violation.impact ?? ''),
    ),
  ).toEqual([]);

  await page.getByRole('link', { name: 'Training Progress' }).click();
  const progressResults = await new AxeBuilder({ page }).analyze();
  expect(
    progressResults.violations.filter((violation) =>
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

  await page.getByRole('link', { name: 'Reference Chart' }).click();
  const referenceDimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(referenceDimensions.document).toBeLessThanOrEqual(
    referenceDimensions.viewport,
  );
});
