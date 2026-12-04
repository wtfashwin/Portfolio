import { useState } from 'react'
import run from '../cliff-walking-run.json'
import { formatNumber, isCliff, movingAverage, summarizeRun, valueColor } from './q-learning-model.js'
import './q-learning.css'

const SOURCE = 'https://github.com/wtfashwin/Portfolio/blob/main/scripts/cliff_walking.py'
const { rows, cols } = run.params
const rewards = run.episodes.map(episode => episode.reward)
const average = movingAverage(rewards)
const summary = summarizeRun(run)
const finalValues = run.snapshots[String(run.params.episodes)]
const CELL = 40
const GAP = 2
const PITCH = CELL + GAP
const center = index => index * PITCH + CELL / 2

function ValueGrid() {
  const path = run.path.map(([row, col]) => `${center(col)},${center(row)}`).join(' ')
  const lastRow = rows - 1
  return (
    <svg className="ql-grid-svg" viewBox={`0 0 ${cols * PITCH - GAP} ${rows * PITCH - GAP}`} role="img" aria-label={`Learned values on the 4 by 12 grid after ${run.params.episodes} episodes, with the ${run.pathSteps}-step route along the cliff edge`}>
      {finalValues.map((line, row) => line.map((value, col) => isCliff(row, col, run) ? null : (
        <rect key={`${row}-${col}`} x={col * PITCH} y={row * PITCH} width={CELL} height={CELL} rx="3" fill={valueColor(value)}>
          <title>{`Row ${row + 1}, column ${col + 1}: ${formatNumber(value, 1)}`}</title>
        </rect>
      )))}
      <rect className="ql-cliff" x={PITCH} y={lastRow * PITCH} width={(cols - 2) * PITCH - GAP} height={CELL} rx="3" />
      <text className="ql-cliff-label" x={(cols * PITCH) / 2} y={center(lastRow) + 4} textAnchor="middle">Cliff · −100 and back to start</text>
      <polyline className="ql-route" points={path} />
      <text className="ql-cell-label" x={center(0)} y={center(lastRow) + 5} textAnchor="middle">S</text>
      <text className="ql-cell-label ql-goal-label" x={center(cols - 1)} y={center(lastRow) + 5} textAnchor="middle">G</text>
    </svg>
  )
}

const CHART = { width: 560, height: 250, left: 46, right: 14, top: 14, bottom: 30, floor: -300 }
const plotWidth = CHART.width - CHART.left - CHART.right
const plotHeight = CHART.height - CHART.top - CHART.bottom
const xOf = episode => CHART.left + ((episode - 1) / (rewards.length - 1)) * plotWidth
const yOf = value => CHART.top + (Math.max(value, CHART.floor) / CHART.floor) * plotHeight
const linePath = average.map((value, index) => `${index ? 'L' : 'M'}${xOf(index + 1).toFixed(1)},${yOf(value).toFixed(1)}`).join('')

function RewardChart() {
  const [episode, setEpisode] = useState(rewards.length)
  const pick = event => {
    const box = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - box.left) / box.width) * CHART.width
    setEpisode(Math.round(Math.min(Math.max((x - CHART.left) / plotWidth, 0), 1) * (rewards.length - 1)) + 1)
  }
  const keys = event => {
    const delta = { ArrowLeft: -10, ArrowRight: 10, Home: -rewards.length, End: rewards.length }[event.key]
    if (!delta) return
    event.preventDefault()
    setEpisode(current => Math.min(Math.max(current + delta, 1), rewards.length))
  }
  const current = run.episodes[episode - 1]
  return (
    <>
      <p className="ql-readout" aria-live="polite">
        Episode {episode}: <strong>{formatNumber(average[episode - 1], 1)}</strong> on average · this episode {formatNumber(current.reward)}, {current.falls} {current.falls === 1 ? 'fall' : 'falls'}
      </p>
      <svg className="ql-chart" viewBox={`0 0 ${CHART.width} ${CHART.height}`} role="img" tabIndex={0} aria-label="Reward per episode, 10-episode average. Use the left and right arrow keys to move through episodes." onPointerMove={pick} onPointerDown={pick} onKeyDown={keys}>
        <defs><clipPath id="ql-plot"><rect x={CHART.left} y={CHART.top - 2} width={plotWidth} height={plotHeight + 4} /></clipPath></defs>
        {[0, -100, -200, -300].map(tick => (
          <g key={tick}>
            {tick !== 0 && <line className="ql-gridline" x1={CHART.left} x2={CHART.width - CHART.right} y1={yOf(tick)} y2={yOf(tick)} />}
            <text className="ql-axis" x={CHART.left - 8} y={yOf(tick) + 4} textAnchor="end">{formatNumber(tick)}</text>
          </g>
        ))}
        {[1, 100, 250, 500].map(tick => <text key={tick} className="ql-axis" x={xOf(tick)} y={CHART.height - 8} textAnchor={tick === 1 ? 'start' : tick === 500 ? 'end' : 'middle'}>{tick === 500 ? 'episode 500' : tick}</text>)}
        <line className="ql-optimal" x1={CHART.left} x2={CHART.width - CHART.right} y1={yOf(summary.shortestPath)} y2={yOf(summary.shortestPath)} />
        <text className="ql-axis ql-optimal-label" x={CHART.width - CHART.right} y={yOf(summary.shortestPath) - 6} textAnchor="end">shortest path: {formatNumber(summary.shortestPath)}</text>
        <path className="ql-line" d={linePath} clipPath="url(#ql-plot)" />
        <text className="ql-axis ql-note" x={xOf(1) + 10} y={CHART.top + plotHeight - 8}>← episode {summary.worstEpisode}: {formatNumber(summary.worstReward)}, below the chart</text>
        <line className="ql-crosshair" x1={xOf(episode)} x2={xOf(episode)} y1={CHART.top} y2={CHART.top + plotHeight} />
        <circle className="ql-marker" cx={xOf(episode)} cy={yOf(average[episode - 1])} r="4" />
      </svg>
    </>
  )
}

