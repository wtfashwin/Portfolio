import { useEffect, useState } from 'react'
import { identity, experience, otherWork, openSource, openSourceProjects, mergedRecord, credentialGroups, principles, skills, twiggyFacts } from '../data.js'
import EngineeringNotebook from './EngineeringNotebook.jsx'
import FraudVisual from './FraudVisual.jsx'
import ProjectExplorer from './ProjectExplorer.jsx'
import { filterCredentialGroups } from './portfolio-search.js'
import { RetrievalVisual, ContextVisual } from './ProjectVisuals.jsx'
import KaggleEvidence from './KaggleEvidence.jsx'
import OnlineProfiles, { ConnectProfiles } from './OnlineProfiles.jsx'
import TwiggyVisual from './TwiggyVisual.jsx'
import RunnableExamples from './RunnableExamples.jsx'
import QLearning from './QLearning.jsx'

const { links } = identity
const caseStudyUrl = openSourceProjects.find(project => project.caseStudy).caseStudy
const External = ({ href, children, className = '' }) => <a className={className} href={href} target="_blank" rel="noreferrer">{children}<span className="external-arrow" aria-hidden="true">↗</span></a>

const findPr = (org, num) => openSource.find(pr => pr.repo.startsWith(org + '/') && pr.num === num)
const carded = new Set(openSourceProjects.flatMap(project => project.prs.map(num => findPr(project.org, num))))
const otherContributions = openSource.filter(pr => !carded.has(pr))
const MergeSymbol = () => <span className="merge-symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 6v12m0-8c0 0 12 0 12 8" /><circle cx="6" cy="4" r="2" /><circle cx="6" cy="20" r="2" /><circle cx="18" cy="20" r="2" /></svg></span>

function ProjectVerification({ name }) {
  const evidence = experience.find(project => project.org === name)?.evidence
  if (!evidence?.verificationLinks) return null
  return <div className="record-note">
    <p>Checked <time dateTime={evidence.checkedAt}>{evidence.checkedAt}</time>. Source: <External href={evidence.sourceUrl}>commit {evidence.sourceCommit.slice(0, 7)}</External>.</p>
    <p>{evidence.scope}</p>
    {evidence.verificationLinks.map(link => <p key={link.url}><External href={link.url}>{link.label}</External></p>)}
  </div>
}

function Hero() {
  return (
    <section id="hero" className="hero page-width" aria-labelledby="hero-title">
      <div className="hero-intro">
        <p className="hero-role">Python, FastAPI, PostgreSQL · Open-source contributor to dlt, Prefect and VictoriaMetrics</p>
        <h1 id="hero-title">Ashwin Upadhyay<br /><span className="hero-title-role">{identity.role}</span></h1>
        <div className="hero-bottom">
          <p>{identity.bio}</p>
          <div className="hero-actions"><a href={caseStudyUrl} className="button button-light">Read my dlt case study</a><a href="./resume/backend/" className="text-link">View backend resume</a><a href="#contact" className="text-link">Contact me</a></div>
        </div>
      </div>
      <div className="hero-workspace">
        <div className="workspace-side">
          <div className="workspace-heading"><span>Engineering notebook</span></div>
          <div className="workspace-index"><span className="index-label">Three problems, step by step</span><p>dlt running out of memory.<br />A query counting past its data.<br />Results from background jobs.</p></div>
        </div>
        <EngineeringNotebook />
      </div>
    </section>
  )
}

