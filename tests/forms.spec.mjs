import { test, expect } from '@playwright/test'

test('signed powers, dot notation and ambiguous input have visible interpretations', async ({ page }) => {
  await page.goto('/')
  const left = page.getByLabel('Left expression')
  const right = page.getByLabel('Right expression')
  await left.fill('−x^2')
  await right.fill('(−x)²')
  await expect(page.locator('.reading')).toHaveText('Read as −(x²) = (−x)²')
  await expect(page.locator('.feedback')).toContainText('This trial alone cannot prove an identity')
  await page.getByLabel('Trial x').fill('−2')
  await expect(page.locator('.numbers strong')).toHaveText(['−4','4'])
  await right.fill('x2')
  await expect(page.locator('.feedback')).toContainText('Right side · Column 2')
  await expect(page.locator('.feedback')).toContainText('Insert ×')
  await right.fill('−1·x²')
  await page.getByRole('button', {name:'View exact proof'}).click()
  await expect(page.getByRole('dialog')).toContainText('Every coefficient matches')
})

test('equivalent signed bases and hidden factor cancellations require a retry', async ({page}) => {
  await page.goto('/')
  const click = name => page.getByRole('button',{name,exact:true}).click()
  await click('Practice')
  const expansion = page.getByLabel('Your expansion')
  await expansion.fill('4(-x)^2+12x+9')
  await expansion.press('Enter')
  await expect(page.locator('.practice .patch-result')).toContainText('Equivalent, expand it next')
  await expect(page.locator('.practice .patch-result')).toContainText('base')
  await expansion.fill('4⋅x²+12x+9')
  await expansion.press('Enter')
  await click('Try the sign lesson')
  await page.getByLabel('Squared difference expansion').fill('x²-6x+9')
  await click('Check expansion')
  await page.getByLabel('First sign').selectOption('+')
  await page.getByLabel('Second sign').selectOption('-')
  await click('Check signs')
  await click('Factor a new expression')
  const factors = page.getByLabel('Your factors')
  await factors.fill('(x+x²−x²−5)(x+5)')
  await factors.press('Enter')
  await expect(page.locator('.practice .patch-result:visible')).toContainText('two simplified linear factors')
  await factors.fill('(x+5)·(x−5)')
  await factors.press('Enter')
  await expect(page.locator('.practice .patch-result:visible')).toContainText('Correct factorisation')
})

test('opening practice cannot take focus back after the first input is selected', async ({ page }) => {
  await page.goto('/')
  // Focus the answer immediately on insertion, before the first paint.
  const focused = await page.evaluate(async () => {
    const answer = await new Promise(resolve => {
      const observer = new MutationObserver(() => {
        const input = document.querySelector('input[aria-label="Your expansion"]')
        if (!input) return
        observer.disconnect()
        input.focus()
        resolve(input)
      })
      observer.observe(document.body, { childList: true, subtree: true })
      document.querySelector('.practice-link').click()
    })
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return document.activeElement === answer
  })
  expect(focused).toBe(true)
})
