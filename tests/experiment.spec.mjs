import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})
function controls(page) {
  const button = (name) => page.getByRole('button', { name, exact: true })
  return {
    button,
    x: page.getByLabel('Trial x'),
    left: page.getByLabel('Left expression'),
    right: page.getByLabel('Right expression'),
    values: page.locator('.numbers strong'),
    pins: page.locator('.saved'),
  }
}

test('lucky match, prediction, pinned failure and replacement', async ({ page }) => {
  const { button, x, values, pins } = controls(page)
  await expect(values).toHaveText(['9', '9'])
  await expect(button('Find a value for me')).toBeDisabled()
  await button('Always true').click()
  await button('Pin trial').click()
  await x.fill('2')
  await expect(values).toHaveText(['25', '13'])
  await button('Pin trial').click()
  await expect(pins).toHaveCount(2)
  await expect(pins.first()).toContainText('9 = 9')
  await expect(pins.last()).toContainText('25 ≠ 13')
  await x.fill('-2')
  await expect(values).toHaveText(['1', '13'])
  await button('Replace oldest').click()
  await expect(pins.first()).toContainText('25 ≠ 13')
  await button('Unpin x = -2').click()
  await expect(pins).toHaveCount(1)
  await button('View exact proof').click()
  await expect(page.getByRole('dialog')).toContainText('Not true for every real x')
  await expect(page.locator('tbody tr').nth(1).locator('td')).toHaveText(['6', '0', '6'])
})

test('assisted witness, edits, required new coefficient and reset', async ({ page }) => {
  const { button, x, left, right, values, pins } = controls(page)
  await button('Unsure').click()
  await button('Increase x').click()
  await button('Increase x').click()
  await button('Find a value for me').click()
  await expect(x).toHaveValue('1')
  await expect(values).toHaveText(['16', '10'])
  await button('Pin trial').click()
  await expect(pins).toContainText('Assisted')
  await left.fill('(x+5)²')
  await expect(pins).toHaveCount(0)
  await expect(button('Unsure')).toHaveAttribute('aria-pressed', 'false')
  await expect(button('Find a value for me')).toBeDisabled()
  await right.fill('x²+25')
  await x.fill('2')
  await expect(values).toHaveText(['49', '29'])
  await expect(page.getByText('Left − right = 20')).toBeVisible()
  await button('Reset').click()
  await expect(x).toHaveValue('0')
  await expect(values).toHaveText(['9', '9'])
  await expect(left).toHaveValue('(x + 3)²')
})

test('verified expression offers proof instead of witness and restores keyboard focus', async ({
  page,
}) => {
  const { button, x, right } = controls(page)
  await right.fill('x^2+6x+9')
  await x.press('ArrowUp')
  await expect(x).toHaveValue('1')
  const proof = button('See why every value matches')
  await proof.press('Enter')
  await expect(page.getByRole('dialog')).toContainText('True for every real x')
  await expect(page.locator('tbody tr').nth(1).locator('td')).toHaveText(['6', '6', '0'])
  await page.keyboard.press('Escape')
  await expect(proof).toBeFocused()
})

test('invalid drafts and range boundaries recover without stale results', async ({ page }) => {
  const { button, x, right, values } = controls(page)
  for (const text of ['', 'x/', 'x^5', '9=x', 'x++']) {
    await right.fill(text)
    await expect(values).toHaveCount(0)
    await expect(right).toHaveValue(text)
    await expect(button('View exact proof')).toBeDisabled()
  }
  await right.fill('x²+9')
  for (const text of ['', '-', '0.5', '-21', '21', '1e1']) {
    await x.fill(text)
    await expect(values).toHaveCount(0)
    await expect(button('Pin trial')).toBeDisabled()
  }
  await x.fill('-20')
  await expect(button('Decrease x')).toBeDisabled()
  await x.fill('20')
  await expect(button('Increase x')).toBeDisabled()
  await expect(values).toHaveText(['529', '409'])
})

test('360px keyboard trial and proof', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  const { button, x, values } = controls(page)
  await x.focus()
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowUp')
  await expect(values).toHaveText(['25', '13'])
  await page.keyboard.press('Tab')
  await expect(button('Increase x')).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(button('Pinned')).toBeVisible()
  await button('View exact proof').click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).not.toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})
