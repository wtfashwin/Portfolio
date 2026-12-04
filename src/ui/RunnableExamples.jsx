import { useEffect, useRef, useState } from 'react'
import { runnableExamples } from '../data.js'
import { ExternalMark, SegmentedChoice } from './EngineeringNotebook.jsx'
import './runnable-examples.css'

// Every record, value and outcome below comes from the linked fixture or its
// expected output. Marks only say which records a step highlights.
const rec = (id, label, mono) => ({ id, label, mono })
const marks = (state, ids) => Object.fromEntries(ids.map(id => [id, state]))

const complaintRecords = [
  rec('hn1', 'HN 1 · CSV export breaks on commas'),
  rec('hn2', 'HN 2 · same text and URL as HN 1'),
  rec('forum1', 'Forum 1 · CSV commas and quotes'),
  rec('reddit1', 'Reddit 1 · saved links by topic'),
  rec('app1', 'App 1 · saved links, topics and tags'),
  rec('forum2', 'Forum 2 · losing track of invoices'),
]
const complaintGroups = { ...marks('on', ['hn1', 'forum1', 'reddit1', 'app1', 'forum2']), hn2: 'dropped' }

const auditRecords = [
  rec('1', '1 · 0017, INV-01 · 12500', true),
  rec('2', '2 · 0017, INV-01 · 12500', true),
  rec('3', '3 · 0018, INV-02 · 19900', true),
  rec('4', '4 · 0017, INV-01 · 13000', true),
  rec('5', '5 · 0019, INV-03 · 5000', true),
  rec('6', '6 · 0018, INV-02 · 19900', true),
  rec('7', '7 · ␠0019, INV-03 · 5000', true),
  rec('8', '8 · 0019, INV-03 · 05000', true),
  rec('9', '9 · 0020, INV-04 · 0', true),
]
const auditRemoved = marks('dropped', ['2', '6'])

const csvRecords = [
  rec('0017', '0017,19900,,2026-10-27T20:00:00+00:00', true),
  rec('0018', '0018,29900,0,2026-10-28T00:15:00+05:30', true),
  rec('0019', '0019,10000,1000,2026-10-27T18:29:59+00:00', true),
  rec('0020', '0020,5000,0,2026-10-27T18:30:00+00:00', true),
  rec('0021', '0021,,0,2026-10-28T04:00:00+05:30', true),
]