function Snapshot({ episode }) {
  const values = run.snapshots[episode]
  const size = 9
  return (
    <figure className="ql-snapshot">
      <svg viewBox={`0 0 ${cols * (size + 1) - 1} ${rows * (size + 1) - 1}`} aria-hidden="true">
        {values.map((line, row) => line.map((value, col) => <rect key={`${row}-${col}`} x={col * (size + 1)} y={row * (size + 1)} width={size} height={size} rx="1.5" fill={isCliff(row, col, run) ? '#4a2822' : valueColor(value)} />))}
      </svg>
      <figcaption>episode {episode}</figcaption>
    </figure>
  )
}

const milestones = [1, 10, 50, 100, 250, 500]

export default function QLearning() {
  return (
    <section id="experiment" className="section page-width ql-section" aria-labelledby="experiment-title">
      <div className="section-intro">
        <h2 id="experiment-title">Teaching an agent with rewards</h2>
        <p>A small reinforcement-learning experiment. There is no dataset, only a grid, a cliff, and a score.</p>
      </div>
      <div className="ql-layout">
        <div className="ql-column">
          <figure className="ql-card">
            <figcaption><strong>What it learned after {run.params.episodes} episodes</strong><span>Brighter squares are closer to the goal, by the agent’s own estimate. The line is the route it takes.</span></figcaption>
            <ValueGrid />
          </figure>
          <div className="ql-rule">
            <p className="ql-formula" aria-label="Q of s, a becomes Q of s, a plus alpha times the reward plus gamma times the best next value minus Q of s, a">
              <i>Q</i>(<i>s</i>, <i>a</i>) ← <i>Q</i>(<i>s</i>, <i>a</i>) + <i>α</i> [ <i>r</i> + <i>γ</i> max<sub><i>a′</i></sub> <i>Q</i>(<i>s′</i>, <i>a′</i>) − <i>Q</i>(<i>s</i>, <i>a</i>) ]
            </p>
            <pre><code>Q[state][action] += ALPHA * (reward + GAMMA * Q[nxt].max() - Q[state][action])</code></pre>
          </div>
          <div className="ql-copy">
            <p>That one line does the learning. After each move, the agent nudges the value of that move toward the reward it got plus the best value of the square it landed on. Values spread back from the goal one square at a time.</p>
            <p>Episode {summary.worstEpisode} cost <strong className="ql-bad">{formatNumber(summary.worstReward)}</strong>: the agent stepped off the cliff {summary.worstFalls} times. After {run.params.episodes} episodes it goes one square up, eleven along the edge, and one down. That is <strong className="ql-good">{run.pathSteps} steps</strong>, the shortest route.</p>
          </div>
        </div>
        <div className="ql-column">
          <div className="ql-copy">
            <p>The grid is 4 × 12 with a cliff along the bottom edge. Every step costs −1. Stepping onto the cliff costs −100 and sends the agent back to the start.</p>
            <p>The agent keeps a table of how good each move is from each square: 48 squares × 4 moves = <strong>192 numbers</strong>. Every value starts at 0, and the agent fills the table in by trial and error. One move in ten is random (ε = {run.params.epsilon}), so it keeps exploring.</p>
          </div>
          <figure className="ql-card">
            <figcaption><strong>Reward per episode</strong><span>10-episode average. Hover or use the arrow keys to read an episode.</span></figcaption>
            <RewardChart />
            <div className="ql-snapshots">
              <p>The table filling in. Untrained values are 0, so an early table looks bright.</p>
              <div>{Object.keys(run.snapshots).map(episode => <Snapshot key={episode} episode={episode} />)}</div>
            </div>
          </figure>
          <p className="ql-note-text">The training score stays below {formatNumber(summary.shortestPath)} because the random moves still push the agent off the edge now and then. The last 10 episodes averaged {formatNumber(summary.lastTenMean, 1)}; {summary.shortestEpisodes} of {summary.episodes} episodes took the shortest route exactly.</p>
        </div>
      </div>
      <dl className="ql-strip">
        <div><dt>Data</dt><dd>Cliff walking (Sutton &amp; Barto, Example 6.6). No dataset.</dd></div>
        <div><dt>Code</dt><dd>NumPy only, one script, seed {run.params.seed}. <a href={SOURCE} target="_blank" rel="noreferrer">Read the source <span aria-hidden="true">↗</span></a></dd></div>
        <div><dt>Result</dt><dd>The <strong className="ql-good">{run.pathSteps}-step</strong> shortest route after {run.params.episodes} episodes.</dd></div>
      </dl>
      <details className="ql-table">
        <summary>Show the numbers <span aria-hidden="true">+</span></summary>
        <table>
          <thead><tr><th scope="col">Episode</th><th scope="col">Reward</th><th scope="col">10-episode average</th><th scope="col">Falls</th></tr></thead>
          <tbody>{milestones.map(episode => <tr key={episode}><th scope="row">{episode}</th><td>{formatNumber(rewards[episode - 1])}</td><td>{formatNumber(average[episode - 1], 1)}</td><td>{run.episodes[episode - 1].falls}</td></tr>)}</tbody>
        </table>
      </details>
    </section>
  )
}
