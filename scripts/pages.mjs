// Standalone static pages. generate-profile.mjs writes each one into public/, so
// the full content is in the HTML file and no page needs JavaScript.
// `updated` feeds the sitemap and the visible dates. Change it only when the
// content of that page changes.

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]))

const longDate = (value) => new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
const time = (value) => `<time datetime="${value.slice(0, 10)}">${longDate(value)}</time>`

export const caseStudyPath = 'case-studies/dlt-adbc-parquet-memory/'
export const recordPath = 'open-source/'
export const resumePath = 'resume/backend/'

const navigation = [
  [caseStudyPath, 'dlt case study'],
  [recordPath, 'Merged work'],
  [resumePath, 'Resume'],
]

// Linked data points back to the Person defined on the home page, so search
// engines can join each page to the same entity.
const personRef = (identity, canonicalUrl) => ({ '@type': 'Person', '@id': `${canonicalUrl}#person`, name: identity.name, url: canonicalUrl })
const jsonLd = (value) => `
  <script type="application/ld+json">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`

function layout(data) {
  const { identity, canonicalUrl, page, body } = data
  const up = '../'.repeat(page.path.split('/').filter(Boolean).length)
  const url = `${canonicalUrl}${page.path}`
  const image = `${canonicalUrl}${page.image}`
  const schema = page.schema ? page.schema({ ...data, url, image, person: personRef(identity, canonicalUrl) }) : null
  // Every subpage sits one level below the home page, so two levels is the full trail.
  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: canonicalUrl },
      { '@type': 'ListItem', position: 2, name: page.crumb, item: url },
    ],
  }
  const links = navigation.map(([path, label]) => path === page.path
    ? `<a href="./" aria-current="page">${label}</a>`
    : `<a href="${up}${path}">${label}</a>`).join('\n        ')
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="author" content="${escapeHtml(identity.name)}">
  <link rel="canonical" href="${url}">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:type" content="${page.article ? 'article' : 'website'}">
  <meta property="og:url" content="${url}">
  <meta property="og:site_name" content="${escapeHtml(identity.name)}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(page.imageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.description)}">
  <meta name="twitter:image" content="${image}">
  <meta name="twitter:image:alt" content="${escapeHtml(page.imageAlt)}">
  <meta name="theme-color" content="#171610">
  <link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${up}favicon-48.png" type="image/png" sizes="48x48">
  <link rel="icon" href="${up}favicon-96.png" type="image/png" sizes="96x96">
  <link rel="icon" href="${up}favicon-192.png" type="image/png" sizes="192x192">
  <link rel="apple-touch-icon" href="${up}apple-touch-icon.png" sizes="180x180">
  <link rel="preload" href="${up}fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${up}pages.css">${schema ? jsonLd(schema) + jsonLd(breadcrumb) : ''}
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="page-header">
    <nav class="page-nav" aria-label="Main navigation">
      <a class="page-name" href="${up}">${escapeHtml(identity.name)}</a>
      <div class="page-links">
        ${links}
        <a href="mailto:${identity.email}">Contact</a>
      </div>
    </nav>
  </header>
  <main id="main">
${body}
  </main>
  <footer class="page-footer">
    <p><a href="${up}">${escapeHtml(identity.name)}</a> · ${escapeHtml(identity.role)} · ${escapeHtml(identity.location)}</p>
    <p><a href="mailto:${identity.email}">${identity.email}</a> · <a href="${identity.links.github}">GitHub</a> · <a href="${identity.links.linkedin}">LinkedIn</a></p>
  </footer>
</body>
</html>
`
}

const pr = (repository, number) => `https://github.com/${repository}/pull/${number}`
const dlt = {
  fix: pr('dlt-hub/dlt', 4739),
  release: 'https://github.com/dlt-hub/dlt/releases/tag/1.34.0',
  first: pr('dlt-hub/dlt', 3947),
  diagnosis: 'https://github.com/dlt-hub/dlt/issues/4713',
  report: 'https://github.com/dlt-hub/dlt/issues/3915',
  driver: 'https://github.com/apache/arrow-adbc/blob/948407829f15c8ca58ac0da73005d6c3918faeb0/python/adbc_driver_manager/adbc_driver_manager/dbapi.py#L1201-L1213',
}