const walkthroughs = {
  'complaint-ranking': {
    kicker: 'pain-pipeline fixture',
    title: 'Six records, three ranked problems.',
    records: complaintRecords,
    steps: [
      { note: 'Six synthetic complaint records enter the pipeline.' },
      { note: 'HN 2 repeats the text and URL of HN 1, so it adds no mention. Five mentions remain.', marks: { hn2: 'dropped' }, badges: { hn2: 'duplicate' } },
      { note: 'Word overlap (Jaccard on unique words, threshold 0.65) groups the five mentions into three problems.', marks: complaintGroups, badges: { hn1: 'CSV export', forum1: 'CSV export', reddit1: 'Saved links', app1: 'Saved links', forum2: 'Invoices' } },
      { note: 'Score = mentions × pain. The pain values are synthetic demo annotations.', marks: complaintGroups, badges: { hn1: '#1 CSV export · 2 × 8 = 16', forum1: 'CSV export', reddit1: '#2 Saved links · 2 × 6 = 12', app1: 'Saved links', forum2: '#3 Invoices · 1 × 6 = 6' } },
    ],
  },
  'airflow-retry-policy': {
    kicker: 'Airflow 3',
    title: 'Airflow retries and a per-exception policy',
    scenarios: [
      {
        value: 'retry', label: 'Retry',
        records: [rec('sample', 'sample_orders · try 1'), rec('sum1', 'summarize · try 1'), rec('sum2', 'summarize · try 2'), rec('show', 'show_summary · try 1')],
        steps: [
          { note: 'sample_orders loads two synthetic orders.', marks: { sample: 'on' } },
          { note: 'summarize fails on purpose on its first try. With retries=1 it is queued for retry, with a configured 15 second delay.', marks: { sample: 'on', sum1: 'flag' }, badges: { sum1: 'up_for_retry' } },
          { note: 'The second try succeeds in the same run. No one clears the task by hand.', marks: { sample: 'on', sum1: 'flag', sum2: 'on' } },
          { note: 'show_summary prints: Synthetic orders: 2; total: INR 498.00.', marks: { sample: 'on', sum1: 'flag', sum2: 'on', show: 'on' } },
        ],
      },
      {
        value: 'policy', label: 'Exception policy',
        records: [rec('conn1', 'ConnectionError · try 1'), rec('conn2', 'ConnectionError · try 2'), rec('value1', 'ValueError · try 1')],
        steps: [
          { note: 'Both tasks allow up to 3 tries. A policy decides per exception type.' },
          { note: 'A ConnectionError is transient. The policy says RETRY and overrides the delay to 20 seconds.', marks: { conn1: 'flag' }, badges: { conn1: 'RETRY' } },
          { note: 'The connection task succeeds on try 2.', marks: { conn1: 'flag', conn2: 'on' } },
          { note: 'A ValueError is bad input. The policy says FAIL, so it stops after 1 of 3 tries instead of retrying.', marks: { conn1: 'flag', conn2: 'on', value1: 'flag' }, badges: { value1: 'FAIL · no retry' } },
        ],
      },
    ],
  },
  'csv-meaning': {
    kicker: 'CSV boundaries',
    title: 'Keep meaning in a five-row CSV batch.',
    records: csvRecords,
    steps: [
      { note: 'Five rows: order_id, amount_paise, discount_paise, occurred_at.' },
      { note: 'order_id stays text. A spreadsheet may retype 0017 as the number 17.', marks: marks('flag', ['0017', '0018', '0019', '0020', '0021']) },
      { note: 'Amounts are required integer paise. Row 0021 has no amount, so it is rejected, not counted as zero.', marks: { '0021': 'dropped' }, badges: { '0021': 'missing_amount_paise' } },
      { note: 'A blank discount is unknown; an explicit 0 is a known zero. With one unknown, the net total stays null.', marks: { '0021': 'dropped', '0017': 'flag', '0018': 'on' }, badges: { '0017': 'discount unknown', '0018': 'known 0' } },
      { note: 'Each timestamp has an explicit offset and is converted to Asia/Kolkata before taking the date.', marks: { '0021': 'dropped', '0019': 'flag', '0020': 'flag' }, badges: { '0019': '2026-10-27', '0020': '2026-10-28' } },
      { note: '4 rows accepted, 1 rejected. Gross total 64,800 paise = INR 648.00.', marks: { '0021': 'dropped', ...marks('on', ['0017', '0018', '0019', '0020']) } },
    ],
  },
  'api-body-boundary': {
    kicker: 'FastAPI · in-process ASGI',
    title: 'Checking the 65,536-byte body limit',
    records: [rec('parse', 'Parse'), rec('score', 'Score'), rec('sql', 'SQL write'), rec('dispatch', 'Dispatch')],
    options: [
      { value: 'at', label: 'At limit', note: '65,536 bytes is exactly the limit. Every stage runs and one PENDING row is saved.', marks: marks('on', ['parse', 'score', 'sql', 'dispatch']), stats: [['Body', '65,536 B'], ['Status', '200'], ['Saved rows', '1']] },
      { value: 'declared', label: 'Over, declared', note: 'Content-Length says 65,537. The request is refused before parsing.', marks: marks('dropped', ['parse', 'score', 'sql', 'dispatch']), stats: [['Body', '65,537 B'], ['Status', '413'], ['Saved rows', '0']] },
      { value: 'streamed', label: 'Over, streamed', note: 'Content-Length claims 1 byte, but two chunks carry 65,537. The stream is counted and refused.', marks: marks('dropped', ['parse', 'score', 'sql', 'dispatch']), stats: [['Body', '65,537 B'], ['Status', '413'], ['Saved rows', '0']] },
    ],
  },
  'csv-duplicate-audit': {
    kicker: 'Duplicate audit',
    title: 'Removing exact repeats, flagging conflicts',
    records: auditRecords,
    steps: [
      { note: 'Nine synthetic rows arrive, keyed by customer_id and invoice_id.' },
      { note: 'Rows 2 and 6 repeat rows 1 and 3 exactly, so they are removed.', marks: auditRemoved, badges: { 2: 'repeat of 1', 6: 'repeat of 3' } },
      { note: 'Seven rows are retained. Row 7 keeps its leading space, so it is a different key.', marks: { ...auditRemoved, ...marks('on', ['1', '3', '4', '5', '7', '8', '9']) }, badges: { 7: 'unique key' } },
      { note: 'Keys 0017/INV-01 and 0019/INV-03 disagree on amount. The audit flags both instead of picking a winner.', marks: { ...auditRemoved, ...marks('flag', ['1', '4', '5', '8']) }, badges: { 4: '12500 vs 13000', 8: '5000 vs 05000' } },
    ],
  },
  'classification-counts': {
    kicker: 'Toy counts',
    title: 'Counts before the score',
    records: [rec('A', 'A · 0.9 · positive'), rec('B', 'B · 0.7 · negative'), rec('C', 'C · 0.4 · positive'), rec('D', 'D · 0.1 · negative')],
    options: [
      { value: 'none', label: 'Predict all negative', note: '100 cases, 1 positive. Calling everything negative scores 99% accuracy and finds 0 of 1 positives.', stats: [['Caught', '0'], ['False alarms', '0'], ['Missed', '1'], ['Correct no', '99']] },
      { value: '0.5', label: 'Cutoff 0.5', note: 'score ≥ 0.5 flags A and B. C is missed: 1 of 2 positives found, 1 of 2 negatives falsely flagged.', marks: { A: 'on', B: 'flag', C: 'flag', D: 'idle' }, badges: { A: 'TP', B: 'FP', C: 'FN', D: 'TN' }, stats: [['Caught', '1'], ['False alarms', '1'], ['Missed', '1'], ['Correct no', '1']] },
      { value: '0.3', label: 'Cutoff 0.3', note: 'Lowering the cutoff changes only C. Now 2 of 2 positives are found, still with 1 false alarm.', marks: { A: 'on', B: 'flag', C: 'on', D: 'idle' }, badges: { A: 'TP', B: 'FP', C: 'TP', D: 'TN' }, stats: [['Caught', '2'], ['False alarms', '1'], ['Missed', '0'], ['Correct no', '1']] },
    ],
  },
}

