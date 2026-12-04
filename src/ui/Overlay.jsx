import { useEffect, useState } from 'react'
import { identity, experience, openSource, credentialGroups, profileLinks, principles, skills } from '../data.js'
import EngineeringNotebook from './EngineeringNotebook.jsx'
import FraudVisual from './FraudVisual.jsx'
import ProjectExplorer from './ProjectExplorer.jsx'
import { filterCredentialGroups } from './portfolio-search.js'
import { RetrievalVisual, ContextVisual } from './ProjectVisuals.jsx'
import KaggleEvidence from './KaggleEvidence.jsx'
import OnlineProfiles from './OnlineProfiles.jsx'
import RunnableExamples from './RunnableExamples.jsx'

const { links } = identity
const External = ({ href, children, className = '' }) => <a className={className} href={href} target="_blank" rel="noreferrer">{children}<span className="external-arrow" aria-hidden="true">↗</span></a>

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
        <p className="hero-role">AI systems & backend engineering</p>
        <h1 id="hero-title">I build AI applications<br />and the systems behind them.</h1>
        <div className="hero-bottom">
          <p>Retrieval, APIs, data, and access controls,<br className="desktop-break" /> from the first idea to working software.</p>
          <div className="hero-actions"><a href="#work" className="button button-light">Explore the work <span aria-hidden="true">↓</span></a><External href={links.github} className="text-link">GitHub</External></div>
        </div>
      </div>
      <div className="hero-workspace">
        <div className="workspace-side">
          <div className="workspace-heading"><span className="work-symbol" aria-hidden="true"><i /><i /><i /></span><span>Engineering notebook</span></div>
          <div className="workspace-index"><span className="index-label">In the notebook</span><p>Bounding memory in dlt.<br />Fixing an integration query.<br />Saving async results.</p></div>
          <div className="workspace-foot"><span>Three short write-ups,<br />each with a small demo.</span><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M12 82C12 44 41 15 79 15M39 82C39 59 56 42 79 42M66 82C66 74 71 69 79 69" /><circle cx="79" cy="15" r="3" /><circle cx="79" cy="42" r="3" /><circle cx="79" cy="69" r="3" /></svg></div>
        </div>
        <EngineeringNotebook />
      </div>
      <div className="hero-caption"><span>Each demo has controls you can change.</span><span>{identity.location}</span></div>
    </section>
  )
}

function Work() {
  return (
    <section id="work" className="section page-width" aria-labelledby="work-title">
      <div className="section-intro"><h2 id="work-title">Selected work</h2><p>I work on the application and the services beneath it. Try the browser demos, change the inputs, and read the public code for each project.</p></div>
      <RunnableExamples />
      <div className="rx-tools">
      {experience.filter(item => ['public-tool', 'public-example'].includes(item.kind)).map(tool => <article className="public-tool-entry rx-tool" id={tool.id} key={tool.url}>
        <div className="project-copy">
          <p className="project-kind">{tool.kind === 'public-example' ? 'Synthetic example / CSV reporting' : 'Free tool / Public validation prototype'}</p>
          <h3>{tool.org}</h3>
          <p className="project-lede">{tool.flagship}</p>
          {tool.points.map(point => <p key={point}>{point}</p>)}
        </div>
        <div className="public-tool-links">
          {tool.kind === 'public-example'
            ? <a href={tool.liveUrl} className="text-link accent-link">View the synthetic CSV reporting example <span className="external-arrow" aria-hidden="true">↗</span></a>
            : <External href={tool.liveUrl} className="text-link accent-link">Open the free invoice follow-up tool</External>}
          <External href={tool.url} className="text-link">Read the source and documentation</External>
        </div>
      </article>)}
      </div>
      <article className="project-story" id="customer-support-system">
        <div className="project-copy">
          <p className="project-kind">Public project / AI applications</p><h3>Customer Support System</h3>
          <p className="project-lede">A support app with an AI service behind it.</p>
          <p>A support application with document ingestion, retrieval, and tool workflows in a FastAPI AI service, plus a TypeScript application.</p>
          <dl className="project-facts"><div><dt>The work</dt><dd>Streaming responses, authorization forwarding, request correlation, and readiness checks.</dd></div><div><dt>The stack</dt><dd>FastAPI, LangGraph, TypeScript</dd></div></dl>
          <External href="https://github.com/wtfashwin/Customer-Support-System" className="text-link accent-link">Explore the source</External>
          <details className="project-detail"><summary>Read the engineering details <span aria-hidden="true">+</span></summary><div><p>Retrieval covers ingestion, embeddings, and search. The public code also does JWT verification and tracing at the API boundary.</p><p>The browser demo searches six project-summary passages by keyword. The real service uses ingestion, embeddings, and retrieval, as the source documents. I make no claims about deployment scale or business impact.</p><External href="https://github.com/wtfashwin/Customer-Support-System/blob/main/apps/aiml-service/README.md">Read the service documentation</External><ProjectVerification name="Customer Support System" /></div></details>
        </div>
        <div className="project-stage"><ProjectExplorer kind="retrieval"><RetrievalVisual /></ProjectExplorer></div>
      </article>
      <article className="project-story project-reverse" id="context-dock">
        <div className="project-copy">
          <p className="project-kind">Public project / Developer tools</p><h3>Context Dock</h3>
          <p className="project-lede">Task capture tied to project context.</p>
          <p>A native macOS tool for capturing tasks and matching them to project context.</p>
          <dl className="project-facts"><div><dt>The work</dt><dd>Local agent events, decision journaling, and atomic note writes.</dd></div><div><dt>The stack</dt><dd>Swift, SwiftUI, AppKit</dd></div></dl>
          <External href="https://github.com/wtfashwin/ContextDock" className="text-link accent-link">Explore the source</External>
          <details className="project-detail"><summary>Read the engineering details <span aria-hidden="true">+</span></summary><div><p>The native UI handles task capture and project selection. Local event handling and atomic note writes are in the source.</p><p>The browser demo captures and exports real notes stored on this device. It is a separate sketch of the native app’s workflow.</p><External href="https://github.com/wtfashwin/ContextDock/blob/main/README.md">Read the setup and implementation</External><ProjectVerification name="Context Dock" /></div></details>
        </div>
        <div className="project-stage context-stage"><ProjectExplorer kind="context"><ContextVisual /></ProjectExplorer></div>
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
    </section>
  )
}