function caseStudy({ identity, up }) {
  return `    <article>
      <p class="kicker">Case study · dlt, Apache Arrow, ADBC</p>
      <h1>Why a Python generator still loaded the whole Parquet file</h1>
      <p class="byline">By <a href="${up}">${escapeHtml(identity.name)}</a>, contributing author of dlt #4739 · Published ${time(caseStudyPage.published)}</p>

      <section class="summary" aria-label="Summary">
        <p>dlt loads Parquet files into SQL databases through ADBC, a database driver interface built on Apache Arrow. It read each file lazily, yet the whole file still ended up in memory. <a href="${dlt.fix}">Pull request #4739</a> fixed that by handing the driver an Arrow stream.</p>
        <p>In my PostgreSQL test with 6 million rows, peak memory fell from 1,614 MB to about 313 MB. Load time did not change, so this is a memory fix, not a speed fix. It was merged into dlt’s <code>devel</code> branch on ${time('2026-12-10')}. <a href="${dlt.release}">Released in dlt 1.34.0</a> on ${time('2026-12-22')}.</p>
      </section>

      <section aria-labelledby="why">
        <h2 id="why">Why did a generator still load everything?</h2>
        <p>The generator was lazy. The code that received it was not.</p>
        <p>dlt passed a generator of record batches to <code>cursor.adbc_ingest()</code>. That method streams objects that expose Arrow’s stream interface. A Python generator does not, so it reaches <a href="${dlt.driver}">the last conversion branch in <code>adbc_driver_manager</code></a>:</p>
        <pre><code>data = pyarrow.Table.from_batches(data).to_reader()</code></pre>
        <p><code>Table.from_batches</code> has to read every batch to build the table. Only then does the driver receive its first row. Yielding smaller pieces makes no difference, because they are all collected before anything is sent.</p>
        <div class="paths">
          <div>
            <h3>Python generator</h3>
            <ol>
              <li>dlt yields batches one by one.</li>
              <li>The driver manager collects all of them into one table.</li>
              <li>The whole decoded file is in memory.</li>
              <li>The driver starts reading.</li>
            </ol>
          </div>
          <div>
            <h3>Arrow <code>RecordBatchReader</code></h3>
            <ol>
              <li>dlt wraps the same batches in a reader that has a schema.</li>
              <li>The driver manager binds the reader as a stream.</li>
              <li>The driver asks for a batch when it needs one.</li>
              <li>The file is decoded as it is sent.</li>
            </ol>
          </div>
        </div>
      </section>

      <section aria-labelledby="problem">
        <h2 id="problem">The problem that started it</h2>
        <p>In May 2026 <a href="${dlt.report}">a dlt user reported</a> that larger tables failed while loading from SQL Server to Azure SQL. The container had 8 GB of memory and was killed with exit code 137. Splitting the data into smaller Parquet files did not help. Their workaround was a patch that looped over row groups, the blocks of rows inside a Parquet file, and ingested each one separately.</p>
      </section>

      <section aria-labelledby="first-fix">
        <h2 id="first-fix">My first fix, and what it missed</h2>
        <p><a href="${dlt.first}">#3947</a>, merged on ${time('2026-05-29')}, built that loop into dlt for SQL Server: one <code>adbc_ingest()</code> call per row group. In review, maintainer rudolfix asked whether each row group needed its own commit. It did not, so the final version kept one commit per file.</p>
        <p>I had assumed that the SQL Server driver was buffering the stream, and I wrote that PostgreSQL already streamed. Both were wrong. When I measured later, PostgreSQL showed the same growth, and <a href="${dlt.diagnosis}">issue #4713</a> traced it to the driver manager that the destinations share.</p>
        <p>That left #3947 with two gaps:</p>
        <ul>
          <li>It covered SQL Server only. PostgreSQL and the SQLAlchemy destinations still passed a generator.</li>
          <li>It depended on the file layout. A file with one large row group was still read whole.</li>
        </ul>
      </section>

      <section aria-labelledby="change">
        <h2 id="change">The change in #4739</h2>
        <p>This is the merged code, without the surrounding method and a type-checker comment:</p>
        <pre><code>with pyarrow.parquet.ParquetFile(self._file_path) as parquet_file:
    # adbc_driver_manager reads a plain iterator into one table, a reader is streamed
    reader = pyarrow.RecordBatchReader.from_batches(
        parquet_file.schema_arrow, parquet_file.iter_batches()
    )
    rows = cur.adbc_ingest(
        self.load_table_name,
        reader,
        mode="append",
        **ingest_kwargs,
    )</code></pre>
        <ul>
          <li><strong>The reader is the boundary.</strong> <code>iter_batches()</code> alone is still a plain iterator. Wrapping it in a <code>RecordBatchReader</code> is what lets the driver manager treat it as a stream.</li>
          <li><strong>Large row groups are split.</strong> <code>iter_batches()</code> can return several batches from one row group.</li>
          <li><strong>Empty files load.</strong> A generator with no batches has no schema, so it failed with <code>ValueError: Must pass schema, or at least one RecordBatch</code>. The reader carries the schema, so an empty file now loads zero rows.</li>
          <li><strong>The transaction did not change.</strong> There is one ingest call and one commit per file.</li>
          <li><strong>The special case is gone.</strong> The SQL Server path from #3947 was removed.</li>
        </ul>
      </section>

      <section aria-labelledby="measurements">
        <h2 id="measurements">Measurements</h2>
        <p>There are two sets. They used different data, machines and baselines, so compare numbers within a table and not between tables. All figures are peak resident memory (RSS).</p>

        <div class="table-wrap" tabindex="0" role="region" aria-labelledby="mine-caption">
        <table>
          <caption id="mine-caption">My measurements: 6 million rows</caption>
          <thead><tr><th scope="col">Destination</th><th scope="col">ADBC driver</th><th scope="col" class="number">Generator</th><th scope="col" class="number">Arrow stream</th></tr></thead>
          <tbody>
            <tr><th scope="row">PostgreSQL 16</th><td>1.13.0</td><td class="number">1,614 MB</td><td class="number">about 313 MB</td></tr>
            <tr><th scope="row">SQL Server 2022</th><td>1.8.0</td><td class="number">1,612 MB</td><td class="number">about 300 MB</td></tr>
          </tbody>
        </table>
        </div>
        <p class="note">Run locally and reported in <a href="${dlt.diagnosis}">#4713</a>. Load time was unchanged. The SQL Server baseline is the generator path. dlt had already moved SQL Server off that path in #3947, so this row does not show the difference between two consecutive dlt versions.</p>

        <div class="table-wrap" tabindex="0" role="region" aria-labelledby="maintainer-caption">
        <table>
          <caption id="maintainer-caption">Maintainer measurements: 2 million rows, by anuunchin</caption>
          <thead><tr><th scope="col">Destination</th><th scope="col" class="number">Row groups</th><th scope="col" class="number">Before (<code>devel</code>)</th><th scope="col" class="number">With #4739</th></tr></thead>
          <tbody>
            <tr><th scope="row">SQL Server</th><td class="number">20</td><td class="number">26 MB</td><td class="number">25 MB</td></tr>
            <tr><th scope="row">SQL Server</th><td class="number">1</td><td class="number">146 MB</td><td class="number">53 MB</td></tr>
            <tr><th scope="row">PostgreSQL</th><td class="number">20</td><td class="number">104 MB</td><td class="number">30 MB</td></tr>
            <tr><th scope="row">PostgreSQL</th><td class="number">1</td><td class="number">237 MB</td><td class="number">53 MB</td></tr>
            <tr><th scope="row">MySQL</th><td class="number">20</td><td class="number">102 MB</td><td class="number">28 MB</td></tr>
            <tr><th scope="row">MySQL</th><td class="number">1</td><td class="number">146 MB</td><td class="number">53 MB</td></tr>
          </tbody>
        </table>
        </div>
        <p class="note">Posted in <a href="${dlt.fix}">the #4739 review</a>. SQL Server was remote. PostgreSQL and MySQL ran locally in Docker.</p>
        <p>The SQL Server rows show what #3947 did and did not do. With 20 row groups it had already solved the problem: 26 MB before and 25 MB after. With one row group it had not: 146 MB before and 53 MB after.</p>
      </section>

      <section aria-labelledby="tests">
        <h2 id="tests">What the tests protect</h2>
        <p>A unit test runs the copy job on three files: several small row groups, one row group of 100,000 rows, and no rows. It checks that:</p>
        <ul>
          <li>the driver receives a <code>RecordBatchReader</code>, not a generator or a table;</li>
          <li>every row is delivered;</li>
          <li>each file uses one ingest call and one commit;</li>
          <li>the large row group arrives in more than one batch.</li>
        </ul>
        <p>Maintainer anuunchin added a pipeline test that loads an empty file through ADBC on PostgreSQL, SQL Server and the SQLAlchemy destinations. The tests check that data is streamed. They do not measure memory.</p>
      </section>

      <section aria-labelledby="limits">
        <h2 id="limits">Limits</h2>
        <ul>
          <li>The numbers describe these drivers and datasets. Other drivers, column types and row widths will differ.</li>
          <li>This is not a fixed cap on process memory. In the maintainer’s runs, files with one large row group still peaked higher than files with 20.</li>
          <li>My 6-million-row results were reported in the issue without a script to rerun them. The issue does not record row width or column types.</li>
          <li>dlt 1.33.0 came out on ${time('2026-12-02')}, before the merge. <a href="${dlt.release}">dlt 1.34.0</a> came out on ${time('2026-12-22')} and contains #4739. Its release notes say: “Fix: ADBC loads stream parquet files instead of reading them into memory (#4739 @wtfashwin)” and “Empty parquet files load too.” I checked on ${time(caseStudyPage.checked)}.</li>
        </ul>
      </section>

      <section aria-labelledby="credit">
        <h2 id="credit">Who did what</h2>
        <ul>
          <li><strong>prowe</strong> reported the original failure and shared the row-group workaround.</li>
          <li><strong>I</strong> wrote #3947, diagnosed the shared cause in #4713, ran the 6-million-row tests, and wrote the main change and unit tests in #4739.</li>
          <li><strong>rudolfix</strong> reviewed and merged #3947. The single commit per file and the smaller test suite came from that review.</li>
          <li><strong>anuunchin</strong> invited the pull request for #4739, then renamed the stream variable, added the empty-file pipeline test, shortened the documentation, ran the 2-million-row measurements, and approved and merged it.</li>
        </ul>
        <p>I contribute to dlt. I do not maintain it or work for dltHub.</p>
      </section>

      <section aria-labelledby="sources">
        <h2 id="sources">Sources</h2>
        <ul>
          <li><a href="${dlt.report}">dlt #3915</a>: the original out-of-memory report</li>
          <li><a href="${dlt.first}">dlt #3947</a>: the first fix and its review</li>
          <li><a href="${dlt.diagnosis}">dlt #4713</a>: the diagnosis and the 6-million-row measurements</li>
          <li><a href="${dlt.fix}">dlt #4739</a>: the merged change, tests and maintainer measurements</li>
          <li><a href="${dlt.release}">dlt 1.34.0 release notes</a>: the release that contains #4739</li>
          <li><a href="${dlt.driver}">adbc_driver_manager</a>: the conversion branch, pinned to a commit from 8 December 2026</li>
        </ul>
      </section>

      <section class="next" aria-labelledby="next">
        <h2 id="next">Working on something similar?</h2>
        <p>I am open to backend and applied AI engineering roles. If your team works on Python services or data pipelines, I would like to hear about it.</p>
        <p class="actions"><a class="button" href="mailto:${identity.email}?subject=dlt%20case%20study">Email me</a><a href="${up}${resumePath}">View backend resume</a><a href="${up}${recordPath}">See all merged work</a></p>
      </section>
    </article>`
}

