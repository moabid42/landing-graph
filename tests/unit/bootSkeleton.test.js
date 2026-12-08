import { describe, expect, it } from 'vitest'
import {
  bootKind,
  requestedPath,
  withBootSkeleton,
} from '../../plugins/bootSkeleton.js'
import { pagePath, postPath } from '../../src/paths.js'

const template = '<div id="root"><!--boot:start--><!--boot:end--></div>'

describe('dev route skeletons', () => {
  it('uses the original URL when Vite rewrites a route to index.html', () => {
    for (const [path, kind, shape] of [
      [pagePath('work'), 'work', 'boot-project-grid'],
      [pagePath('timeline'), 'timeline', 'boot-timeline-graph'],
      [pagePath('writing'), 'writing', 'boot-post-list'],
      [pagePath('research'), 'research', 'boot-research-list'],
      [pagePath('soul'), 'soul', 'boot-prose'],
      [pagePath('more'), 'more', 'boot-remotes'],
      [postPath('did-someone-say-memory'), 'post', 'boot-article-body'],
    ]) {
      const request = requestedPath({
        path: '/index.html',
        originalUrl: `${path}?source=refresh`,
      })
      expect(bootKind(request)).toBe(kind)
      const html = withBootSkeleton(template, bootKind(request))
      expect(html).toContain(`data-skeleton="${kind}"`)
      expect(html).toContain(shape)
    }
  })
})
