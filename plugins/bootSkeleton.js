import { PAGES } from '../src/pages.js'
import { BASE, pageFromPath, slugFromPath } from '../src/paths.js'

const START = '<!--boot:start-->'
const END = '<!--boot:end-->'
const SHELL = new RegExp(`${START}[\\s\\S]*?${END}`)

const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const block = (name = '') => `<span class="boot-block ${name}"></span>`
const lines = (...names) => names.map(block).join('')

const header = (kind) => {
  const active = kind === 'post' ? 'writing' : kind
  const tabs = [
    'home',
    'soul',
    'timeline',
    'work',
    'writing',
    'research',
    'more',
  ]
  return `<div class="boot-header" aria-hidden="true">
    <div class="boot-header-inner">${block('crumb')}${block('control')}</div>
    <div class="boot-tabs">${tabs.map((tab) => `<span class="boot-tab${active === tab ? ' active' : ''}">${block('tab')}</span>`).join('')}</div>
  </div>`
}

const intro = () => `<div class="boot-intro boot-frame">
  <div class="boot-frame-head">${block('file')}</div>
  <div class="boot-intro-body">${lines('title', 'description', 'description medium', 'fact')}</div>
</div>`

const home = () => `<div class="boot-home">
  <div class="boot-hero boot-frame">
    <div class="boot-frame-head">${block('file')}</div>
    <div class="boot-hero-body">
      <div class="boot-stack">${lines('title', 'subtitle', 'description', 'description medium', 'description short')}
        <div class="boot-actions">${lines('button', 'button')}</div>
      </div>
      ${block('hero-visual')}
    </div>
  </div>
  <div class="boot-highlights">
    ${block('section-title')}
    <div class="boot-highlight-grid">${Array.from({ length: 4 }, () => `<div class="boot-highlight">${lines('small', 'medium')}</div>`).join('')}</div>
  </div>
</div>`

const filters = () => `<aside class="boot-filters">
  ${block('filter-title')}${lines('filter', 'filter', 'filter', 'filter')}
  ${block('filter-title')}${lines('filter', 'filter')}
</aside>`

const archive = (
  kind,
  items
) => `<div class="boot-archive boot-${kind}-archive">
  ${filters()}
  <div class="boot-results">
    ${block('search')}
    <div class="boot-result-head">${block('section-title')}${block('sort')}</div>
    ${items}
  </div>
</div>`

const projectCard = () => `<div class="boot-project-card boot-frame">
  ${lines('card-title', 'description', 'description medium', 'pill')}
</div>`

const work = () => `${intro()}
  <div class="boot-page-section">${block('section-title')}
    <div class="boot-project-grid">${projectCard()}${projectCard()}</div>
  </div>
  <div class="boot-page-section">${archive('work', `<div class="boot-project-list">${projectCard()}${projectCard()}</div>`)}</div>`

const timeline = () => `${intro()}
  <div class="boot-page-section boot-timeline">
    <div class="boot-result-head">${block('section-title')}${block('sort')}</div>
    <div class="boot-timeline-controls">${lines('chip', 'chip', 'chip', 'chip')}</div>
    <div class="boot-timeline-graph">
      ${[0, 1, 2].map(() => `<div class="boot-timeline-row"><span class="boot-node"></span><div class="boot-timeline-card boot-frame">${lines('small', 'card-title', 'description medium')}</div></div>`).join('')}
    </div>
  </div>`

const postRow = () => `<div class="boot-post-row">
  <span class="boot-node"></span>
  ${lines('small', 'card-title', 'description medium', 'small')}
</div>`

const writing = () => `${intro()}
  <div class="boot-page-section">${archive('writing', `<div class="boot-post-list">${postRow()}${postRow()}${postRow()}</div>`)}</div>`

const researchCard = () => `<div class="boot-research-item">
  ${block('small')}
  <div class="boot-frame boot-research-card">${lines('card-title', 'description', 'description medium', 'pill')}
    <div class="boot-card-footer">${block('small')}</div>
  </div>
</div>`

const research = () => `${intro()}
  <div class="boot-page-section">${archive('research', `<div class="boot-research-list">${researchCard()}${researchCard()}</div>`)}</div>`

const more = () => `${intro()}
  <div class="boot-page-section boot-contact">
    ${block('section-title')}
    <div class="boot-frame boot-remotes">
      <div class="boot-frame-head">${block('file')}</div>
      ${Array.from({ length: 5 }, () => `<div class="boot-remote-row">${lines('small', 'medium', 'small')}</div>`).join('')}
    </div>
    <div class="boot-contact-actions">${lines('button', 'chip', 'chip')}</div>
  </div>`

const article = (kind) => `<div class="boot-article-layout">
  <div class="boot-frame boot-article-card">
    <div class="boot-frame-head">${block('file')}</div>
    <div class="boot-article-body">
      ${lines('title', 'subtitle', 'pill')}
      <div class="boot-prose">${lines('description', 'description', 'description medium', 'description', 'description short')}
        ${kind === 'post' ? block('code') : block('quote')}
        ${lines('description', 'description medium', 'description')}
      </div>
    </div>
  </div>
  <aside class="boot-contents">${lines('filter-title', 'filter', 'filter', 'filter', 'filter')}</aside>
</div>`

const bodies = {
  home,
  work,
  timeline,
  writing,
  research,
  more,
  soul: () => article('soul'),
  post: () => article('post'),
}

export function bootKind(pathname) {
  if (slugFromPath(pathname)) return 'post'
  return pageFromPath(pathname) ?? 'home'
}

/** Vite rewrites nested dev routes to /index.html but retains the requested URL. */
export function requestedPath(context) {
  return new URL(
    context?.originalUrl ?? context?.path ?? BASE,
    'http://localhost'
  ).pathname
}

/** Replace the boot shell in a transformed HTML file with a route-specific shape. */
export function withBootSkeleton(html, kind = 'home') {
  const route = bodies[kind] ? kind : 'home'
  const label =
    route === 'post'
      ? 'article'
      : route === 'home'
        ? 'page'
        : `${PAGES[route].title} page`
  const shell = `${START}<div class="boot-skeleton" data-skeleton="${route}" role="status" aria-label="Loading ${esc(label)}">
    ${header(route)}
    <div class="boot-main" aria-hidden="true">${bodies[route]()}</div>
  </div>${END}`
  return SHELL.test(html) ? html.replace(SHELL, shell) : html
}
