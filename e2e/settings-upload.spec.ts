import { test, expect } from '@playwright/test'
import writeExcelFile from 'write-excel-file/node'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const file = join(tmpdir(), 'lalocura-roster.xlsx')

test.beforeAll(async () => {
  const rows = [
    ['Student ID', 'First Name', 'Preferred Name', 'Grade'],
    ['1', 'Alejandra', 'Ale', '1'],
    ['2', 'Roberto', 'Beto', '1'],
    ['3', 'Sam', '', '1'],
  ].map((r) => r.map((value) => ({ value })))
  await writeExcelFile(rows).toFile(file)
})

test('upload detects Preferred Name and saves roster', async ({ page }) => {
  await page.goto('./#/upload')
  await page.getByLabel('Roster file').setInputFiles(file)
  await expect(page.getByLabel('Name column:')).toHaveValue('2')
  await expect(page.getByText('2 students: Ale, Beto')).toBeVisible()
  await page.getByRole('button', { name: 'Save roster' }).click()
  await expect(page.getByTestId('roster')).toContainText('Beto')
  await expect(
    page.getByTestId('roster').locator('th', { hasText: 'Preferred Name' }),
  ).toBeVisible()
  await expect(page.getByTestId('roster').locator('tbody tr')).toHaveCount(2)
  await page.getByRole('button', { name: 'Clear roster' }).click()
  await expect(page.getByText('No students yet.')).toBeVisible()
})

test('settings are kept for the session and are remembered on device by default', async ({
  page,
}) => {
  await page.goto('./#/settings')
  await page.getByLabel('Timer length (minutes)').fill('7')
  await page.getByLabel('Positive button 1').fill('Hand Up')
  await expect(page.getByRole('status')).toContainText('unsaved')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('status')).toContainText('Saved')
  await page.reload()
  await expect(page.getByLabel('Timer length (minutes)')).toHaveValue('7')
  await expect(page.getByLabel('Positive button 1')).toHaveValue('Hand Up')

  await expect(page.getByLabel(/Remember settings/)).toBeChecked()
  const stored = await page.evaluate(() =>
    localStorage.getItem('lalocura.data.settings'),
  )
  expect(stored).toContain('Hand Up')
  await page.getByLabel(/Remember settings/).uncheck()
  await page.getByRole('button', { name: 'Save' }).click()
  expect(
    await page.evaluate(() => localStorage.getItem('lalocura.data.settings')),
  ).toBeNull()
})

test('unsaved settings are not applied until Save is pressed', async ({
  page,
}) => {
  await page.goto('./#/settings')
  await page.getByLabel('Timer length (minutes)').fill('9')
  await page.getByRole('link', { name: 'Back to menu' }).click()
  await page.getByRole('link', { name: 'Settings' }).click()
  await expect(page.getByLabel('Timer length (minutes)')).toHaveValue('10')
})
