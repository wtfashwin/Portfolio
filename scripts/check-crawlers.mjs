import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { pages } from './pages.mjs'
import { counterTag } from './analytics.mjs'

const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;' }[c]))
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(["'])(.*?)\2/g)].map(([, name, , value]) => [name.toLowerCase(), value]))
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'gi'))].map(([tag]) => attributes(tag))
const textContent = html => html.replace(/<[^>]*>/g, '').trim()

const iconLinks = html => tags(html, 'link').filter(tag => /\bicon\b/.test(tag.rel || ''))
// Every icon link must point at a real file of the size it claims.
async function assertIcons(html, label, directory, pagePath) {
  const icons = iconLinks(html)
  assert.ok(!icons.some(tag => tag.href.startsWith('data:')), `${label} must not use a data URI icon`)
  assert.ok(icons.some(tag => tag.type === 'image/svg+xml' && tag.href.endsWith('favicon.svg')), `${label} needs the SVG icon`)
  for (const size of [48, 96, 192]) {
    const png = icons.find(tag => tag.sizes === `${size}x${size}`)
    assert.ok(png && png.href.endsWith(`favicon-${size}.png`), `${label} needs a ${size} pixel PNG icon`)
  }
  assert.ok(icons.some(tag => tag.rel === 'apple-touch-icon' && tag.sizes === '180x180'), `${label} needs an Apple touch icon`)
  for (const tag of icons) {
    const file = await readFile(resolve(directory, pagePath, tag.href)).catch(() => assert.fail(`${label} links a missing icon: ${tag.href}`))
    if (tag.href.endsWith('.png')) assert.equal(`${file.readUInt32BE(16)}x${file.readUInt32BE(20)}`, tag.sizes, `${label} icon ${tag.href} must match its sizes attribute`)
  }
}
// With a GoatCounter code every page carries the pinned counter once; without one, none does.
function assertCounter(html, label) {
  const tag = counterTag()
  assert.equal(html.split('data-goatcounter=').length - 1, tag ? 1 : 0, `${label} must carry the page view counter ${tag ? 'once' : 'nowhere'}`)
  if (tag) assert.ok(html.includes(tag), `${label} must use the pinned counter script`)
}
function assertBreadcrumb(node, canonicalUrl, url, label) {
  assert.equal(node['@type'], 'BreadcrumbList', `${label} needs a BreadcrumbList`)
  assert.deepEqual(node.itemListElement.map(item => [item.position, item.item]), [[1, canonicalUrl], [2, url]], `${label} breadcrumb must run Home to this page`)
  for (const item of node.itemListElement) assert.ok(item.name, `${label} breadcrumb items need names`)
}

