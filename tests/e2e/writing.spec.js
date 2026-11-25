import { test, expect } from '@playwright/test'
import { POST_LINK, postPath, slugOf, url } from './site.js'
import { pagePath } from '../../src/paths.js'
import { readPosts } from '../../plugins/posts.js'

const published = readPosts('content/blog')
const featured = published.filter((post) => post.featured)

test.describe('the writing section', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(url())
  })

  test('shows only the three latest featured posts as compact log entries', async ({
    page,
  }) => {
    const posts = page.locator(POST_LINK)
    await expect(posts).toHaveCount(Math.min(3, featured.length))
    for (const [i, post] of featured.slice(0, 3).entries()) {
      await expect(posts.nth(i)).toHaveAttribute('href', postPath(post.slug))
      const row = page.locator('.post-row').nth(i)
      await expect(row.locator('.post-sha')).toHaveText(/^[a-f0-9]{7}$/)
      await expect(row.locator('.post-meta')).toContainText(/\d+ min read/)
      await expect(row.locator('time')).toHaveAttribute('datetime', post.date)
      if (post.summary) {
        await expect(row.locator('.post-summary')).toHaveText(post.summary)
      }
    }
    for (const post of published.filter((post) => !post.featured)) {
      await expect(
        page.locator(`.post-title[href="${postPath(post.slug)}"]`)
      ).toHaveCount(0)
    }
    await expect(page.locator('.pager')).toHaveCount(0)
  })

  test('opens all writing and preserves the list on reload and history navigation', async ({
    page,
  }) => {
    await page
      .getByRole('link', { name: 'View all writing', exact: true })
      .click()
    await expect(page).toHaveURL(url(pagePath('writing')))
    await expect(page.locator(POST_LINK)).toHaveCount(published.length)
    for (const post of published.filter((post) => !post.featured)) {
      await expect(
        page.getByRole('link', { name: post.title, exact: true })
      ).toBeVisible()
    }
    await expect(page.locator('.archive-count')).toHaveText(
      `Showing 1–${published.length} of ${published.length}`
    )
    await page.reload()
    await expect(page.locator(POST_LINK)).toHaveCount(published.length)
    await page.goBack()
    await expect(page.locator(POST_LINK)).toHaveCount(
      Math.min(3, featured.length)
    )
    await page.goForward()
    await expect(page.locator(POST_LINK)).toHaveCount(published.length)
    await page
      .locator('.page-intro')
      .getByRole('link', { name: '← README' })
      .click()
    await expect(page.locator(POST_LINK)).toHaveCount(
      Math.min(3, featured.length)
    )
  })

  test('returns from an older post to the full writing list', async ({
    page,
  }) => {
    await page
      .getByRole('link', { name: 'View all writing', exact: true })
      .click()
    await page.locator(POST_LINK).last().click()
    await page.getByRole('link', { name: '← all writing' }).click()
    await expect(page).toHaveURL(url(pagePath('writing')))
    await expect(page.locator(POST_LINK)).toHaveCount(published.length)
  })

  test('keeps the landing preview and full archive inside a narrow viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    for (const route of [url(), url(pagePath('writing'))]) {
      await page.goto(route)
      // Allow the space reserved for a classic scrollbar, but no overflow.
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth
          )
        )
        .toBeLessThanOrEqual(0)
      for (const row of await page.locator('.post-row').all()) {
        const bounds = await row.boundingBox()
        expect(bounds.x).toBeGreaterThanOrEqual(0)
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(320)
      }
    }
  })

  test('filters the archive by search and topic, and clears empty results', async ({
    page,
  }) => {
    await page.goto(url(pagePath('writing')))
    const search = page.getByRole('searchbox', { name: 'Search writing' })
    await search.fill('memory')
    await expect(page.locator('.post-row')).not.toHaveCount(0)
    const matches = await page.locator('.post-row').count()
    await expect(page.locator('.archive-count')).toHaveText(
      `Showing 1–${matches} of ${matches} matches (${published.length} total)`
    )
    for (const row of await page.locator('.post-row').all())
      await expect(row).toContainText(/memory/i)
    await search.fill('no-matching-post-12345')
    await expect(page.locator('.post-row')).toHaveCount(0)
    await expect(page.locator('.archive-count')).toHaveText(
      `Showing 0 of 0 matches (${published.length} total)`
    )
    await expect(page.getByText('No posts match these filters')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page.locator('.post-row')).toHaveCount(published.length)
    const topic = published[0].topics[0]
    await search.fill(`topic:${topic}`)
    await expect(page.locator('.post-row')).toHaveCount(
      published.filter((post) => post.topics.includes(topic)).length
    )
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page.locator('.post-row')).toHaveCount(published.length)
  })

  test('clears an unsupported bookmarked topic while preserving the article search', async ({
    page,
  }) => {
    await page.goto(url(`${pagePath('writing')}?q=memory&topic=unknown-topic`))
    await expect(
      page.getByRole('searchbox', { name: 'Search writing' })
    ).toHaveValue('memory')
    await expect(page.locator('.archive-active-filters')).toHaveCount(0)
    await expect(page.locator('.post-row')).not.toHaveCount(0)
    await expect(page).toHaveURL(url(`${pagePath('writing')}?q=memory`))
    await page.reload()
    await expect(page.locator('.post-row')).not.toHaveCount(0)
    await expect(page.locator('#work')).toHaveCount(0)
  })

  test('opens a post from its link and shows the body', async ({ page }) => {
    const first = page.locator(POST_LINK).first()
    const title = (await first.innerText()).trim()
    const slug = slugOf(await first.getAttribute('href'))

    await first.click()
    await expect(page).toHaveURL(new RegExp(`${postPath(slug)}$`))
    await expect(page.locator('h1')).toContainText(title)
    await expect(page).toHaveTitle(
      new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    )

    // the body arrives separately from the heading — wait it out and check
    // that prose actually rendered, not just the placeholder
    await expect(page.locator('.post-status')).toHaveCount(0)
    await expect(page.locator('.readme-body .md-body').last()).not.toBeEmpty()
  })

  test('restores search filters after reload and returning from a post', async ({
    page,
  }) => {
    await page.goto(url(pagePath('writing')))
    await page.getByRole('searchbox', { name: 'Search writing' }).fill('memory')
    await expect(page).toHaveURL(
      new RegExp(`${pagePath('writing')}\\?q=memory$`)
    )
    const count = await page.locator('.post-row').count()
    await page.reload()
    await expect(
      page.getByRole('searchbox', { name: 'Search writing' })
    ).toHaveValue('memory')
    await expect(page.locator('.post-row')).toHaveCount(count)
    await page.locator('.post-title').first().click()
    await expect(page.locator('.post-page')).toBeVisible()
    await page.goBack()
    await expect(
      page.getByRole('searchbox', { name: 'Search writing' })
    ).toHaveValue('memory')
    await expect(page.locator('.post-row')).toHaveCount(count)
    await page.getByRole('button', { name: 'Clear filters' }).click()
    await expect(page).toHaveURL(url(pagePath('writing')))
    await expect(page.locator('.post-row')).toHaveCount(published.length)
  })

  test('opens a post directly by url', async ({ page }) => {
    const slug = slugOf(
      await page.locator(POST_LINK).first().getAttribute('href')
    )

    await page.goto(postPath(slug))
    await expect(page.locator('h1')).not.toHaveCount(0)
    // The full graph belongs to the Timeline page, not to a post.
    await expect(page.locator('.tl-wrap')).toHaveCount(0)
  })

  test('goes back to the README from a post', async ({ page }) => {
    await page.locator(POST_LINK).first().click()
    await expect(page.locator('.tl-wrap')).toHaveCount(0)
    await page.goBack()
    await expect(page.locator('.profile-highlights')).toHaveCount(1)
  })

  test('falls back to the README for a slug that does not exist', async ({
    page,
  }) => {
    await page.goto(postPath('no-such-post'))
    await expect(page.locator('body')).not.toBeEmpty()
  })

  test('loads the reader on demand and builds the chapter menu after it arrives', async ({
    page,
  }) => {
    let postPageRequested = false
    page.on('request', (request) => {
      if (/\/assets\/PostPage-[^/]+\.js$/.test(request.url()))
        postPageRequested = true
    })
    let requested = false
    let release
    const held = new Promise((resolve) => (release = resolve))
    await page.route('**/assets/markdown-*.js', async (route) => {
      requested = true
      await held
      await route.continue()
    })

    try {
      await page.reload()
      await page.waitForLoadState('networkidle')
      expect(postPageRequested).toBe(false)
      expect(requested).toBe(false)
      await page.locator(POST_LINK).first().click()
      await expect.poll(() => postPageRequested).toBe(true)
      await expect.poll(() => requested).toBe(true)
      await expect(page.locator('.post-heading h1')).toBeVisible()
      await expect(page.locator('.post-status.loading')).toBeVisible()
    } finally {
      release()
    }

    await expect(page.locator('.post-status')).toHaveCount(0)
    const headings = page.locator('.post-body h2[id], .post-body h3[id]')
    await expect(headings).not.toHaveCount(0)
    await expect(page.locator('.post-contents a')).toHaveCount(
      await headings.count()
    )
  })

  // A post page is short until its body chunk lands: title, date, topics,
  // then the footer. If it is shorter than the window at that point, the
  // arriving body pushes the footer down — and on Linux and Windows it also
  // brings the scrollbar in, which takes real width and shifts every element
  // on screen at once. CI measured 0.83 CLS for that; macOS, whose scrollbars
  // float above the content, measured 0.065 and never showed it. So assert
  // the page already fills the window while the body is still in flight.
  test('a post fills the window before its body arrives', async ({ page }) => {
    const slug = slugOf(
      await page.locator(POST_LINK).first().getAttribute('href')
    )

    // Hold the body chunk open so the loading state is a place we can stand.
    let release
    const held = new Promise((r) => (release = r))
    await page.route(`**/assets/${slug}-*.js`, async (route) => {
      await held
      await route.continue()
    })

    await page.locator(POST_LINK).first().click()
    await expect(page.locator('.post-status.loading')).toBeVisible()

    const { scrollHeight, viewport } = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      viewport: window.innerHeight,
    }))
    expect(
      scrollHeight,
      'the page must not grow once the body lands'
    ).toBeGreaterThan(viewport)

    release()
    await expect(page.locator('.post-status')).toHaveCount(0)
  })

  // The site routed on '#/blog/<slug>' before it routed on paths, and those
  // links are published where they cannot be edited.
  test('still opens a post from an old hash link', async ({ page }) => {
    const slug = slugOf(
      await page.locator(POST_LINK).first().getAttribute('href')
    )

    await page.goto(`${url()}#/blog/${slug}`)
    await expect(page).toHaveURL(new RegExp(`${postPath(slug)}$`))
    await expect(page.locator('.tl-wrap')).toHaveCount(0)
    await expect(page.locator('h1')).not.toHaveCount(0)
  })
})
