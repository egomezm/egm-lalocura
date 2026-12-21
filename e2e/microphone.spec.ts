import { test, expect } from '@playwright/test'
import { createDetector, dbToMeter, thresholdDb } from '../src/audio/detector'

const limits = { loudMs: 3000, quietMs: 10000 }

test.describe('detector', () => {
  test('fires loud after sustained loud, then restarts the count', () => {
    const d = createDetector()
    let fired = 0
    for (let i = 0; i < 60; i++)
      if (d.tick(true, 100, limits) === 'loud') fired++
    expect(fired).toBe(2)
  })

  test('a quiet gap resets the loud count', () => {
    const d = createDetector()
    for (let i = 0; i < 25; i++) expect(d.tick(true, 100, limits)).toBeNull()
    d.tick(false, 100, limits)
    for (let i = 0; i < 25; i++) expect(d.tick(true, 100, limits)).toBeNull()
  })

  test('fires quiet after sustained quiet', () => {
    const d = createDetector()
    let ev = null
    for (let i = 0; i < 100; i++) ev = d.tick(false, 100, limits)
    expect(ev).toBe('quiet')
  })

  test('higher sensitivity means a lower threshold', () => {
    expect(thresholdDb(100)).toBeLessThan(thresholdDb(0))
    expect(dbToMeter(-70)).toBe(0)
    expect(dbToMeter(0)).toBe(1)
  })
})

test('shows listening meter with a (fake) microphone', async ({ page }) => {
  await page.goto('./#/presentation')
  await expect(
    page.getByRole('status', { name: 'Microphone listening' }),
  ).toBeVisible()
  await expect(page.getByTestId('mic-level')).toBeVisible()
})

test('shows a friendly notice when the microphone is blocked', async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () =>
      Promise.reject(new DOMException('no', 'NotAllowedError'))
  })
  await page.goto('./#/presentation')
  await expect(page.getByRole('status')).toContainText('Microphone blocked')
  await page.getByRole('button', { name: 'Raised Hand' }).click()
  await expect(page.getByTestId('percent').last()).toHaveText(/55%/)
})

test('sustained loud sound lowers the %', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const ctx = new AudioContext()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      gain.gain.value = 0.5
      const dest = ctx.createMediaStreamDestination()
      osc.connect(gain).connect(dest)
      osc.start()
      return dest.stream
    }
  })
  await page.goto('./#/settings')
  await page.getByLabel('Seconds of loud noise before the % drops').fill('1')
  await page.getByRole('link', { name: 'Back to menu' }).click()
  await page.getByRole('link', { name: 'Presentation' }).click()
  await expect(page.getByTestId('percent').last()).toHaveText(/45%/, {
    timeout: 8000,
  })
})

test('microphone can be turned off in settings', async ({ page }) => {
  await page.goto('./#/settings')
  await page.getByLabel(/Listen during Presentation/).uncheck()
  await page.getByRole('link', { name: 'Back to menu' }).click()
  await page.getByRole('link', { name: 'Presentation' }).click()
  await expect(page.getByRole('status')).toHaveCount(0)
})