function Proof() {
  return (
    <section id="proof" className="section page-width" aria-labelledby="proof-title">
      <div className="section-intro"><h2 id="proof-title">Open source contributions</h2><p>Merged pull requests to tools other engineers use. Each link opens the pull request and its review.</p></div>
      <div className="proof-summary"><p><strong>11 merged pull requests</strong><span>across seven upstream projects</span></p><External href={links.oss} className="text-link">The complete record</External></div>
      <div className="contribution-list">{openSource.map((item) => <External key={item.num} href={item.url} className="contribution"><span className="contribution-project"><span className="merge-symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 6v12m0-8c0 0 12 0 12 8" /><circle cx="6" cy="4" r="2" /><circle cx="6" cy="20" r="2" /><circle cx="18" cy="20" r="2" /></svg></span><strong>{item.repo.split('/').pop()}</strong><span className="pr-number">{item.num}</span></span><span className="contribution-note">{item.note}</span><span className="merged-label">Merged</span></External>)}</div>
      <p className="record-note">Merge status as of October 12, 2026.</p>
    </section>
  )
}

function Practice() {
  const selected = [principles[0], principles[1], principles[3]]
  return <section id="practice" className="practice-band" aria-labelledby="practice-title"><div className="page-width practice-inner"><div className="practice-heading"><p className="section-label">How I work</p><h2 id="practice-title">I start with<br />what can break.</h2><p>I decide how correctness, access, and recovery work before I write the implementation.</p></div><div className="principles">{selected.map((p) => <article key={p.k}><h3>{p.k}</h3><p>{p.v}</p></article>)}</div></div></section>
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
  return <section id="about" className="section page-width about-section" aria-labelledby="about-title"><div className="about-intro"><p className="section-label">Ashwin Upadhyay</p><h2 id="about-title">About me</h2><p>I build AI applications and the backend systems behind them. Day to day that means retrieval, APIs, data models, interfaces, and tests.</p><p>Based in Pune, India. B.E. Information Technology, SPPU, 8.53 CGPA.</p><External href={links.linkedin} className="text-link accent-link">Connect on LinkedIn</External></div><div className="experience-list"><p className="section-label">Professional experience</p>{experience.filter(x => !x.url).map((x) => <article key={x.org}><div><h3>{x.org}</h3><span>{x.when}</span></div><h4>{x.role}</h4><p>{x.flagship}</p><ul>{x.points.map(p => <li key={p}>{p}</li>)}</ul></article>)}<p className="record-note">Professional summaries; employer code is private.</p></div></section>
}

function Contact() {
  return <footer id="contact" className="contact-section"><div className="page-width"><div className="contact-main"><p className="section-label">Have a difficult problem?</p><h2>Send me<br />a message.</h2><a href={'mailto:' + identity.email} className="button button-light">Email me <span aria-hidden="true">↗</span></a><a className="contact-email" href={'mailto:' + identity.email}>{identity.email}</a></div><div className="footer-bottom"><p>Ashwin Upadhyay <span>{identity.location}</span></p><div>{profileLinks.filter(p => ['GitHub', 'LinkedIn', 'Medium'].includes(p.label)).map(p => <External key={p.label} href={p.url}>{p.label}</External>)}<a href="./llms.txt">For agents <span aria-hidden="true">↗</span></a></div><a href="#hero" className="back-top">Back to top <span aria-hidden="true">↑</span></a></div></div></footer>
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
  return <><main id="main" tabIndex={-1}><Hero /><Work /><Proof /><Practice /><Credentials /><About /></main><Contact /></>
}
