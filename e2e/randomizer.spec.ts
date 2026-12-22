import { test, expect } from '@playwright/test'
import {
  buildSlots,
  makeOrder,
  orderMatches,
  pickIndex,
  rotationFor,
} from '../src/randomizer/wheel'

const roster = ['Ana', 'Leo', 'Mia', 'Sam'].map((preferredName, i) => ({
  id: String(i + 1),
  preferredName,
}))

test.describe('wheel logic', () => {
  const ids = roster.map((r) => r.id)

  test('layout holds every student and exactly the chosen number of ducks', () => {
    for (const n of [0, 1, 2, 3, 4, 5]) {
      const order = makeOrder(ids, n)
      expect(order).toHaveLength(4 + n)
      expect(order.filter((id) => id.startsWith('duck-'))).toHaveLength(n)
      expect(orderMatches(order, ids, n)).toBe(true)
    }
    expect(
      makeOrder(ids, 9).filter((id) => id.startsWith('duck-')),
    ).toHaveLength(5)
    expect(makeOrder(ids, -1)).toHaveLength(4)
  })

  test('placement is random', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 40; i++) seen.add(makeOrder(ids, 3).join())
    expect(seen.size).toBeGreaterThan(10)
  })

  test('a stored layout is rejected when the roster or duck count changes', () => {
    const order = makeOrder(ids, 2)
    expect(orderMatches(order, ids, 3)).toBe(false)
    expect(orderMatches(order, ['1', '2', '3'], 2)).toBe(false)
  })

  test('a full round picks each student once and each La Locura once', () => {
    const order = makeOrder(ids, 3)
    const picked = new Set<string>()
    const log: string[] = []
    for (let i = 0; i < 50; i++) {
      const slots = buildSlots(roster, picked, order)
      if (slots.every((s) => s.kind !== 'student' || s.picked)) break
      const idx = pickIndex(slots, Math.random())
      expect(slots[idx].picked).toBe(false)
      picked.add(slots[idx].id)
      log.push(slots[idx].id)
    }
    expect(new Set(log).size).toBe(log.length)
    expect(ids.every((id) => picked.has(id))).toBe(true)
  })

  test('only available people and unused ducks can be picked', () => {
    const order = makeOrder(ids, 2)
    const picked = new Set(['1', '2', 'duck-1'])
    const slots = buildSlots(roster, picked, order)
    for (let r = 0; r < 1; r += 0.01) {
      const s = slots[pickIndex(slots, r)]
      expect(['3', '4', 'duck-2']).toContain(s.id)
    }
  })

  test('nothing to pick when everything has been picked', () => {
    const order = makeOrder(ids, 1)
    const slots = buildSlots(roster, new Set([...ids, 'duck-1']), order)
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

test('wheel shows only the students by default (0 La Locura)', async ({
  page,
}) => {
  await seed(page)
  await page.goto('./#/randomizer')
  await expect(page.getByTestId('slot-student')).toHaveCount(4)
  await expect(page.getByTestId('slot-duck')).toHaveCount(0)
})

test('spin reveals an available student for 5 seconds, then grays them out', async ({
  page,
}) => {
  await page.clock.install()
  await seed(page, ['1'])
  await page.goto('./#/randomizer')
  const pickedSlots = page.locator('[data-picked="true"]')
  await expect(pickedSlots).toHaveCount(1)

  await page.getByRole('button', { name: 'Spin' }).click()
  await expect(page.getByRole('button', { name: 'Spin' })).toBeDisabled()
  await page.clock.fastForward(4000)
  await expect(page.getByTestId('reveal')).toBeVisible()
  await expect(page.getByTestId('reveal')).not.toContainText('Ana')

  await page.clock.fastForward(5000)
  await expect(page.getByTestId('reveal')).toHaveCount(0)
  await expect(pickedSlots).toHaveCount(2)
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

test('Try again closes the reveal right away and counts that pick', async ({
  page,
}) => {
  await page.clock.install()
  await seed(page, ['1'])
  await page.goto('./#/randomizer')
  await page.getByRole('button', { name: 'Spin' }).click()
  await page.clock.fastForward(4000)
  await expect(page.getByTestId('reveal')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByTestId('reveal')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Spin' })).toBeEnabled()
  await expect(page.locator('[data-picked="true"]')).toHaveCount(2)
})

test('each La Locura appearance can only happen once', async ({ page }) => {
  await page.clock.install()
  await seed(page)
  await page.goto('./#/settings')
  await page.getByLabel('La Locura spots on the wheel').selectOption('2')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('link', { name: 'Back to menu' }).click()
  await page.getByRole('link', { name: 'Randomizer' }).click()
  await expect(page.getByTestId('slot-duck')).toHaveCount(2)

  let ducks = 0
  for (let i = 0; i < 6; i++) {
    const spin = page.getByRole('button', { name: 'Spin' })
    if (!(await spin.isVisible())) break
    await spin.click()
    await page.clock.fastForward(4000)
    if ((await page.getByTestId('reveal').innerText()).includes('La Locura'))
      ducks++
    await page.clock.fastForward(5000)
  }
  expect(ducks).toBeLessThanOrEqual(2)
  await expect(
    page.locator('[data-testid="slot-duck"][data-picked="true"]'),
  ).toHaveCount(ducks)
})

test('Activities mode lists defaults and lets you add and remove, saved on Save', async ({
  page,
}) => {
  await seed(page)
  await page.goto('./#/randomizer')
  await expect(page.getByLabel('Spin for')).toHaveCount(0)
  await page.getByRole('button', { name: 'Options' }).click()
  await expect(page.getByLabel('Spin for')).toHaveValue('students')
  await page.getByLabel('Spin for').selectOption('activities')
  await expect(page.getByTestId('slot-student')).toHaveCount(6)
  await expect(page.getByLabel('Activity 1', { exact: true })).toHaveValue(
    'Story Time',
  )

  await page.getByLabel('Remove activity 6').click()
  await page.getByRole('button', { name: 'Add activity after 5' }).click()
  await page.getByLabel('Activity 6', { exact: true }).fill('Art')
  await expect(page.getByTestId('slot-student')).toHaveCount(6)
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(
    page.getByTestId('slot-student').filter({ hasText: 'ART' }),
  ).toHaveCount(1)

  await page.reload()
  await page.getByRole('button', { name: 'Options' }).click()
  await expect(page.getByLabel('Spin for')).toHaveValue('activities')
  await expect(page.getByLabel('Activity 6', { exact: true })).toHaveValue(
    'Art',
  )
  await page.getByLabel('Spin for').selectOption('students')
  await expect(page.getByTestId('slot-student')).toHaveCount(4)
})

test('Options is collapsed by default and toggles', async ({ page }) => {
  await seed(page, ['1'])
  await page.goto('./#/randomizer')
  const header = page.getByRole('button', { name: 'Options' })
  await expect(header).toHaveAttribute('aria-expanded', 'false')
  await header.click()
  await expect(page.getByTestId('options-panel')).toBeVisible()
  await header.click()
  await expect(page.getByTestId('options-panel')).toHaveCount(0)
})

test('Reset picks sits next to Spin', async ({ page }) => {
  await seed(page, ['1'])
  await page.goto('./#/randomizer')
  await page.getByRole('button', { name: 'Reset picks' }).click()
  await expect(page.locator('[data-picked="true"]')).toHaveCount(0)
})