export const caseStudyPage = {
  path: caseStudyPath,
  title: 'Why a generator still loaded the whole Parquet file | dlt',
  crumb: 'dlt case study',
  headline: 'Why a Python generator still loaded the whole Parquet file',
  description: 'How dlt #4739 made ADBC Parquet loads stream: the cause, the earlier fix that fell short, two sets of memory measurements, tests and limits.',
  image: 'case-study-dlt.png',
  imageAlt: 'Case study: why a Python generator still loaded the whole Parquet file. dlt #4739.',
  article: true,
  published: '2026-12-17',
  updated: '2027-01-02',
  checked: '2027-01-02',
  about: ['Apache Arrow', 'ADBC', 'Parquet', 'dlt', 'Python'],
  citation: [dlt.fix, dlt.first, dlt.diagnosis, dlt.report, dlt.release],
  schema: ({ page, url, image, person }) => ({
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: page.headline,
    description: page.description,
    url,
    mainEntityOfPage: url,
    image: { '@type': 'ImageObject', url: image, width: 1200, height: 630 },
    publisher: person,
    inLanguage: 'en',
    datePublished: page.published,
    dateModified: page.updated,
    author: person,
    about: page.about,
    citation: page.citation,
  }),
  render: caseStudy,
}

function contributionRecord({ identity, mergedRecord, up }) {
  const row = (entry) => `            <tr>
              <th scope="row"><a href="${entry.url}">${escapeHtml(entry.repo)} ${entry.num}</a></th>
              <td>${escapeHtml(entry.note)}${entry.num === '#4739' ? ` <a href="${up}${caseStudyPath}">Read the case study</a>.` : ''}</td>
              <td class="date">${time(entry.mergedAt)}</td>
              <td class="date release">${entry.release ? `<span class="label">Released </span><a href="${entry.release.url}">${escapeHtml(entry.release.tag)}</a> ${time(entry.release.date)}` : '<span class="label">Released </span>Not yet'}</td>
            </tr>`
  const table = (id, caption, entries) => `        <div class="table-wrap" tabindex="0" role="region" aria-labelledby="${id}">
        <table class="record">
          <caption id="${id}">${caption}</caption>
          <thead><tr><th scope="col">Pull request</th><th scope="col">What changed</th><th scope="col">Merged</th><th scope="col">Released</th></tr></thead>
          <tbody>
${entries.map(row).join('\n')}
          </tbody>
        </table>
        </div>`
  const main = mergedRecord.entries.filter((entry) => entry.selected)
  const others = mergedRecord.entries.filter((entry) => !entry.selected)
  return `      <h1>Merged <span class="nowrap">open-source</span> work</h1>
      <p class="lede">${mergedRecord.total} pull requests I wrote, merged into ${mergedRecord.repositories} repositories I don’t own. Each row links to the pull request and its review.</p>
      <p class="note">Checked against the GitHub API on ${time(mergedRecord.checkedAt)}. These are contributions, not employment, and I do not maintain these projects.</p>
      <section aria-label="Merged pull requests">
${table('main-caption', 'Selected changes', main)}
${table('other-caption', 'Documentation, CI and smaller projects', others)}
      </section>
      <section aria-labelledby="plain">
        <h2 id="plain">Each change in plain words</h2>
        <p>Newest first. For each pull request: the problem, what changed and what is true now.</p>
${mergedRecord.newestFirst.map((entry) => `        <article class="change" id="${entry.anchor}">
          <h3><a href="${entry.url}">${escapeHtml(entry.repo)} ${entry.num}</a></h3>
          <p class="note">${escapeHtml(entry.kind)} · Merged ${time(entry.mergedAt)}${entry.release ? ` · Released in <a href="${entry.release.url}">${escapeHtml(entry.release.tag)}</a>` : ''}</p>
          <p>${escapeHtml(entry.summary)}</p>
          <dl>
            <div><dt>Problem</dt><dd>${escapeHtml(entry.problem)}</dd></div>
            <div><dt>What changed</dt><dd>${escapeHtml(entry.change)}</dd></div>
            <div><dt>Result</dt><dd>${escapeHtml(entry.result)}</dd></div>
          </dl>
        </article>`).join('\n')}
      </section>
      <section aria-labelledby="maintainers">
        <h2 id="maintainers">What maintainers said</h2>
        <p>Comments on my pull requests, quoted as written. They thank me for a change. They say nothing more about me.</p>
${mergedRecord.quotes.map((quote) => `        <blockquote cite="${quote.url}">
          <p>${escapeHtml(quote.text)}</p>
          <footer>${escapeHtml(quote.author)} on <a href="${quote.url}">${escapeHtml(quote.repository)} #${quote.number}</a>, <time datetime="${quote.date}">${longDate(quote.date)}</time></footer>
        </blockquote>`).join('\n')}
      </section>
      <section aria-labelledby="counting">
        <h2 id="counting">How this is counted</h2>
        <ul>
          <li>Only merged pull requests count. Open and closed submissions, issues, comments and reviews do not. The <a href="${identity.links.openSourceRecord}">full record on GitHub</a> lists them.</li>
          <li>Pull requests to my own repositories are left out.</li>
          <li>The Released column names the first full release, not a pre-release, that contains the merge, checked on ${time(mergedRecord.checkedAt)}. Where it says Not yet, no release contained it on that date.</li>
          <li>GitHub’s search may show one fewer. On the check date its results left out <a href="${pr('rahilp/second-brain-cloudflare', 389)}">Second Brain #389</a>, which its own page shows as merged.</li>
          <li>A merge means that the maintainers accepted the change. It does not mean that they endorse me, and I have no figures for production impact.</li>
        </ul>
        <p>You can also see <a href="https://github.com/search?q=author%3Awtfashwin+is%3Apr+-user%3Awtfashwin&amp;type=pullrequests">my pull requests to other projects on GitHub</a>, including open and closed ones.</p>
      </section>`
}

