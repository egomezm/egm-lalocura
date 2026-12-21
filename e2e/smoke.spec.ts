import { test, expect } from '@playwright/test'

test('landing leads to hub with all sections and percent', async ({ page }) => {
  await page.goto('./')
  await expect(
    page.getByRole('heading', { name: 'Welcome to La Locura' }),
  ).toBeVisible()
  await page.getByRole('link', { name: /let's go/i }).click()
  for (const name of ['Presentation', 'Randomizer', 'Students', 'Settings']) {
    await expect(page.getByRole('link', { name })).toBeVisible()
  }
  await expect(page.getByTestId('percent')).toHaveText(/50%/)
})

test('hash deep link works', async ({ page }) => {
  await page.goto('./#/randomizer')
  await expect(page.getByRole('heading', { name: 'Randomizer' })).toBeVisible()
})
