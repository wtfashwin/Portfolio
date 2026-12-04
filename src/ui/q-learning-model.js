// Pure helpers for the cliff-walking chart. Every number comes from
// src/cliff-walking-run.json, written by scripts/cliff_walking.py.

export const VALUE_FLOOR = -14

export function movingAverage(values, window = 10) {
  let sum = 0
  return values.map((value, index) => {
    sum += value
    if (index >= window) sum -= values[index - window]
    return sum / Math.min(index + 1, window)
  })
}

export function summarizeRun(run) {
  const rewards = run.episodes.map(episode => episode.reward)
  const worstIndex = rewards.indexOf(Math.min(...rewards))
  const lastTen = rewards.slice(-10)
  return {
    episodes: rewards.length,
    worstEpisode: worstIndex + 1,
    worstReward: rewards[worstIndex],
    worstFalls: run.episodes[worstIndex].falls,
    shortestPath: -(run.params.cols + 1),
    shortestEpisodes: rewards.filter(reward => reward === -(run.params.cols + 1)).length,
    lastTenMean: lastTen.reduce((total, reward) => total + reward, 0) / lastTen.length,
    totalFalls: run.episodes.reduce((total, episode) => total + episode.falls, 0),
  }
}

export const isCliff = (row, col, run) => row === run.params.rows - 1 && col > 0 && col < run.params.cols - 1

const DARK = [38, 44, 34]
const BRIGHT = [159, 208, 160]

// One hue, dark to bright: the floor reads as far from the goal, 0 as at it.
export function valueColor(value) {
  const t = Math.min(Math.max((value - VALUE_FLOOR) / -VALUE_FLOOR, 0), 1) ** 1.4
  const channel = index => Math.round(DARK[index] + (BRIGHT[index] - DARK[index]) * t)
  return `rgb(${channel(0)}, ${channel(1)}, ${channel(2)})`
}

export function formatNumber(value, digits = 0) {
  const text = Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })
  return (value < 0 && Number(text.replace(/,/g, '')) !== 0 ? '−' : '') + text
}