export const recordPage = {
  path: recordPath,
  title: 'Merged open-source pull requests | Ashwin Upadhyay',
  crumb: 'Merged open-source pull requests',
  description: 'Every pull request Ashwin Upadhyay has had merged into other people’s projects, with a plain description, source link and merge date.',
  image: 'social-card.png',
  imageAlt: 'Ashwin Upadhyay — Backend & Applied AI Engineer',
  updated: '2027-01-02',
  // Each merged pull request is a CreativeWork by the Person, part of the
  // upstream repository, dated by its merge.
  schema: ({ page, url, person, canonicalUrl, mergedRecord }) => ({
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#page`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'en',
    dateModified: page.updated,
    isPartOf: { '@id': `${canonicalUrl}#website` },
    about: person,
    mainEntity: {
      '@type': 'ItemList',
      '@id': `${url}#merged-pull-requests`,
      name: 'Merged open-source pull requests',
      numberOfItems: mergedRecord.entries.length,
      itemListElement: mergedRecord.entries.map((entry, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'CreativeWork',
          '@id': entry.url,
          name: `${entry.repo} ${entry.num}`,
          description: entry.note,
          url: entry.url,
          datePublished: entry.mergedAt.slice(0, 10),
          author: { '@id': `${canonicalUrl}#person` },
          isPartOf: { '@type': 'SoftwareSourceCode', name: entry.repo, codeRepository: `https://github.com/${entry.repo}` },
        },
      })),
    },
  }),
  render: contributionRecord,
}

