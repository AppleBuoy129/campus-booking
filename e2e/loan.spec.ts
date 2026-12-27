import { expect, test } from '@playwright/test';

test('student1 logs in, creates a loan and sees it in the list', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel('Username').fill('student1');
  await page.getByLabel('Password').fill('pass1234');
  await page.getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  // A date far enough out to be unique per run, so the check finds this run's loan.
  const due = new Date(Date.now() + (30 + Math.floor(Math.random() * 300)) * 86_400_000).toISOString().slice(0, 10);
  await page.getByLabel('Equipment').selectOption('3');
  await page.getByLabel('Quantity').fill('1');
  await page.getByLabel('Due date').fill(due);
  await page.getByRole('button', { name: 'Request loan' }).click();

  const row = page.getByTestId('loan-list').getByRole('listitem').filter({ hasText: due });
  await expect(row.first()).toContainText('requested'); // saved, not just the optimistic "saving…" row
  await page.reload();
  await expect(row.first()).toContainText('Digital Multimeter');
});
