import { test, expect } from '@playwright/test'

test('classroom board gives feedback', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'La Locura' })).toBeVisible()
  const first = page.getByTestId('student-card').first()
  await first.getByRole('button', { name: /quiet/i }).click()
  await expect(first.getByTestId('score')).toHaveText('1')
})

test('deep link via hash route works', async ({ page }) => {
  await page.goto('./#/about')
  await expect(page.getByRole('heading', { name: 'About' })).toBeVisible()
})
