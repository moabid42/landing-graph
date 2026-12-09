import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { tagLabel } from './taxonomy.js'
import { facetOptions, filterContent } from './archive.js'
import { LANGUAGES, SEARCH_FACETS } from './searchQuery.js'
import { IconGlobe, IconTag } from './icons.jsx'
import ArchiveSort from './ArchiveSort.jsx'

const FILTER_ICONS = {
  domain: IconGlobe,
  topic: IconTag,
}

function SidebarGroup({ facet, items, filters, available }) {
  const [expanded, setExpanded] = useState(false)
  const { param, key, title, heading } = facet
  const FacetIcon = FILTER_ICONS[param]
  const candidates = filterContent(items, filters, param)
  const counts = new Map()
  for (const item of candidates)
    for (const value of item[key] || [])
      counts.set(value, (counts.get(value) || 0) + 1)
  const values = available[key]
  const totals = new Map()
  for (const item of items)
    for (const value of item[key] || [])
      totals.set(value, (totals.get(value) || 0) + 1)
  const ranked = [...values].sort(
    (a, b) =>
      (totals.get(b) || 0) - (totals.get(a) || 0) ||
      tagLabel(key, a).localeCompare(tagLabel(key, b))
  )
  const visible = expanded
    ? ranked
    : ranked.filter(
        (value, index) => index < 6 || filters.isSelected(param, value)
      )
  if (!values.length) return null
  return (
    <section className="archive-filter-group" aria-label={`${heading} filters`}>
      <h3>{heading}</h3>
      <ul>
        {visible.map((value) => {
          const selected = filters.isSelected(param, value)
          const count = counts.get(value) || 0
          return (
            <li key={value}>
              <button
                type="button"
                className="archive-filter-option"
                aria-label={`${title}: ${tagLabel(key, value)} ${count}`}
                aria-pressed={selected}
                disabled={!counts.has(value) && !selected}
                onClick={() => filters.setFacet(param, value)}
              >
                {param === 'language' ? (
                  <span
                    className="language-dot"
                    style={{ backgroundColor: LANGUAGES[value] }}
                    aria-hidden="true"
                  />
                ) : (
                  <FacetIcon className="filter-icon" />
                )}
                <span>{tagLabel(key, value)}</span>{' '}
                <span className="filter-count">{count}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {ranked.length > 6 && (
        <button
          className="archive-filter-more"
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'Show less' : `More ${heading.toLowerCase()}…`}
        </button>
      )}
    </section>
  )
}

function FacetGroups({ items, filters, available }) {
  return SEARCH_FACETS.map((facet) => (
    <SidebarGroup
      key={facet.param}
      facet={facet}
      items={items}
      filters={filters}
      available={available}
    />
  ))
}

function MobileFilterDialog({
  id,
  label,
  filters,
  items,
  available,
  matches,
  onClose,
}) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    const previousFocus = document.activeElement
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    dialog.showModal()
    return () => {
      dialog.close()
      document.documentElement.style.overflow = previousOverflow
      if (previousFocus?.isConnected)
        previousFocus.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 800px)')
    const closeOnDesktop = () => {
      if (desktop.matches) onClose()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [onClose])

  return createPortal(
    <dialog
      id={id}
      ref={dialogRef}
      className="archive-filter-dialog"
      aria-label={`${label} filters`}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="archive-filter-dialog-head">
        <strong>Filters</strong>
        <button
          type="button"
          className="gh-btn"
          onClick={onClose}
          aria-label="Close filters"
        >
          ×
        </button>
      </div>
      <div className="archive-filter-dialog-body">
        <FacetGroups items={items} filters={filters} available={available} />
      </div>
      <div className="archive-filter-dialog-foot">
        <button
          type="button"
          className="archive-filter-reset"
          onClick={filters.clear}
        >
          Clear all
        </button>
        <button type="button" className="gh-btn primary" onClick={onClose}>
          Show {matches} {matches === 1 ? 'result' : 'results'}
        </button>
      </div>
    </dialog>,
    document.body
  )
}

export default function ArchiveControls({
  label,
  filters,
  items,
  count,
  start = 1,
  total,
  matches = total,
  children,
  defaultSort = 'Recommended',
  enabled = true,
  facetsEnabled = true,
}) {
  const id = useId()
  const [mobileOpen, setMobileOpen] = useState(false)
  const available = facetOptions(items)
  const range = count > 0 ? `${start}–${start + count - 1}` : 0
  const hasFilters = Boolean(filters.query)
  if (!enabled) return children
  return (
    <div className={`archive-browser${facetsEnabled ? '' : ' no-facets'}`}>
      <div className="archive-query">
        <div className="archive-search-row">
          <label className="archive-search">
            <span className="sr-only">Search {label}</span>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
              <path
                d="m11.5 11.5 3 3M12.5 7A5.5 5.5 0 1 1 1.5 7a5.5 5.5 0 0 1 11 0Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            <input
              type="search"
              placeholder={`Search ${label}…`}
              value={filters.query}
              onChange={(event) => filters.setQuery(event.target.value)}
              spellCheck="false"
              autoComplete="off"
            />
          </label>
          {facetsEnabled && (
            <button
              className="gh-btn archive-mobile-toggle"
              type="button"
              aria-expanded={mobileOpen}
              aria-controls={mobileOpen ? id : undefined}
              onClick={() => setMobileOpen(true)}
            >
              Filters
              {filters.qualifiers.length > 0 &&
                ` (${filters.qualifiers.length})`}
            </button>
          )}
        </div>
        {filters.errors.length > 0 && (
          <p className="archive-search-error" role="alert">
            {filters.errors[0]}
          </p>
        )}
        {filters.qualifiers.length > 0 && (
          <div className="archive-active-filters" aria-label="Active filters">
            {filters.qualifiers.map((q, index) => (
              <button
                key={`${q.raw}-${index}`}
                type="button"
                aria-label={`Remove ${q.raw} filter`}
                onClick={() => filters.removeQualifier(q)}
              >
                {q.negative && '−'}
                {q.key}:{' '}
                {q.key === 'updated'
                  ? q.value
                  : tagLabel(
                      SEARCH_FACETS.find((f) => f.param === q.key)?.key,
                      q.value
                    )}{' '}
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {facetsEnabled && (
        <aside className="archive-sidebar" aria-label={`${label} filters`}>
          <FacetGroups items={items} filters={filters} available={available} />
        </aside>
      )}
      <div className="archive-results">
        <div className="archive-result-toolbar">
          <div>
            <strong className="archive-result-total">
              {matches} {matches === 1 ? 'result' : 'results'}
            </strong>
            <p className="archive-count" role="status">
              Showing {range} of {matches}
              {matches !== total && ` matches (${total} total)`}
            </p>
          </div>
          <ArchiveSort
            label={label}
            value={filters.sort}
            onChange={filters.setSort}
            defaultSort={defaultSort}
          />
          {hasFilters && (
            <button
              type="button"
              className="archive-clear"
              onClick={filters.clear}
            >
              Clear filters
            </button>
          )}
        </div>
        {children}
      </div>
      {facetsEnabled && mobileOpen && (
        <MobileFilterDialog
          id={id}
          label={label}
          filters={filters}
          items={items}
          available={available}
          matches={matches}
          onClose={() => setMobileOpen(false)}
        />
      )}
    </div>
  )
}