function Work() {
  return (
    <section id="work" className="section page-width" aria-labelledby="work-title">
      <div className="section-intro"><h2 id="work-title">Selected work</h2><p>Public projects, each linked to its source. The demos run in your browser on sample data.</p></div>
      <RunnableExamples />
      <article className="project-story" id="customer-support-system">
        <div className="project-copy">
          <p className="project-kind">Public project / AI applications</p><h3>Customer Support System</h3>
          <p className="project-lede">A support app with an AI service behind it.</p>
          <p>Document ingestion, retrieval, and tool workflows run in a FastAPI service. A TypeScript app sits in front of it.</p>
          <dl className="project-facts"><div><dt>The work</dt><dd>Streaming responses, authorization forwarding, request correlation, and readiness checks.</dd></div><div><dt>The stack</dt><dd>FastAPI, LangGraph, TypeScript</dd></div></dl>
          <External href="https://github.com/wtfashwin/Customer-Support-System" className="text-link accent-link">Explore the source</External>
          <details className="project-detail"><summary>Read the engineering details <span aria-hidden="true">+</span></summary><div><p>Retrieval covers ingestion, embeddings, and search. The public code also does JWT verification and tracing at the API boundary.</p><External href="https://github.com/wtfashwin/Customer-Support-System/blob/main/apps/aiml-service/README.md">Read the service documentation</External><ProjectVerification name="Customer Support System" /></div></details>
        </div>
        <div className="project-stage"><RetrievalVisual /></div>
      </article>
      <article className="project-story project-reverse" id="context-dock">
        <div className="project-copy">
          <p className="project-kind">Public project / Developer tools</p><h3>Context Dock</h3>
          <p className="project-lede">Task capture tied to project context.</p>
          <p>A native macOS app for writing down tasks and filing each one under its project.</p>
          <dl className="project-facts"><div><dt>The work</dt><dd>Local agent events, decision journaling, and atomic note writes.</dd></div><div><dt>The stack</dt><dd>Swift, SwiftUI, AppKit</dd></div></dl>
          <External href="https://github.com/wtfashwin/ContextDock" className="text-link accent-link">Explore the source</External>
          <details className="project-detail"><summary>Read the engineering details <span aria-hidden="true">+</span></summary><div><p>The native UI handles task capture and project selection. Local event handling and atomic note writes are in the source.</p><p>The browser demo is a small copy of the capture flow. It saves notes in your browser, not in the macOS app.</p><External href="https://github.com/wtfashwin/ContextDock/blob/main/README.md">Read the setup and implementation</External><ProjectVerification name="Context Dock" /></div></details>
        </div>
        <div className="project-stage context-stage"><ProjectExplorer><ContextVisual /></ProjectExplorer></div>
      </article>
      <article className="project-story" id="fraud-detection">
        <div className="project-copy">
          <p className="project-kind">Public project / Machine learning systems</p><h3>Fraud Detection</h3>
          <p className="project-lede">Scoring plus saved explanations.</p>
          <p>A credit-card feature scoring API with asynchronous model explanations. The score, the queued job, and the saved result each have a defined response.</p>
          <dl className="project-facts"><div><dt>The work</dt><dd>Validated inputs, background explanations, readiness checks, and bounded input-drift monitoring.</dd></div><div><dt>The stack</dt><dd>FastAPI, Celery, Redis, PostgreSQL</dd></div></dl>
          <External href="https://github.com/wtfashwin/fraud-detection" className="text-link accent-link">Explore the source</External>
          <details className="project-detail"><summary>Read the engineering details <span aria-hidden="true">+</span></summary><div><p>The API accepts 30 ordered features. A Celery worker uses the same saved preprocessing bundle and persists explanation state in PostgreSQL. Pending, completed, failed, and duplicate-ID responses are distinct.</p><p>Linear explanations give each feature’s contribution in log-odds relative to a scaled zero reference. They say nothing about causes. Input-drift monitoring checks a bounded Redis window without blocking scoring.</p><p>A separate tuned XGBoost experiment reports ROC AUC 0.973709 on a 56,962-row historical holdout. It is a different artifact from the packaged demonstration model and says nothing about production performance.</p><External href="https://github.com/wtfashwin/fraud-detection/blob/4c7cd588c607bac7b47669ca51f711c4faec2417/docs/benchmark-results.md">Read the benchmark and its limits</External><br /><External href="https://github.com/wtfashwin/fraud-detection/pkgs/container/fraud-api">Published container package</External></div></details>
        </div>
        <div className="project-stage fraud-stage"><FraudVisual /></div>
      </article>
      <article className="project-story project-reverse" id="twiggy-genie">
        <div className="project-copy">
          <p className="project-kind">Public project / AI applications</p><h3>Twiggy Genie</h3>
          <p className="project-lede">Order food from any AI assistant.</p>
          <p>Twiggy Genie is a food-ordering app with an MCP server and its own chat agent. Safety rules for allergies, diet and large totals run in code, not in the prompt.</p>
          <dl className="project-facts"><div><dt>The work</dt><dd>{twiggyFacts.mcpTools} MCP tools, a single-use confirmation id for every order, group orders, and a 100% coverage gate.</dd></div><div><dt>The stack</dt><dd>Next.js, TypeScript, MCP, PostgreSQL, Drizzle, Vercel AI SDK</dd></div></dl>
          <External href="https://github.com/wtfashwin/twiggy-genie" className="text-link accent-link">Explore the source</External>
          <details className="project-detail"><summary>Read the engineering details <span aria-hidden="true">+</span></summary><div><p>The server checks allergies and diet before a dish reaches the cart, and asks a second time above {twiggyFacts.secondYesAbove}. A preview returns a single-use confirmation id that expires after {twiggyFacts.confirmationMinutes} minutes.</p><External href="https://github.com/wtfashwin/twiggy-genie/blob/f3220f69a64d3af4433f8ffc9d495ab5b96fb823/README.md#safety">Read the safety rules</External><p>Restaurant text is scanned for hidden instructions. Look-alike Cyrillic and Greek letters and spaced-out words are read as plain Latin before the rules run. Flagged sentences are removed.</p><External href="https://github.com/wtfashwin/twiggy-genie/blob/f3220f69a64d3af4433f8ffc9d495ab5b96fb823/src/core/sanitize.ts#L45-L101">Read the scanner</External><p>Recorded evals, 26 Dec 2026: a local model passed 30 of 33 requests and Gemini 2.5 Flash passed the 7 chats it ran, with no safety breaks. Not every run finished all of its tasks.</p><External href="https://github.com/wtfashwin/twiggy-genie/tree/f3220f69a64d3af4433f8ffc9d495ab5b96fb823/evals/results">Read the eval results</External><ProjectVerification name="Twiggy Genie" /></div></details>
        </div>
        <div className="project-stage"><TwiggyVisual /></div>
      </article>
      <h3 className="oss-more">More public work</h3>
      <ul className="other-work">{otherWork.items.map(item => <li key={item.url}><External href={item.url} className="text-link accent-link">{item.name}</External><span className="other-work-status">{item.status}</span><span>{item.line}</span></li>)}</ul>
    </section>
  )
}

