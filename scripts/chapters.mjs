import { chromium } from 'playwright'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
await mkdir('.local', { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ reducedMotion: 'reduce' })
  p.on('pageerror', (e) => console.log(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 320))
  })
  await p.goto(process.env.BASE || 'http://127.0.0.1:5184/')
  await p.evaluate(() => document.fonts.ready)
  for (const [width, height, id] of [
    [1440, 900, 'd'],
    [390, 844, 'm'],
  ]) {
    await p.setViewportSize({ width, height })
    for (const [sel, space] of [
      ['#about', 40],
      ['.metrics', -30],
      ['#experience', 40],
      ['#recognition', 0],
      ['#contact', 0],
      ['#projects', 0],
      ['.track', -65],
    ]) {
      const name = id + sel.slice(1)
      await p.evaluate(
        ([sel, space]) => {
          scrollTo({
            top: document.querySelector(sel).getBoundingClientRect().top + scrollY + space,
            behavior: 'instant',
          })
        },
        [sel, space],
      )
      await p.waitForTimeout(300)
      const shot = await p.screenshot({ path: '.local/' + name + '-full.png' })
      await sharp(shot)
        .resize(width > 500 ? 850 : 290)
        .png()
        .toFile('.local/' + name + '.png')
      console.log(name, await p.locator(sel).evaluate((el) => [el.offsetHeight, el.offsetWidth]))
    }
  }
} finally {
  await b.close()
}