export { walkthroughs }

function Records({ records, view = {} }) {
  return (
    <ul className={records.some(item => item.mono) ? 'rx-records rx-records-wide' : 'rx-records'}>
      {records.map(item => {
        const badge = view.badges?.[item.id]
        return (
          <li key={item.id} data-state={view.marks?.[item.id] ?? 'idle'} className={item.mono ? 'rx-mono' : undefined}>
            <span>{item.label}</span>
            {badge && <span className="rx-badge" key={badge}>{badge}</span>}
          </li>
        )
      })}
    </ul>
  )
}

const PLAY_MS = 1600

function Stepper({ records, steps }) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const last = steps.length - 1
  const done = step === last
  // A disabled button drops keyboard focus, so hand it to the control that stays usable.
  const next = useRef(null)
  const reset = useRef(null)
  const moved = useRef(false)
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    ;(done ? reset : next).current.focus()
  }, [step, done])
  useEffect(() => {
    if (!playing) return
    if (done) { setPlaying(false); return }
    const timer = setTimeout(() => setStep(value => value + 1), PLAY_MS)
    return () => clearTimeout(timer)
  }, [playing, done, step])
  const go = value => { moved.current = true; setPlaying(false); setStep(value) }
  const play = () => { if (done) setStep(0); setPlaying(!playing) }
  return (
    <>
      <Records records={records} view={steps[step]} />
      <div className="rx-progress" aria-hidden="true">
        {steps.map((_, index) => <span key={index} data-on={index <= step} />)}
      </div>
      <p className="rx-note" aria-live="polite"><span>Step {step + 1} of {steps.length}</span>{steps[step].note}</p>
      <div className="notebook-actions">
        <button type="button" className="notebook-next" ref={next} disabled={done} onClick={() => go(step + 1)}>
          Next step <span aria-hidden="true">→</span>
        </button>
        <button type="button" className="notebook-reset" onClick={play} aria-pressed={playing}>{playing ? 'Pause' : done ? 'Replay' : 'Play'}</button>
        <button type="button" className="notebook-reset" ref={reset} disabled={step === 0} onClick={() => go(0)}>Reset</button>
      </div>
    </>
  )
}

