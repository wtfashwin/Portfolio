import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' }[c]))
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/g)].map(([, name, , value]) => [name.toLowerCase(), value]))
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(([tag]) => attributes(tag))
const textContent = html => html.replace(/<[^>]*>/g, '').trim()

export async function checkCrawlerBuild(directory) {
  const files = ['index.html', 'profile.json', 'portfolio.json', 'portfolio.md', 'llms.txt', 'sitemap.xml']
  const [html, json, alias, markdown, llms, sitemap] = await Promise.all(files.map(name => readFile(resolve(directory, name), 'utf8')))
  const profile = JSON.parse(json)
  assert.equal(alias, json, 'The previous JSON endpoint must serve the current profile.')
  assert.equal(profile.schemaVersion, 2)
  assert.ok(!('workFeed' in profile) && !('publicUpdates' in profile))
  const main = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0]
  assert.ok(main, 'Actual portfolio content must be present without JavaScript.')
  assert.equal((main.match(/<h1\b/g) || []).length, 1)
  assert.equal(profile.runnableExamples.length, 6, 'The profile must retain six runnable problem groups.')
  const runnableLinks = profile.runnableExamples.flatMap(example => example.links)
  assert.equal(runnableLinks.length, 9, 'The profile must retain all nine teaching links.')
  assert.equal(new Set(runnableLinks.map(link => link.url)).size, 9, 'Teaching source links must be distinct.')
  for (const { url } of runnableLinks) {
    assert.ok(/^https:\/\/gist\.github\.com\/wtfashwin\/[a-f0-9]{32}$/.test(url)
      || url === 'https://wtfashwin.github.io/Portfolio/complaint-ranking/'
      || url === 'https://github.com/wtfashwin/pain-pipeline/tree/03148aa9ae8579211081e9672108f13d7e502578',
    'Teaching links must identify the curated public gists or the worked guide and its pinned source.')
    assert.ok(main.includes(`href="${url}"`), `Initial HTML must expose the runnable source: ${url}`)
    for (const text of [markdown, llms]) assert.ok(text.includes(`](${url})`), `Reader exports must expose the runnable source: ${url}`)
  }
  const records = [...profile.publicProjects.map(x => ({url: x.sourceUrl})), ...profile.upstreamContributions.selected, ...profile.credentialRecords, ...profile.directory.profiles, ...profile.writing, ...profile.platformRecords.kaggle.badges.filter(x => x.status === 'awarded')]
  for (const record of records) {
    const url = record.url || record.evidenceUrl
    assert.ok(main.includes(`href="${escapeHtml(url)}"`), `Raw HTML must retain the source ${url}`)
  }
  for (const project of profile.publicProjects.filter(item => item.liveUrl)) {
    assert.notEqual(project.liveUrl, project.sourceUrl, 'Live tools and source repositories have separate links.')
    assert.ok(main.includes(`href="${escapeHtml(project.liveUrl)}"`), `Raw HTML must expose the live tool: ${project.name}`)
    for (const text of [markdown, llms]) {
      assert.ok(text.includes(`](${project.liveUrl})`) && text.includes(`](${project.sourceUrl})`), `Text exports must expose both live and source links: ${project.name}`)
    }
  }
  for (const record of [...profile.platformRecords.kaggle.badges.filter(x => x.status === 'awarded'), ...profile.platformRecords.kaggle.competitions]) {
    assert.ok(markdown.includes(record.checkedAt), 'Record check times must survive text export.')
  }
  for (const item of profile.writing) assert.ok(main.includes(escapeHtml(item.title)))
  const person = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1])
  assert.equal(person['@type'], 'Person')
  assert.equal(person.name, profile.identity.name)
  assert.equal(person.address.addressLocality, 'Pune')
  assert.equal(person.jobTitle, profile.identity.role)
  assert.deepEqual(person.knowsAbout, profile.identity.knowsAbout)
  assert.ok(profile.identity.page.description.length < 155, 'The meta description must stay under 155 characters.')
  assert.ok(main.indexOf('id="proof"') < main.indexOf('id="work"'), 'Open source must come before personal projects.')
  for (const key of ['github', 'linkedin', 'kaggle', 'x', 'huggingface']) assert.ok(person.sameAs.includes(profile.identity.links[key]), `Person sameAs must include ${key}`)
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
  const graph = ldBlocks.flatMap(block => block['@graph'] || [])
  for (const type of ['WebSite', 'ProfilePage']) assert.ok(graph.some(node => node['@type'] === type), `JSON-LD must include ${type}`)
  const kaggleList = graph.find(node => node['@type'] === 'ItemList')
  assert.deepEqual(kaggleList.itemListElement.map(item => item.url), profile.platformRecords.kaggle.competitions.map(entry => entry.url), 'JSON-LD must list the Kaggle competitions')
  assert.ok(html.includes('name="theme-color"'))
  assert.ok(html.includes(`rel="canonical" href="${profile.canonicalUrl}"`))
  assert.ok(sitemap.includes(`<loc>${profile.canonicalUrl}</loc>`))
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url)
  assert.ok(!sitemapUrls.some(url => url.includes('reporting-example')), 'The removed report page must not stay in the sitemap.')
  assert.ok(sitemapUrls.includes('https://wtfashwin.github.io/Portfolio/complaint-ranking/'), 'The sitemap must discover the worked ranking guide.')
  for (const url of sitemapUrls) {
    const location = new URL(url)
    const canonical = new URL(profile.canonicalUrl)
    assert.equal(location.origin, canonical.origin, 'The sitemap must contain only owned portfolio pages.')
    assert.ok(location.pathname.startsWith(canonical.pathname))
    assert.ok(location.pathname.endsWith('/') || location.pathname.endsWith('.html'), 'The sitemap must omit CSV, JSON and other non-HTML artifacts.')
    const relative = location.pathname.slice(canonical.pathname.length)
    await readFile(resolve(directory, relative, location.pathname.endsWith('/') ? 'index.html' : ''))
  }
  assert.ok(llms.includes(`${profile.canonicalUrl}portfolio.md`))
  assert.ok(!/portfolio-app:start-->\s*<!--portfolio-app:end/.test(html))
  console.log(`Crawler check passed: ${profile.publicProjects.length} public projects, ${profile.upstreamContributions.selected.length} selected PRs, ${profile.credentialRecords.length} credentials, ${profile.directory.profiles.length} profiles, ${profile.writing.length} writing records, and dated Kaggle sources in real HTML/text.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await checkCrawlerBuild(fileURLToPath(new URL('../dist', import.meta.url)))
}
