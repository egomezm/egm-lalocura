import { test, expect } from '@playwright/test'
import { buildSlots, pickIndex, rotationFor } from '../src/randomizer/wheel'

const roster = ['Ana', 'Leo', 'Mia', 'Sam'].map((preferredName, i) => ({
  id: String(i + 1),
  preferredName,
}))

test.describe('wheel logic', () => {
  test('duck sections follow the setting, clamped to 0-5', () => {
    const count = (n: number) =>
      buildSlots(roster, new Set(), n).filter((s) => s.kind === 'duck').length
    expect([0, 1, 2, 3, 4, 5].map(count)).toEqual([0, 1, 2, 3, 4, 5])
    expect(count(9)).toBe(5)
    expect(count(-1)).toBe(0)
  })

  test('ducks are spread evenly and never land on picked students', () => {
    const slots = buildSlots(roster, new Set(['1']), 2)
    expect(slots.filter((s) => s.kind === 'duck')).toHaveLength(2)
    expect(slots).toHaveLength(6)
    expect(slots[0].kind).toBe('student')
    expect(slots[1].kind).toBe('duck')
    for (let r = 0; r < 1; r += 0.01) {
      const s = slots[pickIndex(slots, r)]
      expect(s.kind === 'student' && s.picked).toBe(false)
    }
  })

  test('nothing to pick when everyone has been picked and no ducks', () => {
    const slots = buildSlots(roster, new Set(['1', '2', '3', '4']), 0)
    expect(pickIndex(slots, 0.5)).toBe(-1)
  })

  test('rotation ends with the chosen slot under the pointer', () => {
    for (const [idx, current, jitter] of [
      [0, 0, 0],
      [5, 123, 0.4],
      [11, 1000, -0.5],
    ] as const) {
      const total = 12
      const r = rotationFor(idx, total, current, jitter)
      const seg = 360 / total
      const center = (idx + 0.5) * seg
      const off = (((center + r) % 360) + 360) % 360
      const dist = Math.min(off, 360 - off)
      expect(dist).toBeLessThanOrEqual(seg / 2)
      expect(r).toBeGreaterThan(current + 360 * 4)
    }
  })
})

async function seed(
  page: import('@playwright/test').Page,
  picked: string[] = [],
) {
  await page.addInitScript(
    ({ roster, picked }) => {
      const env = (value: unknown) =>
        JSON.stringify({ value, expires: Date.now() + 1e9 })
      sessionStorage.setItem(
        'lalocura.data.students',
        env(roster.map((r) => ({ ...r, extra: {} }))),
      )
      if (picked.length)
        sessionStorage.setItem('lalocura.data.picked', env(picked))
    },
    { roster, picked },
  )
}

test('asks for students when the roster is empty', async ({ page }) => {
  await page.goto('./#/randomizer')
  await expect(page.getByText('Add your students first.')).toBeVisible()
})

test('wheel shows students and the default of 1 duck section', async ({
  page,
}) => {
  await seed(page)
  await page.goto('./#/randomizer')
  await expect(page.getByTestId('slot-student')).toHaveCount(4)
  await expect(page.getByTestId('slot-duck')).toHaveCount(1)
})

test('spin reveals a student for 5 seconds, then resets and grays them out', async ({
  page,
}) => {
  await page.clock.install()
  await page.addInitScript(() => {
    Math.random = () => 0.1
  })
  await seed(page, ['1'])
  await page.goto('./#/randomizer')
  await expect(page.getByTestId('slot-student').first()).toHaveAttribute(
    'data-picked',
    'true',
  )

  await page.getByRole('button', { name: 'Spin' }).click()
  await expect(page.getByRole('button', { name: 'Spin' })).toBeDisabled()
  await page.clock.fastForward(4000)
  await expect(page.getByTestId('reveal')).toContainText('Leo')

  await page.clock.fastForward(5000)
  await expect(page.getByTestId('reveal')).toHaveCount(0)
  await expect(page.getByTestId('slot-student').nth(1)).toHaveAttribute(
    'data-picked',
    'true',
  )
  await expect(
    page.getByText('2 of 4 students left', { exact: false }),
  ).toBeVisible()
})

test('when everyone has had a turn, offers to start over', async ({ page }) => {
  await seed(page, ['1', '2', '3', '4'])
  await page.goto('./#/randomizer')
  await expect(page.getByText('Everyone has had a turn!')).toBeVisible()
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(page.getByRole('button', { name: 'Spin' })).toBeVisible()
})

test('duck spots can be changed in Settings', async ({ page }) => {
  await seed(page)
  await page.goto('./#/settings')
  await page.getByLabel('La Locura spots on the wheel').selectOption('5')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('link', { name: 'Back to menu' }).click()
  await page.getByRole('link', { name: 'Randomizer' }).click()
  await expect(page.getByTestId('slot-duck')).toHaveCount(5)
})

test('Try again closes the reveal right away and gives the turn to that student', async ({
  page,
}) => {
  await page.clock.install()
  await page.addInitScript(() => {
    Math.random = () => 0.1
  })
  await seed(page, ['1'])
  await page.goto('./#/randomizer')
  await page.getByRole('button', { name: 'Spin' }).click()
  await page.clock.fastForward(4000)
  await expect(page.getByTestId('reveal')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByTestId('reveal')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Spin' })).toBeEnabled()
  await expect(page.getByTestId('slot-student').nth(1)).toHaveAttribute(
    'data-picked',
    'true',
  )
  await page.clock.fastForward(6000)
  await expect(
    page.getByText('2 of 4 students left', { exact: false }),
  ).toBeVisible()
})