// Every page must work from its own HTML file: no script, its own metadata,
// one shared author identity, and internal links that resolve in the build.
async function checkStandalonePages(directory, profile, home, sitemapUrls) {
  const titles = [home.match(/<title>(.*?)<\/title>/)[1]]
  const descriptions = [tags(home, 'meta').find(tag => tag.name === 'description').content]
  for (const page of pages) {
    const url = `${profile.canonicalUrl}${page.path}`
    const html = await readFile(resolve(directory, page.path, 'index.html'), 'utf8')
    assert.ok(sitemapUrls.includes(url), `The sitemap must list ${url}`)
    assert.ok(home.includes(`href="./${page.path}"`), `The homepage must link to ${page.path}`)
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${page.path} must be its own canonical URL`)
    assert.ok(html.includes(`<meta property="og:url" content="${url}">`))
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page.path} must have one h1`)
    assert.doesNotMatch(html, /<script(?! type="application\/ld\+json")(?! data-goatcounter=)/, `${page.path} must not need JavaScript`)
    assertCounter(html, page.path)
    titles.push(html.match(/<title>(.*?)<\/title>/)[1])
    descriptions.push(tags(html, 'meta').find(tag => tag.name === 'description').content)
    const card = await readFile(resolve(directory, page.image))
    assert.deepEqual([card.readUInt32BE(16), card.readUInt32BE(20)], [1200, 630], `${page.image} must be 1200 by 630`)
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
    assert.equal(blocks.length, 2, `${page.path} must carry its page block and a breadcrumb block`)
    const [block, crumbs] = blocks
    assertBreadcrumb(crumbs, profile.canonicalUrl, url, page.path)
    await assertIcons(html, page.path, directory, page.path)
    const personId = `${profile.canonicalUrl}#person`
    assert.equal((block.author || block.about || block.mainEntity)['@id'], personId, `${page.path} must reuse the homepage Person.`)
    if (page.article) {
      assert.equal(block['@type'], 'Article')
      assert.ok(block.headline.length <= 110, 'Article headline must stay within 110 characters.')
      assert.equal(block.publisher['@id'], personId, 'Article needs a publisher.')
      assert.deepEqual([block.image.width, block.image.height], [1200, 630], 'Article image must be an ImageObject with its size.')
      assert.ok(html.includes(`datetime="${page.published}"`), 'The publication date must be visible.')
    }
    if (block['@type'] === 'CollectionPage') {
      const items = block.mainEntity.itemListElement.map(({ item }) => item)
      assert.deepEqual(items.map(item => item.url), profile.upstreamContributions.records.map(entry => entry.url), 'Every merged pull request must be a JSON-LD item.')
      for (const item of items) assert.equal(item.author['@id'], personId)
    }
    for (const { href } of [...tags(html, 'a'), ...tags(html, 'link')]) {
      if (!href || /^(mailto:|data:|#)/.test(href)) continue
      const target = new URL(href, url)
      if (!target.href.startsWith(profile.canonicalUrl)) { assert.equal(target.protocol, 'https:'); continue }
      const relative = target.pathname.slice(new URL(profile.canonicalUrl).pathname.length)
      await readFile(resolve(directory, relative, target.pathname.endsWith('/') ? 'index.html' : ''))
    }
  }
  // The hand-written guide skips the shared layout, so check it separately.
  const guideUrl = `${profile.canonicalUrl}complaint-ranking/`
  const guide = await readFile(resolve(directory, 'complaint-ranking/index.html'), 'utf8')
  await assertIcons(guide, 'complaint-ranking/', directory, 'complaint-ranking/')
  assertCounter(guide, 'complaint-ranking/')
  for (const property of ['og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'og:image:alt']) {
    assert.ok(tags(guide, 'meta').some(tag => tag.property === property && tag.content), `complaint-ranking must set ${property}`)
  }
  for (const name of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image', 'theme-color']) {
    assert.ok(tags(guide, 'meta').some(tag => tag.name === name && tag.content), `complaint-ranking must set ${name}`)
  }
  assert.ok(guide.includes(`<meta property="og:url" content="${guideUrl}">`))
  const guideBlocks = [...guide.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json))
  const guideGraph = guideBlocks.flatMap(block => block['@graph'] || [block])
  const guideArticle = guideGraph.find(node => node['@type'] === 'Article')
  assert.equal(guideArticle.author['@id'], `${profile.canonicalUrl}#person`)
  assert.ok(guideArticle.headline.length <= 110)
  assertBreadcrumb(guideGraph.find(node => node['@type'] === 'BreadcrumbList'), profile.canonicalUrl, guideUrl, 'complaint-ranking/')
  titles.push(guide.match(/<title>(.*?)<\/title>/)[1])
  descriptions.push(tags(guide, 'meta').find(tag => tag.name === 'description').content)
  for (const title of titles) assert.ok(title.length <= 60, `Title is too long: ${title}`)
  assert.equal(new Set(titles).size, titles.length, 'Page titles must be unique.')
  assert.equal(new Set(descriptions).size, descriptions.length, 'Page descriptions must be unique.')
  for (const description of descriptions) assert.ok(description.length <= 155, `Description is too long: ${description}`)
}

export async function checkCrawlerBuild(directory) {
  const files = ['index.html', 'profile.json', 'portfolio.json', 'portfolio.md', 'llms.txt', 'sitemap.xml']
  const [html, json, alias, markdown, llms, sitemap] = await Promise.all(files.map(name => readFile(resolve(directory, name), 'utf8')))
  const profile = JSON.parse(json)
  assert.equal(alias, json, 'The previous JSON endpoint must serve the current profile.')
  assert.equal(profile.schemaVersion, 3)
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
  const records = [...profile.publicProjects.map(x => ({url: x.sourceUrl})), ...profile.upstreamContributions.records, ...profile.credentialRecords, ...profile.directory.profiles, ...profile.writing, ...profile.platformRecords.kaggle.badges.filter(x => x.status === 'awarded')]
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
  const kaggleList = graph.find(node => node['@id'] === `${profile.canonicalUrl}#kaggle-competitions`)
  const projectList = graph.find(node => node['@id'] === `${profile.canonicalUrl}#public-projects`)
  assert.deepEqual(projectList.itemListElement.map(item => item.item.codeRepository), profile.publicProjects.map(entry => entry.sourceUrl), 'JSON-LD must list the public projects as source code')
  const observationList = graph.find(node => node['@id'] === `${profile.canonicalUrl}#work-observations`)
  assert.deepEqual(observationList.itemListElement.map(({ item }) => item.text), profile.workObservations.map(entry => entry.observation), 'JSON-LD must list each work observation')
  for (const { item } of observationList.itemListElement) assert.ok(item.citation.length > 0, `${item.text} needs a source`)
  const writingList = graph.find(node => node['@id'] === `${profile.canonicalUrl}#writing`)
  assert.deepEqual(writingList.itemListElement.map(({ item }) => item.url), profile.writing.map(entry => entry.url), 'JSON-LD must list the writing records')
  assert.deepEqual(kaggleList.itemListElement.map(item => item.url), profile.platformRecords.kaggle.competitions.map(entry => entry.url), 'JSON-LD must list the Kaggle competitions')
  await assertIcons(html, 'home', directory, '')
  assertCounter(html, 'home')
  assert.equal(person.worksFor.name, profile.identity.employer)
  assert.equal(Object.keys(person.worksFor).sort().join(), '@type,name', 'worksFor must carry the employer name only.')
  assert.equal(person.alumniOf.name, profile.identity.education)
  assert.equal(person.image, profile.identity.avatar)
  assert.ok(person.sameAs.every(link => link.startsWith('https://')), 'sameAs must hold profile links only.')
  const profilePage = graph.find(node => node['@type'] === 'ProfilePage')
  assert.equal(profilePage.dateModified, profile.dateModified, 'ProfilePage needs the real content date.')
  assert.ok(!JSON.stringify(ldBlocks).match(/AggregateRating|"Review"/), 'No rating or review markup about the owner.')
  assert.ok(html.match(/<title>(.*?)<\/title>/)[1].length <= 60, 'Home title must stay within 60 characters.')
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
  await checkStandalonePages(directory, profile, html, sitemapUrls)
  assert.ok(llms.includes(`${profile.canonicalUrl}portfolio.md`))
  assert.ok(!/portfolio-app:start-->\s*<!--portfolio-app:end/.test(html))
  console.log(`Crawler check passed: ${profile.publicProjects.length} public projects, ${profile.upstreamContributions.records.length} merged PRs, ${pages.length} standalone pages, ${profile.credentialRecords.length} credentials, ${profile.directory.profiles.length} profiles, ${profile.writing.length} writing records, and dated Kaggle sources in real HTML/text.`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await checkCrawlerBuild(fileURLToPath(new URL('../dist', import.meta.url)))
}