function Proof() {
  return (
    <section id="proof" className="section page-width" aria-labelledby="proof-title">
      <div className="section-intro"><h2 id="proof-title">Open source</h2><p>Fixes merged into projects I don’t own. Each link opens the pull request and its review.</p></div>
      <div className="proof-summary"><p><strong>{mergedRecord.total} merged pull requests</strong><span>to {mergedRecord.repositories} repositories I don’t own</span></p><a href="./open-source/" className="text-link">The complete record</a></div>
      <div className="oss-grid">{openSourceProjects.map(project => <article className="oss-card" key={project.name}>
        <p className="oss-org">{project.org} / {project.name}</p>
        <h3>{project.result}</h3>
        <p className="oss-how">{project.how}</p>
        <ul className="oss-tags" aria-label="Technologies">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        <div className="oss-links">{project.prs.map(num => { const pr = findPr(project.org, num); return <External key={num} href={pr.url} className="text-link accent-link"><MergeSymbol />PR {num}</External> })}{project.caseStudy && <a href={project.caseStudy} className="text-link accent-link">Read the case study</a>}</div>
      </article>)}</div>
      <h3 className="oss-more">Also merged</h3>
      <div className="contribution-list">{otherContributions.map(item => <External key={item.url} href={item.url} className="contribution"><span className="contribution-project"><MergeSymbol /><strong>{item.repo.split('/').pop()}</strong><span className="pr-number">{item.num}</span></span><span className="contribution-note">{item.note}</span><span className="merged-label">Merged</span></External>)}</div>
      <p className="record-note">Merge status checked on <time dateTime={mergedRecord.checkedAt}>{mergedRecord.checkedAt}</time>. These are contributions, not employment.</p>
    </section>
  )
}

function Practice() {
  const selected = [principles[0], principles[1], principles[3]]
  return <section id="practice" className="practice-band" aria-labelledby="practice-title"><div className="page-width practice-inner"><div className="practice-heading"><p className="section-label">How I work</p><h2 id="practice-title">I start with<br />what can break.</h2><p>Before writing code, I decide what happens on a timeout, a denied request, and a retry.</p></div><div className="principles">{selected.map((p) => <article key={p.k}><h3>{p.k}</h3><p>{p.v}</p></article>)}</div></div></section>
}

