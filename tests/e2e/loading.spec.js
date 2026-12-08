import { expect, test } from '@playwright/test'
import { url } from './site.js'
import { pagePath, postPath } from '../../src/paths.js'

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
    await expect(shell.locator('.boot-hero')).toBeVisible()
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

for (const [kind, path, shape] of [
  ['work', pagePath('work'), '.boot-project-grid'],
  ['timeline', pagePath('timeline'), '.boot-timeline-graph'],
  ['writing', pagePath('writing'), '.boot-post-list'],
  ['research', pagePath('research'), '.boot-research-list'],
  ['soul', pagePath('soul'), '.boot-prose .quote'],
  ['more', pagePath('more'), '.boot-remotes'],
  ['post', postPath('did-someone-say-memory'), '.boot-prose .code'],
]) {
  test(`${kind} has its own skeleton on first load and refresh`, async ({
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
      [1440, () => page.goto(path, { waitUntil: 'commit' })],
      [320, () => page.reload({ waitUntil: 'commit' })],
    ]) {
      await page.setViewportSize({ width, height: 900 })
      await visit()
      const shell = page.locator(`.boot-skeleton[data-skeleton="${kind}"]`)
      await expect(shell).toBeVisible()
      await expect(shell.locator(shape)).toBeVisible()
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
      await expect(shell).toHaveCount(0)
    }
  })
}

test('keeps an article skeleton visible while its body loads', async ({
  page,
  request,
}) => {
  const path = postPath('did-someone-say-memory')
  const html = await (await request.get(path)).text()
  expect(html).toContain('data-skeleton="post"')
  expect(await (await request.get(pagePath('timeline'))).text()).toContain(
    'data-skeleton="timeline"'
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

test('uses a profile-shaped skeleton for the deferred profile page', async ({
  page,
}) => {
  let release
  await page.route(/\/assets\/Soul-[^/]+\.js$/, async (route) => {
    await new Promise((resolve) => {
      release = resolve
    })
    await route.continue()
  })
  await page.goto(pagePath('soul'), { waitUntil: 'commit' })
  const skeleton = page.getByRole('status', { name: 'Loading profile' })
  await expect(skeleton).toBeVisible()
  await expect(skeleton.locator('.skeleton-quote')).toBeVisible()
  await expect.poll(() => typeof release).toBe('function')
  release()
  await expect(skeleton).toHaveCount(0)
  await expect(page.locator('.soul-content .md-body')).toBeVisible()
})
