import { useEffect, useState } from 'react'
import { mergedRecord } from '../data.js'
import { External, MergeSymbol } from './links.jsx'
import './contribution-explorer.css'

// Every merged upstream pull request, newest first and grouped by month.
// Filters only hide rows, so the whole record stays in the prerendered HTML.
const KINDS = [
  { id: 'all', label: 'All' },
  { id: 'Bug fix', label: 'Bug fixes' },
  { id: 'Security', label: 'Security' },
  { id: 'Feature', label: 'Features' },
  { id: 'Docs and CI', label: 'Docs and CI' },
]
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
// Fixed month names keep the server and browser output identical.
const shortDate = iso => { const [year, month, day] = iso.slice(0, 10).split('-'); return `${Number(day)} ${MONTHS[month - 1].slice(0, 3)} ${year}` }
const monthLabel = key => { const [year, month] = key.split('-'); return `${MONTHS[month - 1]} ${year}` }
const plural = (count, word) => count === 1 ? word : `${word}s`

const entries = mergedRecord.newestFirst
const months = [...new Set(entries.map(entry => entry.mergedAt.slice(0, 7)))]
const caseStudies = { 'dlt-hub/dlt#4739': './case-studies/dlt-adbc-parquet-memory/' }

function Row({ entry }) {
  const caseStudy = caseStudies[`${entry.repo}${entry.num}`]
  return (
    <details className="cx-item" id={entry.anchor}>
      <summary>
        <span className="cx-project"><MergeSymbol /><strong>{entry.repo.split('/')[1]}</strong><span className="cx-num">{entry.num}</span></span>
        <span className="cx-line">{entry.summary || entry.note}</span>
        <span className="cx-tags">{entry.kind && <span>{entry.kind}</span>}{entry.release ? <span className="cx-shipped">Released</span> : <span>Merged</span>}</span>
        <time className="cx-date" dateTime={entry.mergedAt.slice(0, 10)}>{shortDate(entry.mergedAt)}</time>
        <span className="cx-plus" aria-hidden="true">+</span>
      </summary>
      <div className="cx-body">
        {entry.problem
          ? <ol className="cx-steps">
              <li><span>The problem</span><p>{entry.problem}</p></li>
              <li><span>What changed</span><p>{entry.change}</p></li>
              <li><span>The result</span><p>{entry.result}</p></li>
            </ol>
          : <p className="cx-note">{entry.note}</p>}
        {entry.quote && <blockquote className="cx-quote" cite={entry.quote.url}><p>“{entry.quote.text}”</p><footer><External href={entry.quote.url}>{entry.quote.author} on GitHub, <time dateTime={entry.quote.date}>{shortDate(entry.quote.date)}</time></External></footer></blockquote>}
        <p className="cx-links">
          <External href={entry.url} className="text-link accent-link">Pull request {entry.num}</External>
          {entry.release && <External href={entry.release.url} className="text-link accent-link">Release {entry.release.tag}</External>}
          {caseStudy && <a href={caseStudy} className="text-link accent-link">Case study</a>}
        </p>
      </div>
    </details>
  )
}

export default function ContributionExplorer() {
  const [kind, setKind] = useState('all')
  const [releasedOnly, setReleasedOnly] = useState(false)
  const fits = (entry, id = kind) => (id === 'all' || entry.kind === id) && (!releasedOnly || Boolean(entry.release))
  const shown = entries.filter(entry => fits(entry))
  const projects = new Set(shown.map(entry => entry.repo)).size
  const released = shown.filter(entry => entry.release).length
  const reset = () => { setKind('all'); setReleasedOnly(false) }

  // A link such as #pr-dlt-4739 clears the filters, opens that row and brings it into view.
  useEffect(() => {
    const reveal = () => {
      const id = decodeURIComponent(window.location.hash.slice(1))
      const row = id.startsWith('pr-') ? document.getElementById(id) : null
      if (!row) return
      reset()
      row.open = true
      requestAnimationFrame(() => row.scrollIntoView({ block: 'center' }))
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [])

  return (
    <div className="cx">
      <div className="cx-head">
        <div>
          <h3 id="cx-title">Every merged pull request</h3>
          <p>Newest first. Pick a kind of change, then open any row to see the problem, what changed and the result.</p>
        </div>
        <dl className="cx-stats">
          <div><dt>{plural(shown.length, 'pull request')}</dt><dd>{shown.length}</dd></div>
          <div><dt>{plural(projects, 'project')}</dt><dd>{projects}</dd></div>
          <div><dt>in a release</dt><dd>{released}</dd></div>
        </dl>
        {/* One sentence for screen readers when a filter changes the counts. */}
        <p className="sr-only" role="status">{`Showing ${shown.length} ${plural(shown.length, 'pull request')} in ${projects} ${plural(projects, 'project')}, ${released} in a release.`}</p>
      </div>
      <details className="cx-help">
        <summary>What do these words mean?<span aria-hidden="true">+</span></summary>
        <dl>
          <div><dt>Pull request</dt><dd>A change I proposed to a project that someone else runs.</dd></div>
          <div><dt>Merged</dt><dd>The people who run the project reviewed the change and accepted it.</dd></div>
          <div><dt>Released</dt><dd>The change shipped in a version that people install.</dd></div>
          <div><dt>Maintainer</dt><dd>A person who runs the project and decides what goes in.</dd></div>
        </dl>
      </details>
      <div className="cx-controls">
        <div className="cx-kinds" role="group" aria-label="Show pull requests by kind">
          {KINDS.map(option => <button key={option.id} type="button" className="cx-chip" aria-pressed={kind === option.id} onClick={() => setKind(option.id)}>{option.label} <span>{entries.filter(entry => fits(entry, option.id)).length}</span></button>)}
        </div>
        <label className="cx-toggle"><input type="checkbox" checked={releasedOnly} onChange={event => setReleasedOnly(event.target.checked)} />Only changes that shipped in a release</label>
      </div>
      {shown.length === 0 && <p className="cx-empty">Nothing matches these filters. <button type="button" onClick={reset}>Show all</button></p>}
      <ol className="cx-list" aria-labelledby="cx-title">
        {months.map(month => {
          const rows = entries.filter(entry => entry.mergedAt.startsWith(month))
          return (
            <li key={month} className="cx-month" hidden={!rows.some(entry => fits(entry))}>
              <h4>{monthLabel(month)}</h4>
              <ol>{rows.map(entry => <li key={entry.url} hidden={!fits(entry)}><Row entry={entry} /></li>)}</ol>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