function Credentials() {
  const [credentialQuery, setCredentialQuery] = useState('')
  const [credentialIssuer, setCredentialIssuer] = useState('')
  const filteredGroups = filterCredentialGroups(credentialGroups, credentialQuery, credentialIssuer)
  const matchCount = filteredGroups.reduce((total, group) => total + group.items.length, 0)
  const issuers = [...new Set(credentialGroups.flatMap(group => group.items.map(item => item.issuer)))].sort()
  const count = credentialGroups.reduce((total, group) => total + group.items.length, 0)
  return (
    <section id="credentials" className="section credentials-section page-width" aria-labelledby="credentials-title">
      <div className="section-intro"><h2 id="credentials-title">Credentials and practice</h2><p>Certifications, Kaggle experiments, and coding profiles, each linked to its source.</p></div>
      <details className="record-disclosure" id="certifications-list"><summary><span>Certifications & learning<span>{count} linked records across cloud, AI, data, and security</span></span><span className="disclosure-plus" aria-hidden="true">+</span></summary><div className="disclosure-body"><form className="credential-filters" role="search" aria-label="Filter credential records" onSubmit={event => event.preventDefault()}><label>Search credentials<input type="search" value={credentialQuery} onChange={event => setCredentialQuery(event.target.value)} placeholder="Title, technology, or subject" /></label><label>Issuer<select value={credentialIssuer} onChange={event => setCredentialIssuer(event.target.value)}><option value="">All issuers</option>{issuers.map(issuer => <option key={issuer} value={issuer}>{issuer}</option>)}</select></label><button type="button" onClick={() => { setCredentialQuery(''); setCredentialIssuer('') }}>Clear filters</button></form><p className="credential-match-count" role="status">{matchCount} of {count} records</p>{!filteredGroups.length && <p className="credential-empty">No credentials match these filters. Try another subject or clear the filters.</p>}{filteredGroups.map((group) => <section className="credential-group" key={group.id}><h3>{group.title}<span>{group.items.length}</span></h3><div className="credential-grid">{group.items.map((c) => <article className="credential-card" key={c.issuer + '-' + c.items}><External href={c.url} className="credential-main"><div className="credential-meta"><span className="credential-mark" aria-hidden="true">{c.mark}</span><span>{c.issuer}</span><time>{c.when}</time></div><h4>{c.items}</h4><p>{c.summary}</p><span className="credential-open">Open credential</span></External>{c.verificationUrl && <External href={c.verificationUrl} className="credential-verify">Credly verification</External>}</article>)}</div></section>)}</div></details>
      <details className="record-disclosure"><summary><span>Experiments & competitive practice<span>Kaggle notebooks, competition records, and coding profiles</span></span><span className="disclosure-plus" aria-hidden="true">+</span></summary><div className="disclosure-body"><KaggleEvidence /><div className="practice-profiles"><External href={links.leetcode}>LeetCode profile</External><External href={links.geeksforgeeks}>GeeksforGeeks profile</External><External href={links.credly}>Credly records</External></div></div></details>
      <details className="record-disclosure"><summary><span>Tools & working knowledge<span>Application code, backend services, data, and delivery</span></span><span className="disclosure-plus" aria-hidden="true">+</span></summary><div className="disclosure-body skills-grid">{Object.entries(skills).map(([group, items]) => <div key={group}><h3>{group}</h3><p>{items.join(', ')}</p></div>)}</div></details>
      <OnlineProfiles />
    </section>
  )
}

function About() {
  return <section id="about" className="section page-width about-section" aria-labelledby="about-title"><div className="about-intro"><p className="section-label">Ashwin Upadhyay</p><h2 id="about-title">About me</h2><p>I build backend services and the AI features that depend on them. Day to day that means APIs, data models, background jobs, retrieval and tests.</p><p>Based in Pune, India. B.E. Information Technology, SPPU, CGPA 7.31 (First Class).</p><p><a href="./resume/backend/" className="text-link accent-link">View backend resume</a></p><External href={links.linkedin} className="text-link accent-link">Connect on LinkedIn</External></div><div className="experience-list"><p className="section-label">Professional experience</p>{experience.filter(x => !x.url).map((x) => <article key={x.org}><div><h3>{x.org}</h3><span>{x.when}</span></div>{x.role && <h4>{x.role}</h4>}<p>{x.flagship}</p><ul>{x.points.map(p => <li key={p}>{p}</li>)}</ul></article>)}</div></section>
}

function Contact() {
  return <footer id="contact" className="contact-section"><div className="page-width"><div className="contact-main"><p className="section-label">Contact</p><h2>Send me<br />a message.</h2><a href={'mailto:' + identity.email} className="button button-light">Email me <span aria-hidden="true">↗</span></a><a className="contact-email" href={'mailto:' + identity.email}>{identity.email}</a></div><div className="footer-bottom"><p>Ashwin Upadhyay <span>{identity.location}</span></p><a href="#hero" className="back-top">Back to top <span aria-hidden="true">↑</span></a></div></div></footer>
}

export default function Overlay() {
  useEffect(() => {
    const revealHash = () => {
      let id
      try { id = decodeURIComponent(window.location.hash.slice(1)) } catch { return }
      const target = id && document.getElementById(id)
      if (!target) return
      if (target.tagName === 'DETAILS') target.open = true
      let ancestor = target.parentElement
      while (ancestor) { if (ancestor.tagName === 'DETAILS') ancestor.open = true; ancestor = ancestor.parentElement }
      target.scrollIntoView({ behavior: 'auto' })
    }
    revealHash()
    window.addEventListener('hashchange', revealHash)
    return () => window.removeEventListener('hashchange', revealHash)
  }, [])
  return <><main id="main" tabIndex={-1}><Hero /><Proof /><About /><Work /><Practice /><QLearning /><Credentials /><ConnectProfiles /></main><Contact /></>
}
