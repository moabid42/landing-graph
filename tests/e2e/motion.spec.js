import { test, expect } from '@playwright/test'
import { url } from './site.js'
import { pagePath } from '../../src/paths.js'

test('page changes slide, while reduced motion changes pages immediately', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const native = document.startViewTransition.bind(document)
    window.routeTransitions = 0
    document.startViewTransition = (update) => {
      window.routeTransitions += 1
      return native(update)
    }
  })
  await page.goto(url())
  await expect(page.locator('#boot-screen')).toHaveCount(0)
  await page.locator(`.gh-tabs a[href="${pagePath('work')}"]`).click()
  await expect(page.locator('.section-page h1')).toHaveText('Projects')
  await expect.poll(() => page.evaluate(() => window.routeTransitions)).toBe(1)
  await expect(page.locator('.route-content')).toHaveCSS(
    'view-transition-name',
    'route-content'
  )

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goBack()
  await expect(page.locator('.hero h1')).toBeVisible()
  await expect.poll(() => page.evaluate(() => window.routeTransitions)).toBe(1)
})

test('rapid navigation settles on the most recent page', async ({ page }) => {
  await page.goto(url())
  await page.evaluate(
    ({ work, writing }) => {
      document.querySelector(`.gh-tabs a[href="${work}"]`).click()
      document.querySelector(`.gh-tabs a[href="${writing}"]`).click()
    },
    { work: pagePath('work'), writing: pagePath('writing') }
  )
  await expect(page).toHaveURL(url(pagePath('writing')))
  await expect(page.locator('h1')).toHaveText('Writing')
})
