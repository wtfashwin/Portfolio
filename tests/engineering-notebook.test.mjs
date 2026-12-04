import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const require = createRequire(import.meta.url);
const componentPath = fileURLToPath(new URL('../src/ui/EngineeringNotebook.jsx', import.meta.url));
const temporaryDirectory = await mkdtemp(path.join(tmpdir(), 'engineering-notebook-test-'));
const bundlePath = path.join(temporaryDirectory, 'notebook.mjs');
after(() => rm(temporaryDirectory, { recursive: true, force: true }));

await build({
  entryPoints: [componentPath],
  outfile: bundlePath,
  bundle: true,
  platform: 'node',
  format: 'esm',
  jsx: 'automatic',
  loader: { '.css': 'empty' },
  plugins: [{
    name: 'share-react-with-server-renderer',
    setup(builder) {
      builder.onResolve({ filter: /^react(?:\/.*)?$/ }, ({ path: moduleName }) => ({
        path: require.resolve(moduleName),
        external: true,
      }));
    },
  }],
  logLevel: 'silent',
});

const notebook = await import(pathToFileURL(bundlePath).href);
const { notebookReducer, initialNotebookState, getMemoryFrame, getIntegrationModel } = notebook;

test('row-group processing keeps one unit resident and releases the final group', () => {
  let state = { ...initialNotebookState };
  const held = [], completed = [];
  for (let step = 0; step <= 6; step++) {
    const frame = getMemoryFrame(state);
    held.push(frame.resident);
    completed.push(frame.completed);
    state = notebookReducer(state, { type: 'next' });
  }
  assert.deepEqual(held, [1, 1, 1, 1, 1, 1, 0]);
  assert.deepEqual(completed, [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(state.step, 6, 'repeated next actions must stay at the terminal step');
});

test('whole-file processing retains six units until the last step and then releases them', () => {
  let state = notebookReducer({ ...initialNotebookState }, { type: 'memory-mode', mode: 'whole-file' });
  const held = [];
  for (let step = 0; step <= 6; step++) {
    held.push(getMemoryFrame(state).resident);
    state = notebookReducer(state, { type: 'next' });
  }
  assert.deepEqual(held, [6, 6, 6, 6, 6, 6, 0]);
});

test('reset and approach changes restart at the first group', () => {
  let state = notebookReducer({ ...initialNotebookState, step: 4 }, { type: 'reset' });
  assert.equal(getMemoryFrame(state).active, 0);
  assert.equal(getMemoryFrame(state).completed, 0);
  state = notebookReducer({ ...state, step: 3 }, { type: 'memory-mode', mode: 'whole-file' });
  assert.equal(state.step, 0);
  assert.equal(getMemoryFrame(state).resident, 6);
});

test('the corrected calculation removes only the unsupported tail', () => {
  let state = notebookReducer({ ...initialNotebookState }, { type: 'results-mode', mode: 'before' });
  assert.deepEqual(getIntegrationModel(state.resultsMode), {
    observedArea: 9, tailArea: 6, totalArea: 15, lastTime: 3, queryTime: 5,
  });
  state = notebookReducer(state, { type: 'results-mode', mode: 'after' });
  assert.deepEqual(getIntegrationModel(state.resultsMode), {
    observedArea: 9, tailArea: 0, totalArea: 9, lastTime: 3, queryTime: 5,
  });
});

test('whole-file steps retain resident units instead of replaying file loading', () => {
  assert.equal(typeof notebook.getMemoryArrivals, 'function', 'the visual must distinguish arrival from retention');
  const wholeFile = { ...initialNotebookState, memoryMode: 'whole-file', step: 3 };
  assert.deepEqual(notebook.getMemoryArrivals(wholeFile, { type: 'next' }), []);
  assert.deepEqual(notebook.getMemoryArrivals({ ...wholeFile, step: 0 }, { type: 'reset' }), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(notebook.getMemoryArrivals({ ...wholeFile, step: 0 }, { type: 'memory-mode' }), [0, 1, 2, 3, 4, 5]);
  assert.deepEqual(notebook.getMemoryArrivals({ ...initialNotebookState, step: 2 }, { type: 'next' }), [2]);
  assert.deepEqual(notebook.getMemoryArrivals({ ...initialNotebookState, step: 6 }, { type: 'next' }), []);
});

test('the server-rendered notebook exposes its explanation, source, and correct heading level', () => {
  const html = renderToStaticMarkup(React.createElement(notebook.default));
  assert.match(html, /Interactive explanation/);
  assert.match(html, /8 GB container/);
  assert.match(html, /https:\/\/github.com\/dlt-hub\/dlt\/issues\/4713/);
  assert.match(html, /https:\/\/github.com\/dlt-hub\/dlt\/issues\/3915/);
  assert.match(html, /https:\/\/github.com\/dlt-hub\/dlt\/pull\/3947/);
  assert.match(html, /aria-pressed="true"/);
  assert.match(html, /<h2[^>]*>A smaller memory boundary\.<\/h2>/);
  assert.doesNotMatch(html, /notebook-transfer-token/);

  const integrationNote = html.match(/<details\b[^>]*id="integration-boundary"[^>]*>([\s\S]*?)<\/details>/)?.[1];
  assert.ok(integrationNote, 'the integration explanation must be readable without selecting the interactive results tab');
  const noteText = integrationNote.replace(/<[^>]*>/g, '');
  assert.match(noteText, /9 value-seconds/);
  assert.match(noteText, /6 unsupported value-seconds/);
  assert.match(noteText, /15 value-seconds/);
  assert.match(noteText, /toy series/i);
  assert.match(noteText, /not a production query result/i);
  assert.match(integrationNote, /<a\b[^>]*href="https:\/\/github.com\/VictoriaMetrics\/VictoriaMetrics\/pull\/10974"/);
  assert.match(integrationNote, /<a\b[^>]*href="#integration-boundary"/);
  assert.match(html, /<button\b[^>]*aria-pressed="true"[^>]*>Bounded memory<\/button>/, 'the default interactive scenario must stay on memory');
});

test('a queued explanation remains pending until the worker saves its completed result', () => {
  assert.equal(typeof notebook.getExplanationFrame, 'function');
  let state = { ...initialNotebookState };
  const observed = [];
  for (let step = 0; step <= 3; step++) {
    const frame = notebook.getExplanationFrame(state);
    observed.push([frame.recordStatus, frame.predictionStatus, frame.explanationStatus]);
    state = notebookReducer(state, { type: 'explanation-next' });
  }
  assert.deepEqual(observed, [
    [null, null, null],
    ['PENDING', 200, 202],
    ['PENDING', 200, 202],
    ['COMPLETED', 200, 200],
  ]);
  assert.equal(state.explanationStep, 3, 'next cannot invent another worker completion');
  assert.equal(notebook.getExplanationFrame(state).finished, true);
});

test('an exhausted worker failure remains saved and is reported as 503', () => {
  let state = notebookReducer({ ...initialNotebookState }, { type: 'explanation-outcome', outcome: 'failed' });
  for (let step = 0; step < 3; step++) state = notebookReducer(state, { type: 'explanation-next' });
  const frame = notebook.getExplanationFrame(state);
  assert.equal(frame.recordStatus, 'FAILED');
  assert.equal(frame.explanationStatus, 503);
  assert.equal(frame.predictionStatus, 200, 'the earlier prediction response and later explanation state are separate');
  assert.match(frame.description, /retries/i);
});

test('reset and outcome changes restart the explanation without changing memory progress', () => {
  const state = { ...initialNotebookState, step: 4, explanationStep: 3 };
  const reset = notebookReducer(state, { type: 'explanation-reset' });
  assert.equal(reset.explanationStep, 0);
  assert.equal(reset.step, 4);
  const changed = notebookReducer(state, { type: 'explanation-outcome', outcome: 'failed' });
  assert.equal(changed.explanationStep, 0);
  assert.equal(changed.explanationOutcome, 'failed');
  assert.equal(changed.step, 4);
  const invalid = notebookReducer(changed, { type: 'explanation-outcome', outcome: 'unsupported' });
  assert.deepEqual(invalid, changed);
});

test('switching notebook scenarios preserves the independent manual explanation state', () => {
  let state = notebookReducer({ ...initialNotebookState }, { type: 'explanation-next' });
  state = notebookReducer(state, { type: 'scenario', scenario: 'async' });
  state = notebookReducer(state, { type: 'scenario', scenario: 'memory' });
  assert.equal(state.explanationStep, 1);
  assert.equal(state.step, 0);
  state = notebookReducer(state, { type: 'next' });
  assert.equal(state.explanationStep, 1);
  assert.equal(state.step, 1);
});

test('the third notebook offers native buttons and explicit illustrative scope', () => {
  const html = renderToStaticMarkup(React.createElement(notebook.default));
  assert.match(html, /<button[^>]*aria-pressed="false"[^>]*>Async explanations<\/button>/);
  assert.equal(typeof notebook.AsyncExplanation, 'function');
  const asyncHtml = renderToStaticMarkup(React.createElement(notebook.AsyncExplanation, {
    state: { ...initialNotebookState }, dispatch() {}, titleId: 'test-async-title',
  }));
  assert.match(asyncHtml, /<h2 id="test-async-title">A queued task needs a saved result\.<\/h2>/);
  assert.match(asyncHtml, /aria-label="Choose a worker outcome"/);
  assert.match(asyncHtml, /Worker failure/);
  assert.match(asyncHtml, /aria-live="polite"/);
  assert.match(asyncHtml, /Illustrative state flow/);
  assert.match(asyncHtml, /does not measure fraud detection quality/);
  assert.match(asyncHtml, /Read the implementation/);
  assert.doesNotMatch(asyncHtml, /provisional/i);
  assert.equal(notebook.fraudSource, 'https://github.com/wtfashwin/fraud-detection/tree/5d201c8262af651eb0c75ca3fb4802faa9aade4c');
  assert.ok(asyncHtml.includes('https://github.com/wtfashwin/fraud-detection/tree/5d201c8262af651eb0c75ca3fb4802faa9aade4c'));
});

test('completed and failed explanation readouts retain their distinct HTTP states', () => {
  for (const [outcome, status, code] of [['completed', 'COMPLETED', 200], ['failed', 'FAILED', 503]]) {
    const html = renderToStaticMarkup(React.createElement(notebook.AsyncExplanation, {
      state: { ...initialNotebookState, explanationStep: 3, explanationOutcome: outcome },
      dispatch() {}, titleId: 'test-async-title',
    }));
    assert.match(html, new RegExp('data-record-status="' + status + '"'));
    assert.match(html, new RegExp('GET /explain/tx-demo-01[\\s\\S]*?<strong>' + code + '<\\/strong>'));
    assert.match(html, /POST \/predict[\s\S]*?<strong>200<\/strong>/);
    assert.match(html, /disabled=""[^>]*>Next step/);
  }
});

test('the static notebook retains the async explanation and its immutable source without JavaScript', () => {
  const html = renderToStaticMarkup(React.createElement(notebook.default));
  assert.match(html, /<noscript>[\s\S]*?<h3>Async explanations<\/h3>/);
  assert.match(html, /<noscript>[\s\S]*?PENDING[\s\S]*?COMPLETED[\s\S]*?FAILED[\s\S]*?<\/noscript>/);
  assert.ok(html.includes('https://github.com/wtfashwin/fraud-detection/tree/5d201c8262af651eb0c75ca3fb4802faa9aade4c'));
  assert.match(html, /<noscript>[\s\S]*?Read the Fraud Detection implementation[\s\S]*?<\/noscript>/);
  assert.doesNotMatch(html, /provisional/i);
});

test('every memory stage keeps one commit per file and the latest stage streams', () => {
  for (const mode of ['whole-file', 'row-group', 'stream']) {
    let state = notebookReducer({ ...initialNotebookState }, { type: 'memory-mode', mode });
    const commits = []
    for (let step = 0; step <= 6; step++) {
      commits.push(getMemoryFrame(state).commits);
      state = notebookReducer(state, { type: 'next' });
    }
    assert.deepEqual(commits, [0, 0, 0, 0, 0, 0, 1], mode);
  }
  const stream = notebookReducer({ ...initialNotebookState }, { type: 'memory-mode', mode: 'stream' });
  assert.equal(getMemoryFrame(stream).resident, 1);
  assert.deepEqual(Object.keys(notebook.memoryStages), ['whole-file', 'row-group', 'stream']);
  assert.match(notebook.memoryStages.stream.story, /not merged/);
});
