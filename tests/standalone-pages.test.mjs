import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')
const decode = (text) => text.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const visible = (html) => decode(html.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ')
const { claims, states, observations } = JSON.parse(await read('docs/claims.json'))
const { records } = JSON.parse(await read('src/contributions.json'))
const caseStudy = await read('public/case-studies/dlt-adbc-parquet-memory/index.html')
const table = (id) => caseStudy.match(new RegExp(`<caption id="${id}">[\\s\\S]*?</table>`))[0]

test('every recorded claim has a state, a check date and its exact wording on the page', async () => {
  for (const claim of claims) {
    assert.ok(claim.state in states, claim.id)
    assert.match(claim.checkedAt, /^\d{4}-\d{2}-\d{2}$/, claim.id)
    assert.ok(claim.scope && claim.publication, claim.id)
    assert.ok(claim.source || claim.state === 'self-reported', `${claim.id} needs a source`)
    assert.ok(visible(await read(`public/${claim.page}`)).includes(claim.wording), `${claim.id}: the page no longer uses this wording`)
  }
})

test('every work observation cites a public source whose wording is on the page', async () => {
  assert.ok(observations.length > 0)
  for (const observation of observations) {
    assert.ok(observation.state in states, observation.id)
    assert.notEqual(observation.state, 'self-reported', `${observation.id} must rest on public evidence`)
    assert.match(observation.checkedAt, /^\d{4}-\d{2}-\d{2}$/, observation.id)
    assert.ok(observation.evidence.length > 0, observation.id)
    for (const { wording, page, source } of observation.evidence) {
      assert.match(source, /^https:\/\//, `${observation.id} needs a source URL`)
      assert.ok(visible(await read(`public/${page}`)).includes(wording), `${observation.id}: ${page} no longer says "${wording}"`)
    }
  }
  const { workObservations } = JSON.parse(await read('public/profile.json'))
  assert.deepEqual(workObservations.map((entry) => entry.observation), observations.map((entry) => entry.observation))
})

test('the contribution record lists distinct merged pull requests to other owners', async () => {
  const page = await read('public/open-source/index.html')
  assert.equal(new Set(records.map((record) => record.url)).size, records.length)
  for (const record of records) {
    assert.equal(record.author, 'wtfashwin')
    assert.ok(!record.repository.startsWith('wtfashwin/'), record.repository)
    assert.equal(record.url, `https://github.com/${record.repository}/pull/${record.number}`)
    assert.ok(Number.isFinite(Date.parse(record.mergedAt)))
    assert.ok(page.includes(`href="${record.url}"`), `${record.url} must be on the record page`)
  }
  const { upstreamContributions } = JSON.parse(await read('public/profile.json'))
  assert.equal(upstreamContributions.mergedTotal, records.length)
  assert.deepEqual(upstreamContributions.records.map((entry) => entry.url), records.map((record) => record.url))
})

test('the two sets of dlt measurements stay in separate tables', () => {
  const mine = table('mine-caption')
  const maintainer = table('maintainer-caption')
  for (const value of ['1,614 MB', '313 MB', '1,612 MB', '300 MB']) {
    assert.ok(mine.includes(value))
    assert.ok(!maintainer.includes(value))
  }
  const rows = [...maintainer.matchAll(/<th scope="row">(.*?)<\/th>(.*?)<\/tr>/g)].map(([, name, cells]) => [name, ...cells.match(/\d+/g).map(Number)])
  assert.deepEqual(rows, [
    ['SQL Server', 20, 26, 25], ['SQL Server', 1, 146, 53],
    ['PostgreSQL', 20, 104, 30], ['PostgreSQL', 1, 237, 53],
    ['MySQL', 20, 102, 28], ['MySQL', 1, 146, 53],
  ])
  assert.doesNotMatch(visible(caseStudy), /\d(\.\d+)?\s?(x|×|times) (faster|less|lower)/i)
})

test('public files carry no phone number, product name or internal counts', async () => {
  for (const path of ['src/data.js', 'public/profile.json', 'public/portfolio.md', 'public/llms.txt', 'public/resume/backend/index.html', 'public/open-source/index.html', 'public/case-studies/dlt-adbc-parquet-memory/index.html']) {
    const text = await read(path)
    assert.doesNotMatch(text, /\+91|tel:/, `${path} must not publish a phone number`)
    assert.doesNotMatch(text, /\bIRIS\b|214 failing|37 Alembic/, `${path} must not publish employer detail`)
  }
})

test('every recorded release has a tag, an ISO date and an https URL', async () => {
  const { upstreamContributions } = JSON.parse(await read('public/profile.json'))
  const released = records.filter((record) => record.release)
  assert.ok(released.length > 0)
  for (const { release, url } of released) {
    assert.ok(release.tag, url)
    assert.match(release.date, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/, url)
    assert.ok(Number.isFinite(Date.parse(release.date)), url)
    assert.match(release.url, /^https:\/\//, url)
    assert.ok(release.url.endsWith(encodeURIComponent(release.tag)), `${url}: release URL must name its tag`)
  }
  const exported = upstreamContributions.records.filter((entry) => entry.release)
  assert.deepEqual(exported.map((entry) => entry.release), released.map((record) => record.release))
  const page = await read('public/open-source/index.html')
  for (const { release } of released) assert.ok(page.includes(`href="${release.url}"`), release.url)
})

test('maintainer quotes are limited to four, each with an author, date and comment link', async () => {
  const { maintainerQuotes } = JSON.parse(await read('src/contributions.json'))
  assert.ok(maintainerQuotes.length > 0 && maintainerQuotes.length <= 4)
  const claimed = new Set(claims.filter((claim) => claim.state === 'merged').map((claim) => claim.wording))
  for (const quote of maintainerQuotes) {
    assert.ok(quote.author && /^\d{4}-\d{2}-\d{2}$/.test(quote.date), quote.url)
    assert.match(quote.url, /^https:\/\/github\.com\/.+#(issuecomment|pullrequestreview)-\d+$/)
    assert.ok(claimed.has(quote.text), `${quote.url} needs a claim`)
  }
  const { upstreamContributions } = JSON.parse(await read('public/profile.json'))
  assert.deepEqual(upstreamContributions.maintainerQuotes, maintainerQuotes)
})
