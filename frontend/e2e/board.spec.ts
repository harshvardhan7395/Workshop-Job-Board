import { test, expect, Page } from '@playwright/test';

async function dragTo(page: Page, sourceSelector: string, targetSelector: string) {
  const source = page.locator(sourceSelector);
  const target = page.locator(targetSelector);

  const sourceBounds = await source.boundingBox();
  const targetBounds = await target.boundingBox();

  if (!sourceBounds || !targetBounds) throw new Error('Could not get bounding boxes');

  const startX = sourceBounds.x + sourceBounds.width / 2;
  const startY = sourceBounds.y + sourceBounds.height / 2;
  const endX = targetBounds.x + targetBounds.width / 2;
  const endY = targetBounds.y + targetBounds.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.waitForTimeout(100);
  // Move in steps to trigger CDK's pointer tracking
  const steps = 10;
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(
      startX + ((endX - startX) * i) / steps,
      startY + ((endY - startY) * i) / steps,
      { steps: 1 }
    );
  }
  await page.waitForTimeout(100);
  await page.mouse.up();
  await page.waitForTimeout(300);
}

test.describe('Workshop Job Board', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.waitForSelector('[data-testid="job-card"]');
    // Wait for all 9 jobs to be loaded
    await expect(page.locator('[data-testid="job-card"]')).toHaveCount(9);
  });

  test('should assign job to new technician via drag and drop', async ({ page }) => {
    // Verify initial state
    await expect(page.getByTestId('capacity-t1')).toContainText('3 jobs');
    await expect(page.getByTestId('capacity-t2')).toContainText('3 jobs');

    // Drag first job card from Anna's column to Ben's drop list
    await dragTo(
      page,
      '[data-testid="column-t1"] [data-testid="job-card"]:first-child',
      '[data-testid="column-t2"] .job-list'
    );

    // Assert optimistic update: Ben now has 4 jobs, Anna has 2
    await expect(page.getByTestId('capacity-t2')).toContainText('4 jobs');
    await expect(page.getByTestId('capacity-t1')).toContainText('2 jobs');

    // Assert the card count in each column
    await expect(page.locator('[data-testid="column-t2"] [data-testid="job-card"]')).toHaveCount(4);
    await expect(page.locator('[data-testid="column-t1"] [data-testid="job-card"]')).toHaveCount(2);
  });
});