function Compare({ records, options, label }) {
  const [value, setValue] = useState(options[0].value)
  const view = options.find(option => option.value === value)
  return (
    <>
      <SegmentedChoice label={label} options={options} value={value} onChange={setValue} />
      {view.marks && <Records records={records} view={view} />}
      <dl className="rx-matrix">
        {view.stats.map(([term, detail]) => <div key={term}><dt>{term}</dt><dd key={detail}>{detail}</dd></div>)}
      </dl>
      <p className="rx-note" aria-live="polite">{view.note}</p>
    </>
  )
}

function Scenarios({ scenarios, label }) {
  const [value, setValue] = useState(scenarios[0].value)
  const scenario = scenarios.find(item => item.value === value)
  return (
    <>
      <SegmentedChoice label={label} options={scenarios} value={value} onChange={setValue} />
      <Stepper key={value} records={scenario.records} steps={scenario.steps} />
    </>
  )
}

function Walkthrough({ walk, label }) {
  if (walk.options) return <Compare records={walk.records} options={walk.options} label={label} />
  if (walk.scenarios) return <Scenarios scenarios={walk.scenarios} label={label} />
  return <Stepper records={walk.records} steps={walk.steps} />
}

export default function RunnableExamples() {
  const [active, setActive] = useState(runnableExamples[0].id)
  return (
    <section id="runnable-examples" className="notebook rx" aria-labelledby="runnable-examples-title">
      <div className="rx-index">
        <p className="notebook-topic">Code / Runnable examples</p>
        <h3 id="runnable-examples-title">Runnable examples</h3>
        <p className="rx-intro">Six small engineering problems. Pick one, step through it, and run the source.</p>
        <ul>
          {runnableExamples.map((example, index) => (
            <li key={example.id}>
              <h4 id={`${example.id}-title`}>
                <button type="button" aria-pressed={active === example.id} aria-controls={`${example.id}-panel`} onClick={() => setActive(example.id)}>
                  <span className="rx-index-number">{String(index + 1).padStart(2, '0')}</span>
                  {example.problem}
                </button>
              </h4>
            </li>
          ))}
        </ul>
      </div>
      {runnableExamples.map(example => {
        const walk = walkthroughs[example.id]
        return (
          <article className="rx-panel" id={`${example.id}-panel`} key={example.id} hidden={active !== example.id} aria-labelledby={`${example.id}-title`}>
            <header className="notebook-header"><span>Interactive explanation</span></header>
            <div className="notebook-panel">
              <div className="notebook-topic">{walk.kicker}</div>
              <p className="rx-title">{walk.title}</p>
              <p className="notebook-insight">{example.scope}</p>
              <Walkthrough walk={walk} label={walk.title} />
            </div>
            <div className="notebook-footnote rx-links">
              {example.links.map(link => (
                <a href={link.url} key={link.url} target="_blank" rel="noreferrer">{link.label}<ExternalMark /></a>
              ))}
            </div>
          </article>
        )
      })}
    </section>
  )
}
