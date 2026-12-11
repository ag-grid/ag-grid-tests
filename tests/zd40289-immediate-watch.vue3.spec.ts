import { test, expect } from '@playwright/test';

test('rowData reactivity', async ({ page }) => {
  const errorLogs: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errorLogs.push(message.text());
    }
  });

  await page.goto('http://127.0.0.1:8085/vue3/zd40289-immediate-watch/dist/');

  // Every assertion is awaited: an un-awaited expect keeps polling after the test returns and
  // fails with "session closed" when the page is torn down underneath it.
  const cells = page.getByRole('gridcell');
  await expect(cells).toHaveCount(24);
  await expect(cells.nth(0)).toHaveText('Tesla');
  await expect(cells.nth(1)).toHaveText('Model Y');

  // The app's deep watch on the v-model rowData counts changes; rendering the grid must not trigger it.
  // Give a late change time to land, then check the counter. 'watch' is not an ARIA role, so select
  // the attribute directly rather than with getByRole.
  await page.waitForTimeout(500);
  await expect(page.locator('[role="watch"]')).toHaveText('0');

  expect(errorLogs).toEqual([]);
});
