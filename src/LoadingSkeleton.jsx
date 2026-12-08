import { IconBook, IconPencil } from './icons.jsx'
import { pagePath } from './paths.js'
import { link } from './router.js'

const widths = ['100%', '94%', '72%', '98%', '86%', '64%']

export function ArticleBodySkeleton() {
  return (
    <div
      className="content-skeleton article-body-skeleton"
      role="status"
      aria-label="Loading article"
    >
      <div className="skeleton-copy" aria-hidden="true">
        {widths.map((width, index) => (
          <span key={index} className="skeleton-line" style={{ width }} />
        ))}
        <span className="skeleton-gap" />
        {widths.slice(0, 4).map((width, index) => (
          <span key={index} className="skeleton-line" style={{ width }} />
        ))}
      </div>
    </div>
  )
}

export function ProfileBodySkeleton() {
  return (
    <div
      className="content-skeleton article-body-skeleton profile-body-skeleton"
      role="status"
      aria-label="Loading profile"
    >
      <div className="skeleton-copy" aria-hidden="true">
        <span className="skeleton-line profile-section-line" />
        {widths.slice(0, 3).map((width, index) => (
          <span key={index} className="skeleton-line" style={{ width }} />
        ))}
        <span className="skeleton-quote" />
        <span className="skeleton-line profile-section-line" />
        {widths.slice(0, 4).map((width, index) => (
          <span key={index} className="skeleton-line" style={{ width }} />
        ))}
      </div>
    </div>
  )
}

export function PostPageSkeleton({ post }) {
  return (
    <section className="post-page" aria-label="Blog post">
      <p className="post-back">
        <a {...link(pagePath('writing'))}>← all writing</a>
      </p>
      <div className="post-layout">
        <article className="readme post-article">
          <div className="readme-head">
            <IconPencil width={14} height={14} />
            <span>blog/{post.slug}.md</span>
          </div>
          <div className="readme-body">
            <div className="md-body post-heading">
              <h1>{post.title}</h1>
              <p className="article-meta">
                {post.date && <time dateTime={post.date}>{post.date}</time>}
                <span>{post.readingMinutes} min read</span>
              </p>
            </div>
            <ArticleBodySkeleton />
          </div>
        </article>
      </div>
    </section>
  )
}

export function SoulSkeleton({ info }) {
  return (
    <div className="post-layout">
      <article className="readme post-article">
        <div className="readme-head">
          <IconBook width={14} height={14} />
          <span>{info.file}</span>
        </div>
        <div className="readme-body">
          <div className="md-body post-heading">
            <h1>{info.title}</h1>
            <p className="hero-sub">{info.description}</p>
          </div>
          <ProfileBodySkeleton />
        </div>
      </article>
    </div>
  )
}

export function TimelineSkeleton() {
  return (
    <div
      className="content-skeleton timeline-skeleton"
      role="status"
      aria-label="Loading timeline"
    >
      <div className="sec-head tl-sec-head">
        <h2>Timeline</h2>
      </div>
      <div className="timeline-skeleton-controls" aria-hidden="true">
        <span className="skeleton-line" />
        <span className="skeleton-line" />
        <span className="skeleton-line" />
      </div>
      <div className="timeline-skeleton-items" aria-hidden="true">
        {[0, 1, 2].map((item) => (
          <div className="timeline-skeleton-item" key={item}>
            <span className="skeleton-line" />
            <span className="skeleton-line" />
            <span className="skeleton-line" />
          </div>
        ))}
      </div>
    </div>
  )
}
