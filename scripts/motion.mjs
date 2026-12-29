import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
await mkdir('.local', { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
try {
  const c = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' })
  const p = await c.newPage()
  p.setDefaultTimeout(12000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()])
  })
  await p.goto(process.env.BASE || 'http://127.0.0.1:5184/')
  await p.evaluate(() => document.fonts.ready)
  await p.waitForSelector('#nodes button')
  const jump = (sel) =>
    p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel)
  async function sample(sel) {
    return p.locator(sel).evaluateAll((list) =>
      list.map((canvas) => {
        const c = canvas.getContext('2d'),
          data = c.getImageData(0, 0, canvas.width, canvas.height).data
        let sum = 0
        for (let j = 3; j < data.length; j += 76)
          sum = (31 * sum + data[j] + data[j - 1] + data[j - 2] + data[j - 3]) >>> 0
        return sum
      }),
    )
  }
  for (const selector of ['#network', '#debris', '.stone canvas', '#signals', '.works canvas']) {
    await jump(selector)
    await p.waitForTimeout(450)
    const a = await sample(selector)
    await p.waitForTimeout(460)
    const after = await sample(selector)
    console.log(
      'animated',
      selector,
      after.map((n, i) => n !== a[i]),
    )
    assert.ok(a.length && after.every((n, i) => n !== a[i]))
  }
  await p.locator('.motion-small').click()
  await p.waitForTimeout(350)
  const frozen = await sample('.works canvas')
  await p.waitForTimeout(430)
  assert.deepEqual(await sample('.works canvas'), frozen)
  await p.locator('.motion-small').click()
  await jump('#play')
  await p.locator('#play').click()
  assert.ok(await p.getByRole('heading', { name: 'Bishop Heber College' }).isVisible())
  await p.getByRole('heading', { name: 'AIT Resource India' }).waitFor()
  await p.getByRole('heading', { name: 'Cognizant' }).waitFor()
  assert.equal(await p.locator('#play').getAttribute('aria-pressed'), 'false')
  await p.locator('.gate').first().press('Enter')
  assert.ok(await p.getByRole('heading', { name: 'Bishop Heber College' }).isVisible())
  await p.locator('.forward').click()
  assert.equal(await p.locator('.gate[aria-pressed=true]').getAttribute('data-era'), '1')
  await p.locator('.years button').last().click()
  assert.equal(await p.locator('.gate[aria-pressed=true]').getAttribute('data-era'), '2')
  await p.setViewportSize({ width: 390, height: 844 })
  await jump('.gates')
  for (const idx of [0, 1, 2]) {
    await p.locator('.gate').nth(idx).click()
    assert.equal(await p.locator('.years [aria-pressed=true]').getAttribute('data-era'), String(idx))
  }
  assert.deepEqual(errors, [])
  console.log('Motion and navigation passed')
} finally {
  await b.close()
}
