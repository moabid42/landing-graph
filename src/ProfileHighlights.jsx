import config from '../site.config.js'
import { IconIssueOpen } from './icons.jsx'
import { SectionLink } from './ProfileSections.jsx'

const highlights = config.identity.highlights ?? []

export default function ProfileHighlights() {
  if (!highlights.length) return null

  return (
    // Retain the original homepage fragment for links shared to the timeline.
    <section
      id="timeline"
      className="profile-overview"
      aria-label="Profile highlights"
    >
      <div className="sec-head profile-overview-head">
        <h2>Highlights</h2>
        <SectionLink page="timeline">View full timeline</SectionLink>
      </div>
      <ul className="profile-highlights">
        {highlights.map(({ title, text }) => (
          <li key={title}>
            <IconIssueOpen
              className="profile-issue-icon"
              width={18}
              height={18}
            />
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