function resume({ identity, experience, skills, mergedRecord, certs, up }) {
  const roles = experience.filter((entry) => !entry.url)
  const find = (repo, num) => mergedRecord.entries.find((entry) => entry.repo === repo && entry.num === num)
  const contributions = [
    ['dlt', find('dlt-hub/dlt', '#4739'), `Replaced a Python generator with an Arrow stream for Parquet ingestion. In a local PostgreSQL test with 6 million rows, peak memory fell from 1,614 MB to about 313 MB. <a href="${up}${caseStudyPath}">Case study</a>.`],
    ['Prefect', find('PrefectHQ/prefect', '#22035'), 'Fixed cache refreshes that failed when an Azure Blob result already existed. Added a regression test that writes twice to the same key.'],
    ['VictoriaMetrics', find('VictoriaMetrics/VictoriaMetrics', '#10974'), 'Fixed a time-series integration error that counted values beyond the last observation. Added regression coverage for queries after a series ends.'],
  ]
  const certificate = (name) => {
    const entry = certs.find((item) => item.items === name)
    return `<a href="${escapeHtml(entry.url)}">${escapeHtml(entry.items)}</a>`
  }
  return `      <h1>${escapeHtml(identity.name)}</h1>
      <p class="lede">${escapeHtml(identity.role)} · Python and data infrastructure</p>
      <p class="note">${escapeHtml(identity.location)} · <a href="mailto:${identity.email}">${identity.email}</a> · <a href="${identity.links.linkedin}">LinkedIn</a> · <a href="${identity.links.github}">GitHub</a> · <a href="${up}">Portfolio</a></p>
      <section aria-labelledby="merged">
        <h2 id="merged">Merged <span class="nowrap">open-source</span> contributions</h2>
        <ul>
${contributions.map(([name, entry, text]) => `          <li><a href="${entry.url}"><strong>${name} ${entry.num}</strong></a>: ${text}</li>`).join('\n')}
        </ul>
        <p><a href="${up}${recordPath}">All ${mergedRecord.total} merged pull requests</a></p>
      </section>
      <section aria-labelledby="experience">
        <h2 id="experience">Professional experience</h2>
${roles.map((entry) => `        <div class="role">
          <h3>${escapeHtml(entry.org)}${entry.role ? ` <span>${escapeHtml(entry.role)}</span>` : ''}</h3>
          <p class="note">${escapeHtml(entry.when)}</p>
          <ul>
${entry.points.map((point) => `            <li>${escapeHtml(point)}</li>`).join('\n')}
          </ul>
        </div>`).join('\n')}
      </section>
      <section aria-labelledby="project">
        <h2 id="project">Selected project</h2>
        <p><a href="https://github.com/wtfashwin/fraud-detection"><strong>Fraud detection API</strong></a> (prototype): a FastAPI service that scores transactions and queues explanations with Celery. Job state is stored in PostgreSQL, so callers can tell pending, completed and failed requests apart. Duplicate IDs leave the original record intact.</p>
      </section>
      <section aria-labelledby="skills">
        <h2 id="skills">Technical skills</h2>
        <dl>
${['Backend', 'Data', 'AI applications', 'Security', 'Delivery'].map((group) => `          <div><dt>${group}</dt><dd>${escapeHtml(skills[group].join(', '))}</dd></div>`).join('\n')}
        </dl>
      </section>
      <section aria-labelledby="education">
        <h2 id="education">Education and certifications</h2>
        <p>B.E. in Information Technology, 2021 to 2025. ${escapeHtml(identity.education)}. CGPA 7.31 out of 10, First Class.</p>
        <ul>
          <li>${certificate('Oracle Cloud Infrastructure 2025 Certified Generative AI Professional')}</li>
          <li>${certificate('Oracle AI Vector Search Certified Professional')}</li>
          <li>${certificate('Astronomer Certification for Apache Airflow 3 Fundamentals')}</li>
        </ul>
      </section>
      <p class="note">Employment entries are my own summaries. Employer code is private. To save a PDF, print this page.</p>`
}

export const resumePage = {
  path: resumePath,
  title: 'Backend engineer resume | Ashwin Upadhyay',
  crumb: 'Backend engineer resume',
  description: 'Resume of Ashwin Upadhyay, backend and applied AI engineer in Pune, India: Python, FastAPI, PostgreSQL, data pipelines and merged open-source work.',
  image: 'social-card.png',
  imageAlt: 'Ashwin Upadhyay — Backend & Applied AI Engineer',
  updated: '2027-01-02',
  schema: ({ page, url, person, canonicalUrl }) => ({
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${url}#page`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'en',
    dateModified: page.updated,
    isPartOf: { '@id': `${canonicalUrl}#website` },
    mainEntity: person,
  }),
  render: resume,
}

export const pages = [caseStudyPage, recordPage, resumePage]

export function renderPage(page, data) {
  const up = '../'.repeat(page.path.split('/').filter(Boolean).length)
  return layout({ ...data, page, body: page.render({ ...data, up }) })
}
