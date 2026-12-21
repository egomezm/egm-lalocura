import { test, expect } from '@playwright/test'

test('buttons change La Locura %, timer advances, stop returns to hub', async ({
  page,
}) => {
  await page.clock.install()
  await page.goto('./#/presentation')
  const percent = page.getByTestId('percent').last()
  await expect(percent).toHaveText(/50%/)

  await page.getByRole('button', { name: 'Raised Hand' }).click()
  await expect(percent).toHaveText(/55%/)
  await expect(page.getByTestId('feedback-good')).toBeVisible()

  await page.getByRole('button', { name: 'Off Task' }).click()
  await page.getByRole('button', { name: 'Interrupting' }).click()
  await expect(percent).toHaveText(/45%/)
  await expect(page.getByTestId('feedback-bad')).toBeVisible()

  await page.clock.fastForward(5 * 60_000)
  await expect(page.getByRole('progressbar')).toHaveAttribute(
    'aria-valuenow',
    '50',
  )

  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page).toHaveURL(/#\/hub$/)
})

test('overlays grow with higher %', async ({ page }) => {
  await page.goto('./#/presentation')
  for (let i = 0; i < 6; i++)
    await page.getByRole('button', { name: 'Quiet Focus' }).click()
  await expect(page.getByTestId('percent').last()).toHaveText(/80%/)
  await expect(page.getByText('🏆')).toBeVisible()
})
