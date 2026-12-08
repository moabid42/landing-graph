import { expect, test } from '@playwright/test'
import { url } from './site.js'
import { pagePath } from '../../src/paths.js'

test('shows the boot skeleton on first load and refresh until the app is ready', async ({
  page,
}) => {
  let release
  await page.route(/\/assets\/index-[^/]+\.js$/, async (route) => {
    await new Promise((resolve) => {
      release = resolve
    })
    await route.continue()
  })

  for (const [width, visit] of [
    [1440, () => page.goto(url(), { waitUntil: 'commit' })],
    [320, () => page.reload({ waitUntil: 'commit' })],
  ]) {
    await page.setViewportSize({ width, height: 900 })
    if (width === 320) await page.emulateMedia({ reducedMotion: 'reduce' })
    await visit()
    const shell = page.getByRole('status', { name: 'Loading page' })
    await expect(shell).toBeVisible()
    await expect(shell.locator('.boot-card')).toBeVisible()
    if (width === 320)
      await expect(shell.locator('.boot-block').first()).toHaveCSS(
        'animation-name',
        'none'
      )
    await expect(page.locator('.prerendered')).toBeHidden()
    await expect(page.locator('h1:visible')).toHaveCount(0)
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
      )
    ).toBeLessThanOrEqual(0)
    await expect.poll(() => typeof release).toBe('function')
    release()
    release = null
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(shell).toHaveCount(0)
  }
})

test('keeps an article skeleton visible while its body loads', async ({
  page,
  request,
}) => {
  const path = url('/blog/did-someone-say-memory/')
  const html = await (await request.get(path)).text()
  expect(html).toContain('class="boot-skeleton boot-article"')
  expect(await (await request.get(url(pagePath('timeline')))).text()).toContain(
    'class="boot-skeleton boot-page"'
  )

  let release
  await page.route(
    /\/assets\/did-someone-say-memory-[^/]+\.js$/,
    async (route) => {
      await new Promise((resolve) => {
        release = resolve
      })
      await route.continue()
    }
  )
  await page.goto(path, { waitUntil: 'commit' })
  const skeleton = page.getByRole('status', { name: 'Loading article' })
  await expect(skeleton).toBeVisible()
  await expect(skeleton.locator('.skeleton-line')).toHaveCount(10)
  await expect.poll(() => typeof release).toBe('function')
  release()
  await expect(skeleton).toHaveCount(0)
  await expect(page.locator('.post-body .md-body')).toBeVisible()
})
