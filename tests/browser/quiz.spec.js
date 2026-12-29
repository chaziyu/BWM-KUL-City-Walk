import { test, expect } from '@playwright/test';
test('optional quiz gives feedback without marking the site visited', async ({ page }) => {
  await page.goto('/#/site/1');
  await expect(page.locator('#siteModalTitle')).toHaveText('Bangunan Sultan Abdul Samad');
  const quiz = page.locator('#siteModalQuizArea');
  await expect(quiz).not.toHaveAttribute('open', '');
  await quiz.locator('summary').click();
  await expect(quiz.locator('.quiz-option')).toHaveCount(3);
  await quiz.getByRole('button', { name: 'Supporting street lamps' }).click();
  await expect(quiz.getByRole('status')).toContainText('Not quite');
  await quiz.getByRole('button', { name: 'Tethering horses' }).click();
  await expect(quiz.getByRole('status')).toContainText('Correct!');
  await expect(page.locator('#siteModalCheckInBtn')).toHaveAttribute('aria-pressed', 'false');
  await quiz.getByRole('button', { name: 'Try again' }).click();
  await expect(quiz.getByRole('status')).toBeEmpty();
  await page.reload();
  await expect(page.locator('#siteModalQuizArea')).not.toHaveAttribute('open', '');
});
