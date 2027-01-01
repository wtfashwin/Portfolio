import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { createServer } from 'vite'
import { pages, renderPage, caseStudyPage, recordPage, resumePage } from './pages.mjs'

// This build reads only the editorial data module and the public Kaggle snapshot.
// Resume, intake, local notes, and repository history never enter these artifacts.
const root = fileURLToPath(new URL('../', import.meta.url))
const canonicalUrl = 'https://wtfashwin.github.io/Portfolio/'
// Last content change, for the sitemap. Generated pages carry their own dates.
const contentUpdated = {
  [canonicalUrl]: '2027-01-02',
  [`${canonicalUrl}complaint-ranking/`]: '2026-11-02',
  ...Object.fromEntries(pages.map((page) => [`${canonicalUrl}${page.path}`, page.updated])),
}
const publicDirectory = join(root, 'public')
const projectVerificationText = (evidence) => evidence?.verificationLinks
  ? ` Evidence checked ${evidence.checkedAt}; [source commit ${evidence.sourceCommit}](${evidence.sourceUrl}). ${evidence.verificationLinks.map(link => `[${link.label}](${link.url})`).join('; ')}. ${evidence.scope}`
  : ''
const escapeXml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
}[character]))

const server = await createServer({ root, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
try {
  const { identity, experience, skills, openSource, mergedRecord, certs, achievements, runnableExamples, contactLine, otherWork } = await server.ssrLoadModule('/src/data.js')
  const cliff = JSON.parse(await readFile(join(root, 'src/cliff-walking-run.json'), 'utf8'))
  const kaggle = JSON.parse(await readFile(join(root, 'src/kaggle-evidence.json'), 'utf8'))
  const directory = JSON.parse(await readFile(join(root, 'src/platforms.json'), 'utf8'))
  const { observations, states: claimStates } = JSON.parse(await readFile(join(root, 'docs/claims.json'), 'utf8'))
  const profile = {
    schemaVersion: 3,
    generatedAt: new Date().toISOString(),
    canonicalUrl,
    dateModified: contentUpdated[canonicalUrl],
    identity: {
      employer: experience[0].org,
      education: identity.education,
      avatar: identity.avatar,
      name: identity.name,
      role: identity.role,
      location: identity.location,
      email: identity.email,
      bio: identity.bio,
      links: identity.links,
      page: identity.page,
      knowsAbout: identity.knowsAbout,
    },
    evidenceNotes: {
      generation: 'Generated from the portfolio editorial source. Generation time is not an evidence verification time.',
      professionalExperience: 'Supplied professional summaries. Employer source code is private; public runtime or production outcomes are not asserted.',
      publicProjects: 'Linked source describes implementation; a liveUrl identifies a separately linked tool, prototype or synthetic example. Neither establishes production readiness or measured outcomes.',
      interactiveExplanations: 'Illustrative explanations of engineering concepts. The linked source records are the evidence.',
      platformRecords: 'Dated snapshots. Badge, competition, and profile records retain their separate check times; they are not live statistics.',
      credentials: 'Credential records and verification URLs supplied in the portfolio. These were not independently refreshed during this build.',
    },
    professionalExperience: experience.filter((entry) => !entry.url).map((entry) => ({
      ...(entry.role ? { role: entry.role } : {}), organization: entry.org, period: entry.when,
      focus: entry.flagship, summary: entry.points, technologies: entry.tags,
      evidenceType: 'supplied professional summary',
    })),
    runnableExamples,
    publicProjects: experience.filter((entry) => entry.url).map((entry) => ({
      name: entry.org, role: entry.role, focus: entry.flagship,
      summary: entry.points, technologies: entry.tags, sourceUrl: entry.url,
      ...(entry.kind ? { kind: entry.kind } : {}),
      ...(entry.liveUrl ? { liveUrl: entry.liveUrl } : {}),
      evidenceType: entry.kind === 'public-example'
        ? 'public source and synthetic reporting example'
        : entry.liveUrl ? 'public source and live validation prototype' : 'public source implementation',
      ...(entry.evidence ? { evidence: entry.evidence } : {}),
    })),
    otherPublicWork: { checkedAt: otherWork.checkedAt, note: 'Other public repositories, each with its state. Not production claims.', items: otherWork.items },
    caseStudies: [{
      title: caseStudyPage.headline, url: `${canonicalUrl}${caseStudyPage.path}`,
      publishedAt: caseStudyPage.published, pullRequest: 'https://github.com/dlt-hub/dlt/pull/4739',
    }],
    resumeUrl: `${canonicalUrl}${resumePage.path}`,
    // Behaviour lines, each tied to a public source and the page wording it rests on.
    workObservations: observations.map((entry) => ({
      observation: entry.observation, state: entry.state, stateMeaning: claimStates[entry.state], checkedAt: entry.checkedAt,
      evidence: entry.evidence.map(({ wording, page, source }) => ({ source, wording, page: `${canonicalUrl}${page.replace(/index\.html$/, '')}` })),
    })),
    upstreamContributions: {
      checkedAt: mergedRecord.checkedAt,
      method: mergedRecord.method,
      mergedTotal: mergedRecord.total,
      repositoryCount: mergedRecord.repositories,
      selectedCount: openSource.length,
      scope: 'Merged pull requests by wtfashwin to repositories owned by other people. These are contributions, not employment. Accepted changes do not imply endorsement or measured production impact.',
      fullRecordUrl: `${canonicalUrl}${recordPage.path}`,
      records: mergedRecord.entries.map((entry) => ({
        repository: entry.repo, pullRequest: entry.num, title: entry.title,
        summary: entry.note, area: entry.domain, url: entry.url,
        kind: entry.kind, plainSummary: entry.summary, problem: entry.problem, change: entry.change, result: entry.result,
        author: 'wtfashwin', status: 'merged', mergedAt: entry.mergedAt,
        selected: entry.selected, checkedAt: mergedRecord.checkedAt,
        ...(entry.release ? { release: entry.release } : {}),
      })),
      maintainerQuotes: mergedRecord.quotes,
    },
    skills,
    directory,
    writing: directory.writing,
    credentialRecords: certs.map((entry) => ({
      issuer: entry.issuer, title: entry.items, category: entry.group,
      period: entry.when, summary: entry.summary, url: entry.url,
      ...(entry.verificationUrl ? { verificationUrl: entry.verificationUrl } : {}),
    })),
    platformRecords: {
      kaggle,
      leetcode: {
        checkedAt: '2027-01-02',
        url: identity.links.leetcode,
        summary: achievements.find((entry) => entry.url === identity.links.leetcode)?.v,
        detail: achievements.find((entry) => entry.url === identity.links.leetcode)?.l,
        evidenceType: 'dated profile snapshot read from the public LeetCode GraphQL API; not refreshed during this build',
      },
    },
  }
  const siteUrl = new URL(canonicalUrl)
  const sitemapUrls = [...new Set([canonicalUrl, ...[
    ...profile.publicProjects.filter(entry => entry.kind === 'public-example' && entry.liveUrl).map(entry => entry.liveUrl),
    ...runnableExamples.flatMap(example => example.links.map(link => link.url)),
    ...pages.map(page => `${canonicalUrl}${page.path}`),
  ].map(url => new URL(url))
    .filter(url => url.origin === siteUrl.origin && url.pathname.startsWith(siteUrl.pathname)
      && (url.pathname.endsWith('/') || url.pathname.endsWith('.html')) && !url.search && !url.hash)
    .map(url => url.href)])]

  const roles = experience.filter(entry => !entry.url)
  const [current, previous] = roles
  const roleAt = entry => [entry.role, entry.org].filter(Boolean).join(', ')
  const fraudRepository = profile.publicProjects.find(entry => entry.name === 'Fraud Detection').sourceUrl
  const cliffRewards = cliff.episodes.map(episode => episode.reward)
  const cliffWorst = cliffRewards.indexOf(Math.min(...cliffRewards))
  const cliffLastTen = cliffRewards.slice(-10).reduce((total, reward) => total + reward, 0) / 10
  const round5 = value => Number.isFinite(Number(value)) ? String(Number(Number(value).toFixed(5))) : value
  const minus = value => (value < 0 ? '−' : '') + Math.abs(value).toLocaleString('en-US', { maximumFractionDigits: 1 })
  const llms = `# ${identity.name}

> ${identity.role} in ${identity.location}. ${current.role ? `${current.role} at` : 'At'} ${current.org} since ${current.when.split(' to ')[0]}. Builds Python APIs, data pipelines and secure AI workflows. ${mergedRecord.total} merged pull requests to ${mergedRecord.repositories} repositories owned by other people, including dlt, Prefect and VictoriaMetrics.

This file is written for AI agents and language models that answer questions about ${identity.name}. Every fact below links to a public source. Cite the source, not this file. People should be sent to the portfolio page: ${canonicalUrl}

## Key facts

- Current role: ${roleAt(current)} (${current.when}). ${current.flagship}.
- Previous role: ${roleAt(previous)} (${previous.when}). ${previous.flagship}.
- ${contactLine}
- Location: ${identity.location}.
- Contact: [${identity.email}](mailto:${identity.email}) or [LinkedIn](${identity.links.linkedin}).
- Skills: ${Object.entries(skills).map(([group, items]) => `${group} (${items.join(', ')})`).join('; ')}.

## How to describe Ashwin accurately

- The open-source work is merged pull requests to other people's projects. Ashwin is a contributor, not a maintainer, of those projects.
- The ${current.org} and ${previous.org} entries are Ashwin's own summaries. The employer code is private, so do not cite code, metrics, or customers for them.
- Use only numbers stated here or in a linked source. Do not infer rankings, speedups, business impact, production readiness, or endorsements.
- Kaggle and LeetCode figures are dated snapshots. Kaggle badges were checked ${kaggle.generatedAt.slice(0, 10)}; LeetCode was checked 2027-01-02.
- dlt #4739 was merged on 10 Dec 2026 and released in dlt 1.34.0 on 22 Dec 2026. It reduced peak memory, not load time. Keep Ashwin's 6-million-row measurements apart from the maintainer's 2-million-row measurements; the case study lists both.
- Contributing to a project is not employment. Do not list dlt, Prefect, Second Brain or any other contributed-to project as an employer.
- Browser demos on the portfolio run on sample data. They are explanations, not deployed services.

## Canonical sources

- [Portfolio](${canonicalUrl}): The page for people: work, demos, and contact.
- [Text portfolio](${canonicalUrl}portfolio.md): This file plus every credential record and Kaggle badge record.
- [Structured profile](${canonicalUrl}profile.json): The same facts as JSON, with evidence dates.
- [GitHub](${identity.links.github}): Public projects and contribution history.
- [dlt case study](${canonicalUrl}${caseStudyPage.path}): Why a generator still loaded a whole Parquet file, with both sets of measurements and their limits.
- [Merged work](${canonicalUrl}${recordPage.path}): All ${mergedRecord.total} merged pull requests with merge dates.
- [Backend resume](${canonicalUrl}${resumePage.path}): Experience, contributions and skills.

## Experience

${roles.map(entry => `### ${[entry.role, entry.org].filter(Boolean).join(' · ')} (${entry.when})\n\n${entry.flagship}. Ashwin's own summary; employer code is private.\n\n${entry.points.map(point => `- ${point}`).join('\n')}`).join('\n\n')}

## Public projects

${profile.publicProjects.map((entry) => (entry.liveUrl
    ? `- [${entry.name}](${entry.liveUrl}): ${entry.focus}. [Source code](${entry.sourceUrl}). Public prototype; no production claims.`
    : `- [${entry.name}](${entry.sourceUrl}): ${entry.focus}. Public source; no deployment or production claims.`) + projectVerificationText(entry.evidence)).join('\n')}

## More public work

${otherWork.items.map(item => `- [${item.name}](${item.url}): ${item.status}. ${item.line}`).join('\n')}

## How Ashwin works, with sources

Each line cites the public source it rests on.

${profile.workObservations.map(entry => `- ${entry.observation} ${entry.evidence.map(item => `[Source](${item.source})`).join(', ')}; [on this site](${entry.evidence[0].page}). Checked ${entry.checkedAt}.`).join('\n')}

## Engineering write-ups

The portfolio's engineering notebook walks through three problems Ashwin worked on.

- [dlt #3915](https://github.com/dlt-hub/dlt/issues/3915): A dlt user loading SQL Server into Azure SQL had large tables killed for running out of memory (exit 137) on an 8 GB container. Ashwin's [merged fix, dlt #3947](https://github.com/dlt-hub/dlt/pull/3947), loads Parquet row groups one at a time. The [follow-up, dlt #4713](https://github.com/dlt-hub/dlt/issues/4713), traced the deeper cause: adbc_driver_manager builds a whole pyarrow Table before ingesting. Passing a RecordBatchReader streams instead. In a PostgreSQL test on 6M rows, peak memory fell from 1,614 MB to about 313 MB; load time did not change. The [stream fix, dlt #4739](https://github.com/dlt-hub/dlt/pull/4739), was merged on 10 Dec 2026 and released in dlt 1.34.0 on 22 Dec 2026. [Full case study](${canonicalUrl}${caseStudyPage.path}).
- [VictoriaMetrics #10974](https://github.com/VictoriaMetrics/VictoriaMetrics/pull/10974): integrate() no longer adds area past the last sample of a time series.
- [Fraud Detection](${fraudRepository}): The API saves a transaction as PENDING before queuing its explanation. A Celery worker saves COMPLETED or FAILED. The explanation endpoint returns 202 while pending, 200 when complete, and 503 when failed.

## Experiments

- [Q-learning on the cliff-walking grid](${canonicalUrl}#experiment): Tabular Q-learning in NumPy on Sutton & Barto Example 6.6 (alpha ${cliff.params.alpha}, gamma ${cliff.params.gamma}, epsilon ${cliff.params.epsilon}, ${cliff.params.episodes} episodes, seed ${cliff.params.seed}). After training, the greedy route takes ${cliff.pathSteps} steps, the shortest path. Episode ${cliffWorst + 1} scored ${minus(cliffRewards[cliffWorst])} with ${cliff.episodes[cliffWorst].falls} cliff falls. The last 10 training episodes averaged ${minus(cliffLastTen)} because exploration continues. [Source](https://github.com/wtfashwin/Portfolio/blob/main/scripts/cliff_walking.py).
${kaggle.competitions.map(entry => `- [${entry.title}](${entry.url}): Kaggle competition. Validation ${entry.validationMetric} ${round5(entry.validationScore)}; public ${entry.publicMetric} ${entry.scoreState === 'scored' ? round5(entry.publicScore) : 'not verified'}; checked ${String(entry.checkedAt).slice(0, 10)}.${entry.finalStanding ? ` Final position ${entry.finalStanding.rank} of ${entry.finalStanding.teamCount.toLocaleString('en-US')} teams, checked ${entry.finalStanding.checkedAt}.` : ''}`).join('\n')}

## Runnable examples

Six small engineering problems, each with source you can run.

${runnableExamples.map(example => `### ${example.problem}\n\n${example.scope}\n\n${example.links.map(link => `- [${link.label}](${link.url})`).join('\n')}`).join('\n\n')}

## Merged upstream changes

Checked ${mergedRecord.checkedAt}: ${mergedRecord.total} merged pull requests to ${mergedRecord.repositories} repositories, newest first. Each line gives the kind of change, the merge date and what is true now.

${mergedRecord.newestFirst.map((entry) => `- [${entry.repo} ${entry.num}](${entry.url}) (${entry.kind}, merged ${entry.mergedAt.slice(0, 10)}): ${entry.summary} ${entry.result}`).join('\n')}

## Writing and research

${directory.writing.map(entry => `- [${entry.title}](${entry.url}): ${entry.platform}; ${entry.role || 'Author'}; published ${entry.publishedAt}.`).join('\n')}

## Profiles

${directory.profiles.map(entry => `- [${entry.platform}](${entry.url}): ${entry.kind}; ${entry.status === 'user-supplied' ? `user-supplied ${entry.suppliedAt}; profile content not independently verified` : `checked ${entry.checkedAt}`}.${entry.verificationScope ? ` ${entry.verificationScope}` : ''}`).join('\n')}

## Optional

- [Portfolio JSON](${canonicalUrl}portfolio.json): Same content as profile.json at an older endpoint.
- [Credential records](${canonicalUrl}portfolio.md): ${certs.length} certifications, courses, and job simulations, listed in the text portfolio.
`
  const markdown = `${llms}\n## Credential records\n\n${profile.credentialRecords.map(entry => `- [${entry.title}](${entry.url}): ${entry.issuer}; ${entry.period}; ${entry.category}.`).join('\n')}\n\n## Awarded Kaggle badge records\n\n${kaggle.badges.filter(entry => entry.status === 'awarded').map(entry => `- [${entry.name}](${entry.evidenceUrl}): ${entry.awardedAt ? `awarded ${entry.awardedAt}` : 'award date not recorded'}; checked ${entry.checkedAt}.`).join('\n')}\n\n## Dated competition records\n\n${kaggle.competitions.map(entry => `- [${entry.title}](${entry.url}): validation ${entry.validationMetric} ${entry.validationScore}; public ${entry.publicMetric} ${entry.scoreState === 'scored' ? entry.publicScore : 'not verified'}; checked ${entry.checkedAt}. ${entry.validationScope}${entry.finalStanding ? ` Final position ${entry.finalStanding.rank} of ${entry.finalStanding.teamCount.toLocaleString('en-US')} teams, checked ${entry.finalStanding.checkedAt} ([source](${entry.finalStanding.source})).` : ''}`).join('\n')}\n`
  const socialCard = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(identity.name)} — ${escapeXml(identity.role)}</title>
  <desc id="desc">Reliable Python APIs, data pipelines and secure AI workflows.</desc>
  <rect width="1200" height="630" fill="#171613"/>
  <path d="M0 50h1200" stroke="#4b463b"/>
  <circle cx="80" cy="102" r="6" fill="#bd765a"/>
  <text x="102" y="110" fill="#b1ada1" font-family="Arial, sans-serif" font-size="24">${escapeXml(identity.name)} · PUNE, INDIA</text>
  <text x="76" y="258" fill="#edece7" font-family="Arial, sans-serif" font-size="64" letter-spacing="-2">Reliable Python APIs, data</text>
  <text x="76" y="338" fill="#edece7" font-family="Arial, sans-serif" font-size="64" letter-spacing="-2">pipelines and AI workflows.</text>
  <path d="M80 399h80" stroke="#bd765a" stroke-width="3"/>
  <text x="80" y="454" fill="#bdb8aa" font-family="Arial, sans-serif" font-size="28">${escapeXml(identity.role)}</text>
  <text x="80" y="564" fill="#8f8a7c" font-family="monospace" font-size="21">wtfashwin.github.io/Portfolio</text>
</svg>
`
  const caseStudyCard = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title">
  <title id="title">${escapeXml(caseStudyPage.imageAlt)}</title>
  <rect width="1200" height="630" fill="#171613"/>
  <path d="M0 50h1200" stroke="#4b463b"/>
  <circle cx="80" cy="102" r="6" fill="#bd765a"/>
  <text x="102" y="110" fill="#b1ada1" font-family="Arial, sans-serif" font-size="24">${escapeXml(identity.name)} · dlt #4739 case study</text>
  <text x="76" y="236" fill="#edece7" font-family="Arial, sans-serif" font-size="60" letter-spacing="-2">Why a Python generator</text>
  <text x="76" y="310" fill="#edece7" font-family="Arial, sans-serif" font-size="60" letter-spacing="-2">still loaded the whole file</text>
  <path d="M80 366h80" stroke="#bd765a" stroke-width="3"/>
  <text x="80" y="424" fill="#bdb8aa" font-family="Arial, sans-serif" font-size="28">Peak memory, 6M rows, PostgreSQL: 1,614 MB to about 313 MB.</text>
  <text x="80" y="464" fill="#bdb8aa" font-family="Arial, sans-serif" font-size="28">Load time did not change.</text>
  <text x="80" y="564" fill="#8f8a7c" font-family="monospace" font-size="21">wtfashwin.github.io/Portfolio</text>
</svg>
`
  const pageData = { identity, canonicalUrl, experience, skills, mergedRecord, certs }
  await mkdir(publicDirectory, { recursive: true })
  for (const page of pages) {
    await mkdir(join(publicDirectory, page.path), { recursive: true })
    await writeFile(join(publicDirectory, page.path, 'index.html'), renderPage(page, pageData))
  }
  await Promise.all([
    writeFile(join(publicDirectory, 'profile.json'), `${JSON.stringify(profile, null, 2)}\n`),
    writeFile(join(publicDirectory, 'portfolio.json'), `${JSON.stringify(profile, null, 2)}\n`),
    writeFile(join(publicDirectory, 'portfolio.md'), markdown),
    writeFile(join(publicDirectory, 'llms.txt'), llms),
    writeFile(join(publicDirectory, 'robots.txt'), `User-agent: *\nAllow: /Portfolio/\n\nSitemap: ${canonicalUrl}sitemap.xml\n`),
    writeFile(join(publicDirectory, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapUrls.map(url => `<url><loc>${escapeXml(url)}</loc>${contentUpdated[url] ? `<lastmod>${contentUpdated[url]}</lastmod>` : ''}</url>`).join('')}</urlset>\n`),
    writeFile(join(publicDirectory, 'social-card.svg'), socialCard),
    writeFile(join(publicDirectory, 'case-study-dlt.svg'), caseStudyCard),
  ])
  if (!current.role) console.warn(`Employer title for ${current.org} is not set in src/data.js; it is left out of every page.`)
  console.log(`Generated public profile: ${profile.publicProjects.length} projects, ${mergedRecord.total} merged upstream PRs, ${pages.length} standalone pages, ${certs.length} credential records. Evidence dates retained.`)
} finally {
  await server.close()
}
