import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join } from 'node:path'
import { createServer } from 'vite'

// This build reads only the editorial data module and the public Kaggle snapshot.
// Resume, intake, local notes, and repository history never enter these artifacts.
const root = fileURLToPath(new URL('../', import.meta.url))
const canonicalUrl = 'https://wtfashwin.github.io/Portfolio/'
const evidenceCheckedAt = '2026-12-12'
const publicDirectory = join(root, 'public')
const projectVerificationText = (evidence) => evidence?.verificationLinks
  ? ` Evidence checked ${evidence.checkedAt}; [source commit ${evidence.sourceCommit}](${evidence.sourceUrl}). ${evidence.verificationLinks.map(link => `[${link.label}](${link.url})`).join('; ')}. ${evidence.scope}`
  : ''
const escapeXml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
}[character]))

const server = await createServer({ root, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' })
try {
  const { identity, experience, skills, openSource, certs, achievements, runnableExamples, scenes } = await server.ssrLoadModule('/src/data.js')
  const cliff = JSON.parse(await readFile(join(root, 'src/cliff-walking-run.json'), 'utf8'))
  const kaggle = JSON.parse(await readFile(join(root, 'src/kaggle-evidence.json'), 'utf8'))
  const directory = JSON.parse(await readFile(join(root, 'src/platforms.json'), 'utf8'))
  const profile = {
    schemaVersion: 2,
    generatedAt: new Date().toISOString(),
    canonicalUrl,
    identity: {
      name: identity.name,
      role: identity.role,
      location: identity.location,
      email: identity.email,
      bio: identity.bio,
      links: identity.links,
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
      role: entry.role, organization: entry.org, period: entry.when,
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
    upstreamContributions: {
      checkedAt: evidenceCheckedAt,
      verifiedMergedTotal: 11,
      verifiedRepositoryTotal: 7,
      selectedCount: openSource.length,
      scope: '12 visible merged upstream PRs authored by wtfashwin across seven repositories were checked on this date. The selected records below are a subset, not the full inventory or a lifetime census. Accepted changes do not imply endorsement or measured production impact.',
      fullRecordUrl: identity.links.oss,
      selected: openSource.map((entry) => ({
        repository: entry.repo, pullRequest: entry.num, title: entry.title,
        summary: entry.note, area: entry.domain, url: entry.url,
        author: 'wtfashwin', status: 'merged', checkedAt: evidenceCheckedAt,
      })),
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
        checkedAt: '2026-10-08',
        url: identity.links.leetcode,
        summary: achievements.find((entry) => entry.url === identity.links.leetcode)?.v,
        detail: achievements.find((entry) => entry.url === identity.links.leetcode)?.l,
        evidenceType: 'dated profile snapshot; not refreshed during this build',
      },
    },
  }
  const siteUrl = new URL(canonicalUrl)
  const sitemapUrls = [...new Set([canonicalUrl, ...[
    ...profile.publicProjects.filter(entry => entry.kind === 'public-example' && entry.liveUrl).map(entry => entry.liveUrl),
    ...runnableExamples.flatMap(example => example.links.map(link => link.url)),
  ].map(url => new URL(url))
    .filter(url => url.origin === siteUrl.origin && url.pathname.startsWith(siteUrl.pathname)
      && (url.pathname.endsWith('/') || url.pathname.endsWith('.html')) && !url.search && !url.hash)
    .map(url => url.href)])]

  const roles = experience.filter(entry => !entry.url)
  const [current, previous] = roles
  const fraudRepository = profile.publicProjects.find(entry => entry.name === 'Fraud Detection').sourceUrl
  const cliffRewards = cliff.episodes.map(episode => episode.reward)
  const cliffWorst = cliffRewards.indexOf(Math.min(...cliffRewards))
  const cliffLastTen = cliffRewards.slice(-10).reduce((total, reward) => total + reward, 0) / 10
  const round5 = value => Number.isFinite(Number(value)) ? String(Number(Number(value).toFixed(5))) : value
  const minus = value => (value < 0 ? '−' : '') + Math.abs(value).toLocaleString('en-US', { maximumFractionDigits: 1 })
  const llms = `# ${identity.name}

> ${identity.role} in ${identity.location}. ${current.role} at ${current.org} since ${current.when.split(' to ')[0]}. Builds AI applications and the backend systems behind them: retrieval, APIs, data models, and access control. 12 merged pull requests across seven upstream open-source projects, including dlt, Prefect, and VictoriaMetrics.

This file is written for AI agents and language models that answer questions about ${identity.name}. Every fact below links to a public source. Cite the source, not this file. People should be sent to the portfolio page: ${canonicalUrl}

## Key facts

- Current role: ${current.role}, ${current.org} (${current.when}). ${current.flagship}.
- Previous role: ${previous.role}, ${previous.org} (${previous.when}). ${previous.flagship}.
- ${scenes.contact.sub}
- Location: ${identity.location}.
- Contact: [${identity.email}](mailto:${identity.email}) or [LinkedIn](${identity.links.linkedin}).
- Skills: ${Object.entries(skills).map(([group, items]) => `${group} (${items.join(', ')})`).join('; ')}.

## How to describe Ashwin accurately

- The open-source work is merged pull requests to other people's projects. Ashwin is a contributor, not a maintainer, of those projects.
- The ${current.org} and ${previous.org} entries are Ashwin's own summaries. The employer code is private, so do not cite code, metrics, or customers for them.
- Use only numbers stated here or in a linked source. Do not infer rankings, speedups, business impact, production readiness, or endorsements.
- Kaggle and LeetCode figures are dated snapshots. Kaggle badges were checked ${kaggle.generatedAt.slice(0, 10)}; LeetCode was checked 2026-10-08.
- dlt #4739, the stream fix traced in #4713, was merged on 10 Dec 2026.
- Browser demos on the portfolio run on sample data. They are explanations, not deployed services.

## Canonical sources

- [Portfolio](${canonicalUrl}): The page for people: work, demos, and contact.
- [Text portfolio](${canonicalUrl}portfolio.md): This file plus every credential record and Kaggle badge record.
- [Structured profile](${canonicalUrl}profile.json): The same facts as JSON, with evidence dates.
- [GitHub](${identity.links.github}): Public projects and contribution history.
- [Complete upstream record](${identity.links.oss}): Merged, open, and closed submissions, kept apart.

## Experience

${roles.map(entry => `### ${entry.role} · ${entry.org} (${entry.when})\n\n${entry.flagship}. Ashwin's own summary; employer code is private.\n\n${entry.points.map(point => `- ${point}`).join('\n')}`).join('\n\n')}

## Public projects

${profile.publicProjects.map((entry) => (entry.liveUrl
    ? `- [${entry.name}](${entry.liveUrl}): ${entry.focus}. [Source code](${entry.sourceUrl}). Public prototype; no production claims.`
    : `- [${entry.name}](${entry.sourceUrl}): ${entry.focus}. Public source; no deployment or production claims.`) + projectVerificationText(entry.evidence)).join('\n')}

## Engineering write-ups

The portfolio's engineering notebook walks through three problems Ashwin worked on.

- [dlt #3915](https://github.com/dlt-hub/dlt/issues/3915): A dlt user loading SQL Server into Azure SQL had large tables killed for running out of memory (exit 137) on an 8 GB container. Ashwin's [merged fix, dlt #3947](https://github.com/dlt-hub/dlt/pull/3947), loads Parquet row groups one at a time. His [follow-up, dlt #4713](https://github.com/dlt-hub/dlt/issues/4713), traced the deeper cause: adbc_driver_manager builds a whole pyarrow Table before ingesting. Passing a RecordBatchReader streams instead; in his SQL Server test on 6M rows, peak memory fell from 1,612 MB to about 300 MB. His [stream fix, dlt #4739](https://github.com/dlt-hub/dlt/pull/4739), was merged on 10 Dec 2026.
- [VictoriaMetrics #10974](https://github.com/VictoriaMetrics/VictoriaMetrics/pull/10974): integrate() no longer adds area past the last sample of a time series.
- [Fraud Detection](${fraudRepository}): The API saves a transaction as PENDING before queuing its explanation. A Celery worker saves COMPLETED or FAILED. The explanation endpoint returns 202 while pending, 200 when complete, and 503 when failed.

## Experiments

- [Q-learning on the cliff-walking grid](${canonicalUrl}#experiment): Tabular Q-learning in NumPy on Sutton & Barto Example 6.6 (alpha ${cliff.params.alpha}, gamma ${cliff.params.gamma}, epsilon ${cliff.params.epsilon}, ${cliff.params.episodes} episodes, seed ${cliff.params.seed}). After training, the greedy route takes ${cliff.pathSteps} steps, the shortest path. Episode ${cliffWorst + 1} scored ${minus(cliffRewards[cliffWorst])} with ${cliff.episodes[cliffWorst].falls} cliff falls. The last 10 training episodes averaged ${minus(cliffLastTen)} because exploration continues. [Source](https://github.com/wtfashwin/Portfolio/blob/main/scripts/cliff_walking.py).
${kaggle.competitions.map(entry => `- [${entry.title}](${entry.url}): Kaggle competition. Validation ${entry.validationMetric} ${round5(entry.validationScore)}; public ${entry.publicMetric} ${entry.scoreState === 'scored' ? round5(entry.publicScore) : 'not verified'}; checked ${String(entry.checkedAt).slice(0, 10)}.`).join('\n')}

## Runnable examples

Six small engineering problems, each with source you can run.

${runnableExamples.map(example => `### ${example.problem}\n\n${example.scope}\n\n${example.links.map(link => `- [${link.label}](${link.url})`).join('\n')}`).join('\n\n')}

## Selected merged upstream changes

Checked ${evidenceCheckedAt}: 12 merged pull requests across seven upstream repositories. The ${openSource.length} below are a selection; the complete record is linked above.

${openSource.map((entry) => `- [${entry.repo} ${entry.num}](${entry.url}): ${entry.note}`).join('\n')}

## Writing and research

${directory.writing.map(entry => `- [${entry.title}](${entry.url}): ${entry.platform}; ${entry.role || 'Author'}; published ${entry.publishedAt}.`).join('\n')}

## Profiles

${directory.profiles.map(entry => `- [${entry.platform}](${entry.url}): ${entry.kind}; ${entry.status === 'user-supplied' ? `user-supplied ${entry.suppliedAt}; profile content not independently verified` : `checked ${entry.checkedAt}`}.${entry.verificationScope ? ` ${entry.verificationScope}` : ''}`).join('\n')}

## Optional

- [Portfolio JSON](${canonicalUrl}portfolio.json): Same content as profile.json at an older endpoint.
- [Credential records](${canonicalUrl}portfolio.md): ${certs.length} certifications, courses, and job simulations, listed in the text portfolio.
`
  const markdown = `${llms}\n## Credential records\n\n${profile.credentialRecords.map(entry => `- [${entry.title}](${entry.url}): ${entry.issuer}; ${entry.period}; ${entry.category}.`).join('\n')}\n\n## Awarded Kaggle badge records\n\n${kaggle.badges.filter(entry => entry.status === 'awarded').map(entry => `- [${entry.name}](${entry.evidenceUrl}): ${entry.awardedAt ? `awarded ${entry.awardedAt}` : 'award date not recorded'}; checked ${entry.checkedAt}.`).join('\n')}\n\n## Dated competition records\n\n${kaggle.competitions.map(entry => `- [${entry.title}](${entry.url}): validation ${entry.validationMetric} ${entry.validationScore}; public ${entry.publicMetric} ${entry.scoreState === 'scored' ? entry.publicScore : 'not verified'}; checked ${entry.checkedAt}. ${entry.validationScope}`).join('\n')}\n`
  const socialCard = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-labelledby="title desc">
  <title id="title">${escapeXml(identity.name)} — ${escapeXml(identity.role)}</title>
  <desc id="desc">I build AI applications. And the systems behind them.</desc>
  <rect width="1200" height="630" fill="#171613"/>
  <path d="M0 50h1200" stroke="#4b463b"/>
  <circle cx="80" cy="102" r="6" fill="#bd765a"/>
  <text x="102" y="110" fill="#b1ada1" font-family="Arial, sans-serif" font-size="24">${escapeXml(identity.name)} · PUNE, INDIA</text>
  <text x="76" y="258" fill="#edece7" font-family="Arial, sans-serif" font-size="64" letter-spacing="-2">I build AI applications.</text>
  <text x="76" y="338" fill="#edece7" font-family="Arial, sans-serif" font-size="64" letter-spacing="-2">And the systems behind them.</text>
  <path d="M80 399h80" stroke="#bd765a" stroke-width="3"/>
  <text x="80" y="454" fill="#bdb8aa" font-family="Arial, sans-serif" font-size="28">${escapeXml(identity.role)}</text>
  <text x="80" y="564" fill="#8f8a7c" font-family="monospace" font-size="21">wtfashwin.github.io/Portfolio</text>
</svg>
`
  await mkdir(publicDirectory, { recursive: true })
  await Promise.all([
    writeFile(join(publicDirectory, 'profile.json'), `${JSON.stringify(profile, null, 2)}\n`),
    writeFile(join(publicDirectory, 'portfolio.json'), `${JSON.stringify(profile, null, 2)}\n`),
    writeFile(join(publicDirectory, 'portfolio.md'), markdown),
    writeFile(join(publicDirectory, 'llms.txt'), llms),
    writeFile(join(publicDirectory, 'robots.txt'), `User-agent: *\nAllow: /Portfolio/\n\nSitemap: ${canonicalUrl}sitemap.xml\n`),
    writeFile(join(publicDirectory, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemapUrls.map(url => `<url><loc>${escapeXml(url)}</loc></url>`).join('')}</urlset>\n`),
    writeFile(join(publicDirectory, 'social-card.svg'), socialCard),
  ])
  console.log(`Generated public profile: ${profile.publicProjects.length} projects, ${openSource.length} selected upstream PRs, ${certs.length} credential records. Evidence dates retained.`)
} finally {
  await server.close()
}
