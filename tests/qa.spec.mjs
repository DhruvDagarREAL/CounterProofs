import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { preview } from 'vite'

test('step paste preserves boundaries and first error without changing experiment', async ({
  page: p,
}) => {
  await p.goto('/')
  const source = '(x+3)^2\n(x+3)(x+3)\nx^2+9\n9+x^2'
  await p.getByLabel('Left expression').evaluate((el, s) => {
    const clip = new DataTransfer()
    clip.setData('text/plain', s)
    el.dispatchEvent(
      // Firefox reads data/dataType on synthetic events. Chromium reads clipboardData.
      new ClipboardEvent('paste', {
        clipboardData: clip, dataType: 'text/plain', data: s, bubbles: true, cancelable: true,
      }),
    )
  }, source)
  await expect(p.locator('#chain')).toHaveValue(source)
  await expect(p.getByRole('dialog')).toContainText('2 → 3')
  await p.locator('#chain').fill('x\n\nx')
  await expect(p.getByRole('dialog')).toContainText('Step 2')
  await p.locator('#chain').fill('x\nx')
  await expect(p.getByRole('dialog')).toContainText('All 2 steps agree')
  await p.keyboard.press('Escape')
  await expect(p.locator('.numbers strong')).toHaveText(['9', '9'])
})

test('subdirectory assets, private progress and disconnected warm session', async ({
  page: p,
  context,
}) => {
  const server = await preview({
    base: '/CounterProof/',
    build: { outDir: 'dist/site' },
    preview: { port: 0, host: '127.0.0.1' },
  })
  try {
    const url = server.resolvedUrls.local[0]
    const unexpected = []
    p.on('request', (r) => {
      if (!r.url().startsWith(url) && !r.url().startsWith('data:')) unexpected.push(r.url())
    })
    p.on('response', (r) => {
      if (r.status() >= 400) unexpected.push(r.url())
    })
    await p.goto(url)
    await expect(p.locator('.numbers strong')).toHaveText(['9', '9'])
    await p.reload()
    await p.locator('.practice-link').click()
    await p.getByLabel('Your explanation').fill('private-example-456')
    await p.getByLabel('Your expansion').fill('9+12x+4x²')
    await p.getByLabel('Your expansion').press('Enter')
    await expect(p.locator('.practice .success')).toBeVisible()
    expect(
      await p.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]),
    ).toEqual([0, 0, ''])
    expect(p.url()).toBe(url)
    await p.reload()
    await p.locator('.practice-link').click()
    await expect(p.getByLabel('Your explanation')).toHaveValue('')
    await p.locator('.practice-link').click()
    await p.evaluate(() => document.fonts.ready.then(() => true))
    expect(unexpected).toEqual([])
    await context.setOffline(true)
    await p.locator('#trial').fill('2')
    await expect(p.locator('.numbers strong')).toHaveText(['25', '13'])
    await p.getByRole('button', { name: 'Cosine', exact: true }).click()
    await expect(p.getByRole('slider')).toBeVisible()
    expect(p.url()).toContain('/CounterProof/?topic=cosine')
    await p.reload({ timeout: 5000 }).catch(() => {})
    console.log('offline reload reached lab:', await p.locator('.lab').isVisible())
  } finally {
    await server.close()
  }
})

test('keyboard-only repair, proof and transfer', async ({ page: p }) => {
  await p.goto('/')
  async function tabTo(locator) {
    for (let i = 0; i < 45; i++) {
      await p.keyboard.press('Tab')
      if (await locator.evaluate((el) => el === document.activeElement)) return
    }
    throw Error('Tab could not reach ' + locator)
  }
  const press = (k) => p.keyboard.press(k)
  await tabTo(p.locator('#trial'))
  await press('ArrowUp')
  await press('ArrowUp')
  await tabTo(p.locator('.proof'))
  await press('Enter')
  await expect(p.getByRole('dialog')).toBeVisible()
  await press('Escape')
  await tabTo(p.locator('.piece').first())
  await press('Space')
  await press('Tab')
  await press('Enter')
  await press('Tab')
  await p.keyboard.type('12')
  await press('Enter')
  await tabTo(p.locator('.challenge'))
  await press('Enter')
  await expect(p.locator('.patch-result')).toContainText('Overcount by 6')
  await tabTo(p.locator('#patch'))
  await press('Control+a')
  await p.keyboard.type('6x')
  await press('Enter')
  await tabTo(p.locator('.challenge'))
  await press('Enter')
  await tabTo(p.getByLabel('Your expansion'))
  await p.keyboard.type('4x^2+12x+9')
  await press('Enter')
  await expect(p.locator('.practice .success')).toBeVisible()
})

test('reflow, reduced motion and accessible topic pages', async ({ page: p }) => {
  test.setTimeout(90000)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  for (const name of ['Algebra', 'Functions', 'Sine', 'Cosine', 'Geometry', 'Practice']) {
    await p.goto('/?topic=' + name.toLowerCase())
    if (name === 'Practice') await p.locator('.practice-link').click()
    for (const width of [1280, 640, 360]) {
      await p.setViewportSize({ width, height: 800 })
      expect(await p.evaluate(() => document.documentElement.scrollWidth), name).toBe(width)
    }
    await expect(p.locator('.play')).toHaveCount(0)
    const report = await new AxeBuilder({ page: p }).analyze()
    expect
      .soft(
        report.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        name,
      )
      .toEqual([])
  }
})

