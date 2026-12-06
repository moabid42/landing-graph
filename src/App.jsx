import {
  Fragment,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react'
import ProfileHighlights from './ProfileHighlights.jsx'
import HeroVisual from './HeroVisual.jsx'
import SectionNav from './SectionNav.jsx'
import Writing from './Writing.jsx'
import { Pinned, Research, Contact } from './ProfileSections.jsx'
import SectionPage from './SectionPage.jsx'
import { POSTS } from './blog/index.js'
import { applyMeta } from './seo/apply.js'
import { homePath, pagePath } from './paths.js'
import { link, useRoute } from './router.js'
import config from '../site.config.js'
import {
  IconBranch,
  IconFork,
  IconLinkedIn,
  IconBook,
  IconRepo,
  IconInfo,
  IconSun,
  IconMoon,
} from './icons.jsx'

const { identity, links, footer, note } = config

// Article navigation and reading controls are only needed on a post route.
const PostPage = lazy(() => import('./blog/PostPage.jsx'))

// Look a remote up by name. A name that is not in site.config.js returns
// null, and whatever renders it hides itself — deleting a link is enough.
const linkTo = (name) => links.find((l) => l.name === name)?.url ?? null

// Config strings may use `backticks` for inline code, the way markdown does,
// and a newline wherever the line should break.
const lines = (s, key) =>
  s.split('\n').map((line, i) => (
    <Fragment key={`${key}-${i}`}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ))

const ticks = (s) =>
  s
    .split(/`([^`]+)`/g)
    .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : lines(part, i)))

const MEDIUM_URL = linkTo('medium')
const GITHUB_URL = linkTo('github')
const LINKEDIN_URL = linkTo('linkedin')
const NOTE_URL = note ? linkTo(note.link) : null

function useTheme() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme') === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })
  useEffect(() => {
    if (theme === 'light')
      document.documentElement.setAttribute('data-theme', 'light')
    else document.documentElement.removeAttribute('data-theme')
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* private mode */
    }
  }, [theme])
  return [theme, setTheme]
}

export default function App() {
  const [theme, setTheme] = useTheme()
  const route = useRoute()
  const { slug, page, pathname, hash, scroll } = route
  const post = slug ? POSTS.find((p) => p.slug === slug) : null
  const fallbackSlide =
    route.navigated &&
    !document.startViewTransition &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // The README tab and the crumb go to the bare site root, the way a logo
  // does: no fragment left in the address bar afterwards.
  const home = () => link(homePath(), () => window.scrollTo(0, 0))

  // Title, description, canonical and the share card, per route. index.html
  // carries the same values statically for crawlers that never run scripts.
  useEffect(() => {
    applyMeta(post, page)
  }, [post, page])

  useLayoutEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      target?.scrollIntoView({ behavior: 'instant' })
    } else {
      window.scrollTo({
        left: scroll?.[0] ?? 0,
        top: scroll?.[1] ?? 0,
        behavior: 'instant',
      })
    }
  }, [pathname, hash, scroll])

  return (
    <>
      <a className="skip-link" href="#top">
        Skip to content
      </a>
      <header className="gh-header">
        <div className="gh-header-inner">
          <div className="crumb">
            <span className="avatar" aria-hidden="true">
              {identity.avatar}
            </span>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
              {identity.handle}
            </a>
            <span className="slash">/</span>
            <a {...home()} className="repo-name">
              {identity.repo}
            </a>
            <span className="vis-badge">Public</span>
          </div>
          <div className="gh-actions">
            {identity.source && (
              <a
                className="gh-btn header-fork"
                href={identity.source}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Fork this site on GitHub"
                title="Fork this site on GitHub"
              >
                <IconFork width={14} height={14} />
                <span className="header-action-label">Fork</span>
              </a>
            )}
            <button
              className="gh-btn header-theme"
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              title={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? (
                <IconSun width={14} height={14} />
              ) : (
                <IconMoon width={14} height={14} />
              )}
              <span className="header-action-label">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>
            {LINKEDIN_URL && (
              <a
                className="gh-btn header-connect"
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Visit LinkedIn profile"
                title="LinkedIn"
              >
                <IconLinkedIn className="header-action-icon" />
                <span className="header-action-label">
                  LinkedIn <span aria-hidden="true">↗</span>
                </span>
              </a>
            )}
          </div>
        </div>
        <SectionNav current={post ? 'writing' : page} />
      </header>

      <main id="top" tabIndex={-1}>
        <div
          key={pathname}
          className={`route-content${fallbackSlide ? ' route-enter' : ''}`}
        >
          {post ? (
            <Suspense
              fallback={
                <p className="post-page" role="status">
                  Loading article…
                </p>
              }
            >
              <PostPage key={post.slug} post={post} />
            </Suspense>
          ) : page ? (
            <SectionPage key={page} page={page} />
          ) : (
            <div className="home-page">
              {/* ---------- README hero ---------- */}
              <section className="hero" aria-label="Intro">
                <div className="readme">
                  <div className="readme-head">
                    <span className="hero-file">
                      <IconBook width={14} height={14} /> README.md
                    </span>
                    {identity.status && (
                      <p className="hero-status">
                        <span className="status">
                          <span className="dot" aria-hidden="true" />
                          {identity.status}
                        </span>
                        {identity.location && (
                          <span className="loc">{identity.location}</span>
                        )}
                      </p>
                    )}
                  </div>
                  <div className="readme-body hero-layout">
                    <div className="hero-copy">
                      <div className="hero-heading">
                        <h1>{identity.name}</h1>
                        {identity.jobTitle && (
                          <p className="hero-role">{identity.jobTitle}</p>
                        )}
                        {identity.status && (
                          <p className="hero-current-status">
                            <span className="dot" aria-hidden="true" />
                            {identity.status}
                          </p>
                        )}
                      </div>
                      <p className="hero-sub">{identity.tagline}</p>
                      {identity.blurb && (
                        <blockquote>{ticks(identity.blurb)}</blockquote>
                      )}
                      <div className="hero-cta">
                        <a
                          className="gh-btn primary"
                          {...link(pagePath('timeline'))}
                        >
                          <IconBranch width={16} height={16} /> View experience
                        </a>
                        <a className="gh-btn" href="#work">
                          <IconRepo width={16} height={16} /> Explore projects
                        </a>
                        <a
                          className="hero-email"
                          href={`mailto:${identity.email}`}
                        >
                          Email me <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                      {NOTE_URL && (
                        <aside className="gh-note">
                          <p className="note-head">
                            <IconInfo width={16} height={16} /> Note
                          </p>
                          <p className="note-body">{note.text}</p>
                          <a
                            className="note-link"
                            href={NOTE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {note.label} <span aria-hidden="true">↗</span>
                          </a>
                        </aside>
                      )}
                    </div>
                    <HeroVisual />
                  </div>
                </div>
              </section>

              <ProfileHighlights />

              <Pinned />

              {/* ---------- writing ---------- */}
              <Writing mediumUrl={MEDIUM_URL} />

              <Research />

              <Contact />
            </div>
          )}
        </div>
      </main>

      <footer>
        <span>{footer.text.replace('{year}', new Date().getFullYear())}</span>
        <span>{ticks(footer.note)}</span>
      </footer>
    </>
  )
}
