import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import { build } from 'esbuild'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { movingAverage, summarizeRun, formatNumber, isCliff } from '../src/ui/q-learning-model.js'

const require = createRequire(import.meta.url)
const run = JSON.parse(await readFile(new URL('../src/cliff-walking-run.json', import.meta.url), 'utf8'))
const directory = await mkdtemp(path.join(tmpdir(), 'q-learning-test-'))
after(() => rm(directory, { recursive: true, force: true }))

test('the recorded run is complete and ends on the shortest route', () => {
  assert.equal(run.episodes.length, run.params.episodes)
  assert.equal(run.reachedGoal, true)
  assert.equal(run.pathSteps, 13)
  assert.deepEqual(run.path[0], [3, 0])
  assert.deepEqual(run.path.at(-1), [3, 11])
  assert.ok(run.path.every(([row, col]) => !isCliff(row, col, run)), 'the route never enters the cliff')
  for (const [a, b] of run.path.slice(1).map((cell, index) => [run.path[index], cell])) {
    assert.equal(Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]), 1, 'each move is one square')
  }
  assert.deepEqual(Object.keys(run.snapshots), ['1', '20', '100', '500'])
})

test('every episode reward matches its steps and falls', () => {
  for (const episode of run.episodes) assert.equal(episode.reward, -(episode.steps - episode.falls) - 100 * episode.falls)
})

test('the summary reports the recorded numbers', () => {
  const summary = summarizeRun(run)
  const rewards = run.episodes.map(episode => episode.reward)
  assert.equal(summary.worstReward, Math.min(...rewards))
  assert.equal(summary.shortestPath, -13)
  assert.equal(summary.shortestEpisodes, rewards.filter(reward => reward === -13).length)
  assert.deepEqual(movingAverage([10, 20, 30], 2), [10, 15, 25])
  assert.equal(formatNumber(-1987), '−1,987')
  assert.equal(formatNumber(-0.04, 1), '0.0')
})

test('the section renders on the server with its source and table view', async () => {
  const outfile = path.join(directory, 'q.mjs')
  await build({ entryPoints: [fileURLToPath(new URL('../src/ui/QLearning.jsx', import.meta.url))], bundle: true, format: 'esm', platform: 'node', outfile, jsx: 'automatic', loader: { '.css': 'empty' }, logLevel: 'silent', plugins: [{ name: 'shared-react', setup(builder) { builder.onResolve({ filter: /^react(?:\/.*)?$/ }, ({ path: name }) => ({ path: require.resolve(name), external: true })) } }] })
  const { default: QLearning } = await import(pathToFileURL(outfile).href)
  const html = renderToStaticMarkup(React.createElement(QLearning))
  assert.match(html, /<h2 id="experiment-title">Teaching an agent with rewards<\/h2>/)
  assert.match(html, /scripts\/cliff_walking\.py/)
  assert.match(html, /13 steps/)
  assert.match(html, /Show the numbers/)
})
