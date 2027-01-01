import kaggleEvidence from './kaggle-evidence.json'
import contributions from './contributions.json'

const verifiedKaggleBadges = kaggleEvidence.badges.filter((badge) => badge.status === 'awarded').map((badge) => badge.name)

// ─────────────────────────────────────────────────────────────────────────────
//  Edit values here; the site, the standalone pages and the exports read this file.
//  Merged pull requests live in contributions.json. Wording that needs a source
//  is recorded in docs/claims.json.
// ─────────────────────────────────────────────────────────────────────────────

export const identity = {
  "name": "Ashwin Upadhyay",
  "brand": "ASHWIN",
  "role": "Backend & Applied AI Engineer",
  "location": "Pune, India",
  "education": "TCOER, Savitribai Phule Pune University",
  "avatar": "https://avatars.githubusercontent.com/u/95757821",
  "email": "ashwinupadhyay09@gmail.com",
  "links": {
    "github": "https://github.com/wtfashwin",
    "linkedin": "https://www.linkedin.com/in/upadhyayashwin/",
    "certifications": "https://www.linkedin.com/in/upadhyayashwin/details/certifications/",
    "leetcode": "https://leetcode.com/u/wtfashwin/",
    "kaggle": "https://www.kaggle.com/ashwinupadhyay",
    "geeksforgeeks": "https://www.geeksforgeeks.org/profile/wtfashwin",
    "credly": "https://www.credly.com/users/ashwin-upadhyay.d80bc5d2/badges/credly",
    "achievements": "https://github.com/wtfashwin/wtfashwin/blob/main/ACHIEVEMENTS.md",
    "openSourceRecord": "https://github.com/wtfashwin/wtfashwin/blob/main/OPEN_SOURCE.md",
    "oss": "https://wtfashwin.github.io/Portfolio/open-source/",
    "medium": "https://medium.com/@ashwinupadhyay",
    "hashnode": "https://hashnode.com/@wtfashwin",
    "paper": "https://www.tijer.org/paper/TIJER2505180",
    "x": "https://x.com/wtfashwin",
    "huggingface": "https://huggingface.co/wtfashwin"
  },
  // Search results and link previews. Keep the description under 155 characters.
  "page": {
    "title": "Ashwin Upadhyay · Backend & Applied AI Engineer",
    "description": "Backend and applied AI engineer in Pune, India. Python APIs, data pipelines and secure AI workflows. Merged fixes in dlt, Prefect and VictoriaMetrics."
  },
  "knowsAbout": [
    "Backend engineering", "Data pipelines", "Retrieval-augmented generation", "PII detection",
    "Python", "FastAPI", "PostgreSQL", "Apache Airflow", "Microsoft Azure", "Open-source software"
  ],
  "bio": "I build reliable Python APIs, data pipelines and secure AI workflows. My open-source work addresses memory usage, query correctness and failure recovery."
}

// Original gist publication receipts were checked 2026-10-27. The ranking guide's
// worked values were checked against its pinned CLI source on 2026-11-02.
// Each source keeps its own runnable instructions and evidence limits.
export const runnableExamples = [
  {
    id: 'complaint-ranking',
    problem: 'Audit how complaint records become ranked problems',
    scope: 'Six synthetic complaint records become five deduplicated mentions and three ranked problems. Selection runs on fixture data only.',
    links: [
      { label: 'Read the worked ranking guide', url: 'https://wtfashwin.github.io/Portfolio/complaint-ranking/' },
      { label: 'Run the fixture pipeline', url: 'https://github.com/wtfashwin/pain-pipeline/tree/03148aa9ae8579211081e9672108f13d7e502578' },
    ],
  },
  {
    id: 'airflow-retry-policy',
    problem: 'Airflow retries and exception policy',
    scope: 'Local examples of a retry and an explicit exception policy. A retry alone does not make writes duplicate-safe.',
    links: [
      { label: 'Run the retry example', url: 'https://gist.github.com/wtfashwin/1997b331f3a4a5dc17c621ee3bd97f3a' },
      { label: 'Inspect the exception policy', url: 'https://gist.github.com/wtfashwin/373319b939b76759dd97cf164b1965cb' },
    ],
  },
  {
    id: 'csv-meaning',
    problem: 'Keep meaning when reading a CSV',
    scope: 'A synthetic five-row batch that keeps IDs, integer money units, missing values, and explicit timestamps intact. The notebook walks through the same cases.',
    links: [
      { label: 'Run the CSV checks', url: 'https://gist.github.com/wtfashwin/aca8c85f3d6d3da1374c5f1e4945c075' },
      { label: 'Open the worked notebook', url: 'https://gist.github.com/wtfashwin/dce7ceedb2214464352997b427bff1fd' },
    ],
  },
  {
    id: 'api-body-boundary',
    problem: 'Check an API request-body boundary',
    scope: 'A local ASGI proof checks the body limit against a pinned source commit using fixed test doubles.',
    links: [
      { label: 'Run the body-limit proof', url: 'https://gist.github.com/wtfashwin/864824eb480b0f01a13bb2d057447ea7' },
    ],
  },
  {
    id: 'csv-duplicate-audit',
    problem: 'Remove exact repeats without hiding conflicts',
    scope: 'Nine synthetic CSV records become seven retained records, with two exact repeats and two conflicting keys recorded in the audit.',
    links: [
      { label: 'Run the duplicate audit', url: 'https://gist.github.com/wtfashwin/d4781a7504c871a5531d0403eeb40652' },
    ],
  },
  {
    id: 'classification-counts',
    problem: 'Read classification counts before the score',
    scope: 'Invented counts show how precision, recall, and the cutoff trade off. No model is involved.',
    links: [
      { label: 'Run the toy count example', url: 'https://gist.github.com/wtfashwin/a082d9456219a0e2ef22d26870361ca7' },
    ],
  },
]

export const profileLinks = [
  { label: 'GitHub', url: identity.links.github },
  { label: 'LinkedIn', url: identity.links.linkedin },
  { label: 'LeetCode', url: identity.links.leetcode },
  { label: 'Kaggle', url: identity.links.kaggle },
  { label: 'Credly', url: identity.links.credly },
  { label: 'GeeksforGeeks', url: identity.links.geeksforgeeks },
  { label: 'Medium', url: identity.links.medium },
]

// Section anchors used by nav + scroll. `at` = scroll offset 0..1 (8 scenes).
export const NAV = [
  { label: 'Home', id: 'hero' },
  { label: 'Work', id: 'work' },
  { label: 'Open source', id: 'proof' },
  { label: 'Achievements', id: 'credentials' },
  { label: 'Writing', id: 'writing' },
  { label: 'Profiles', id: 'profiles' },
  { label: 'Contact', id: 'contact' },
]

// ── Velocity, agent-leverage proof (all verified) ──────────────────────────
export const velocity = [
  {
    "v": "Retrieval",
    "l": "Ingestion, embeddings, hybrid search, reranking, and grounded answers."
  },
  {
    "v": "Backend",
    "l": "Python APIs, PostgreSQL data models, asynchronous jobs, and migrations."
  },
  {
    "v": "Authorization",
    "l": "Scoped access, encrypted credentials, read-only validation, and audit trails."
  },
  {
    "v": "Verification",
    "l": "Regression tests, integration checks, request tracing, and CI gates."
  }
]

// ── Scene 4, Experience pipeline (funnel) ──────────────────────────────────
// Twiggy Genie figures from the README at the pinned commit. The card, story and diagram all read these.
export const twiggyFacts = { mcpTools: 18, secondYesAbove: '₹2,000', confirmationMinutes: 10 }

export const experience = [
  {
    // Set this when the exact employer title is confirmed. The site, the resume
    // page and the exports leave the title out while it is null.
    "role": "Full Stack Associate Engineer",
    "org": "Sylox",
    "when": "Feb 2026 to Present",
    "where": "India",
    "flagship": "Backend for a data privacy platform: CRM and SaaS data ingestion, integrations and alerts",
    "blurb": "Professional experience",
    "points": [
      "Built the data ingestion layer that pulls records from CRM and SaaS APIs, including HubSpot, Salesforce and Dynamics 365, on the open-source loader dlt.",
      "Found and fixed a HubSpot authentication bug that made CRM scans return no records.",
      "Built Microsoft 365 and Google Workspace integrations with OAuth token refresh, encrypted credentials and a per-tenant Redis rate limiter.",
      "Built incremental audit-log sync that saves a checkpoint after each time window, so a failed sync resumes where it stopped.",
      "Built rule-based activity alerts, notification deduplication and one-count-per-person rules, so alert totals match their lists.",
      "Moved dashboard, API and report figures onto one stored metrics layer, so each number traces back to the run that produced it.",
      "Rewrote a large Excel report writer to run much faster, with cell-for-cell identical output checked by a differential test."
    ],
    "tags": [
      "Python",
      "dlt",
      "HubSpot API",
      "PostgreSQL",
      "Redis"
    ]
  },
  {
    "role": "AI Engineer · Contract",
    "org": "LOPhils Inc.",
    "when": "Oct to Nov 2025",
    "where": "Contract",
    "flagship": "Legal-document RAG assistant",
    "blurb": "Professional experience",
    "points": [
      "Built ingestion, embeddings, metadata isolation, hybrid retrieval, reranking, and grounded answers.",
      "Developed asynchronous ingestion, search, and chat APIs with retries, caching, and retrieval checks."
    ],
    "tags": [
      "FastAPI",
      "LangChain",
      "Pinecone",
      "RAG"
    ]
  },
  {
    "role": "Creator",
    "org": "Customer Support System",
    "when": "Independent project",
    "where": "Public source",
    "flagship": "AI support workflows and retrieval",
    "blurb": "Public project",
    "points": [
      "FastAPI AI service with retrieval and LangGraph tool workflows, alongside a TypeScript application.",
      "Streaming responses, authorization forwarding, request correlation, and readiness checks.",
      "Source and review history are on GitHub."
    ],
    "tags": [
      "LangGraph",
      "FastAPI",
      "TypeScript"
    ],
    "url": "https://github.com/wtfashwin/Customer-Support-System",
    "evidence": {
      "checkedAt": "2026-10-27",
      "sourceCommit": "60f711e7d2bec62a0fcc9bf48515027965f071ef",
      "sourceUrl": "https://github.com/wtfashwin/Customer-Support-System/tree/60f711e7d2bec62a0fcc9bf48515027965f071ef",
      "verificationLinks": [
        { "label": "Merged database setup fix", "url": "https://github.com/wtfashwin/Customer-Support-System/pull/12" },
        { "label": "CI: builds, API checks and fresh database setup", "url": "https://github.com/wtfashwin/Customer-Support-System/actions/runs/38647008014" },
        { "label": "Python tests and dry fixture evaluation", "url": "https://github.com/wtfashwin/Customer-Support-System/actions/runs/38647007939" }
      ],
      "scope": "GitHub Actions passed on 14 Oct 2026: web/API builds and checks, fresh and repeated PostgreSQL 16 setup, Python tests, and dry fixture evaluation. Deployment, external providers, authentication and live RAG paths are not covered."
    }
  },
  {
    "role": "Creator",
    "org": "Twiggy Genie",
    "when": "Independent project",
    "where": "Public source",
    "flagship": "Food ordering over MCP with safety rules in code",
    "blurb": "Public project",
    "points": [
      `MCP server with ${twiggyFacts.mcpTools} typed tools and a chat agent, both on one Next.js app with a commerce API and order simulator.`,
      "Allergy, diet and large-total rules run in code. Each order needs a single-use confirmation id, and hidden instructions in restaurant text are scanned and removed.",
      "Tests run with a 100% coverage gate, and recorded eval runs and scale measurements are in the repository."
    ],
    "tags": [
      "MCP",
      "Next.js",
      "TypeScript",
      "PostgreSQL"
    ],
    "url": "https://github.com/wtfashwin/twiggy-genie",
    "evidence": {
      "checkedAt": "2027-01-02",
      "sourceCommit": "f3220f69a64d3af4433f8ffc9d495ab5b96fb823",
      "sourceUrl": "https://github.com/wtfashwin/twiggy-genie/tree/f3220f69a64d3af4433f8ffc9d495ab5b96fb823",
      "verificationLinks": [
        { "label": "CI on main: checks, coverage, build and MCP smoke test", "url": "https://github.com/wtfashwin/twiggy-genie/actions/runs/52078635753" },
        { "label": "Live app", "url": "https://twig-brown.vercel.app" },
        { "label": "Recorded eval results", "url": "https://github.com/wtfashwin/twiggy-genie/tree/f3220f69a64d3af4433f8ffc9d495ab5b96fb823/evals/results" },
        { "label": "Injection scanner source", "url": "https://github.com/wtfashwin/twiggy-genie/blob/f3220f69a64d3af4433f8ffc9d495ab5b96fb823/src/core/sanitize.ts" }
      ],
      "scope": "GitHub Actions passed on 27 Dec 2026 at this commit: type check, lint, tests with a 100% coverage gate, build, an MCP smoke test on the built server, and a Postgres 17 test run. The live app answered its health check on 2 Jan 2027 with 120 restaurants and 3,000 dishes. Eval runs on 26 Dec 2026 did not finish every task and used free model tiers. Claude Code wrote most of the code under the owner's plan, as the README states. No licence file, no real orders or payments."
    }
  },
  {
    "role": "Creator",
    "org": "Context Dock",
    "when": "Independent project",
    "where": "Public source",
    "flagship": "Native macOS developer tool",
    "blurb": "Public project",
    "points": [
      "Swift, SwiftUI, and AppKit interface for capturing task ideas and matching project context.",
      "Local agent events, decision journaling, and atomic note writes.",
      "Source and setup instructions are on GitHub."
    ],
    "tags": [
      "Swift",
      "SwiftUI",
      "macOS"
    ],
    "url": "https://github.com/wtfashwin/ContextDock",
    "evidence": {
      "checkedAt": "2026-10-27",
      "sourceCommit": "f20c8fb871f1a89685ffc6e3222dcc14a9eec061",
      "sourceUrl": "https://github.com/wtfashwin/ContextDock/tree/f20c8fb871f1a89685ffc6e3222dcc14a9eec061",
      "verificationLinks": [
        { "label": "Swift package build and tests", "url": "https://github.com/wtfashwin/ContextDock/actions/runs/38643769670" }
      ],
      "scope": "GitHub Actions passed shell checks, package build and tests on 14 Oct 2026 at this pull-request commit. They do not cover native UI behavior, external CLI compatibility or end-user runtime."
    }
  },
  {
    "role": "Creator",
    "org": "Fraud Detection",
    "when": "Independent project",
    "where": "Public source",
    "flagship": "Credit-card feature scoring and asynchronous explanations",
    "blurb": "Public project",
    "points": [
      "FastAPI accepts 30 ordered features; Celery persists model explanations through Redis and PostgreSQL.",
      "Explicit pending, completed, failed, and duplicate-ID responses, plus readiness and bounded input-drift checks.",
      "Separate historical XGBoost benchmark reports ROC AUC 0.973709 on 56,962 held-out rows; the packaged demonstration model is a different artifact."
    ],
    "tags": [
      "FastAPI",
      "Celery",
      "Redis",
      "PostgreSQL",
      "XGBoost"
    ],
    "url": "https://github.com/wtfashwin/fraud-detection",
    "evidence": {
      "checkedAt": "2026-10-16",
      "sourceCommit": "4c7cd588c607bac7b47669ca51f711c4faec2417",
      "benchmarkUrl": "https://github.com/wtfashwin/fraud-detection/blob/4c7cd588c607bac7b47669ca51f711c4faec2417/docs/benchmark-results.md",
      "apiUrl": "https://github.com/wtfashwin/fraud-detection/blob/4c7cd588c607bac7b47669ca51f711c4faec2417/api/app.py",
      "scope": "Public implementation and a separate historical benchmark. Portfolio visualization is illustrative and makes no API requests."
    }
  }
]

// Other public repositories worth a look. Each line says what state it is in.
export const otherWork = {
  checkedAt: '2027-01-02',
  items: [
    { name: 'inflekt', url: 'https://github.com/wtfashwin/inflekt', status: 'Research tool', line: 'Tracks the J-curve stage of Indian listed companies with a Python pipeline and a browser site. It is a research tool, not advice.' },
  ],
}

// ── Scene 5, Engineering principles (DNA) ──────────────────────────────────
export const principles = [
  {
    "k": "Make failures visible",
    "v": "A timeout, a denied request, and an empty result each get their own response. None of them should look like success."
  },
  {
    "k": "Test the real boundary",
    "v": "I run migrations on a fresh database and check results through the API itself."
  },
  {
    "k": "Keep access explicit",
    "v": "Bind operations to the user, tenant, source, and destination they are authorized to use."
  },
  {
    "k": "Design for retries",
    "v": "Sending the same request twice should give the same result. I plan recovery before the happy path."
  },
  {
    "k": "Measure before claiming",
    "v": "Keep prototypes, passing tests, and deployed results separate, and say which one you have."
  },
  {
    "k": "Own the whole change",
    "v": "Connect requirements, data models, implementation, review, and verification."
  }
]

// ── Scene 6, Certifications + achievements (starfield constellation) ───────
export const certs = [
  {
    "group": "professional",
    "issuer": "Oracle",
    "mark": "OR",
    "items": "Fusion AI Agent Studio Certified Foundations Associate · Rel 1",
    "when": "May 2026",
    "summary": "Foundations for building agents with Oracle Fusion AI Agent Studio.",
    "image": "/images/oracle-fusion-ai-agent-studio-badge.png",
    "url": "https://catalog-education.oracle.com/pls/certview/sharebadge?id=32E3D22C92D717455374A138EDB6F9D13FD05BC72298FBA0430F7B64E25A92C1"
  },
  {
    "group": "professional",
    "issuer": "Securiti AI",
    "mark": "SA",
    "items": "AI Security & Governance",
    "when": "Feb 2026",
    "summary": "Generative AI risk, compliance, and responsible governance frameworks.",
    "url": "https://education.securiti.ai/verification/1451D2717-1451D2586-13EEB4DC5/"
  },
  {
    "group": "professional",
    "issuer": "Saviynt",
    "mark": "SV",
    "items": "Identity Security for AI Age",
    "when": "Dec 2025",
    "summary": "Identity security concepts for systems shaped by AI.",
    "url": "https://www.linkedin.com/in/upadhyayashwin/details/certifications/"
  },
  {
    "group": "professional",
    "issuer": "Oracle",
    "mark": "OR",
    "items": "Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate",
    "when": "Dec 2025",
    "summary": "Core artificial intelligence and machine learning concepts on OCI.",
    "url": "https://catalog-education.oracle.com/pls/certview/sharebadge?id=8A67E3A33AECF97AAEB719CB796CB04A057F8BDE066F19BF1C47CE965C9A6733"
  },
  {
    "group": "professional",
    "issuer": "Calyptus",
    "mark": "CA",
    "items": "AI Fluent Tech Professional",
    "when": "Nov 2025",
    "summary": "AI fluency credential issued by Calyptus.",
    "url": "https://certificate.calyptus.co/ai-fluency/14-ashwin-upadhyay"
  },
  {
    "group": "professional",
    "issuer": "Oracle",
    "mark": "OR",
    "items": "Oracle Cloud Infrastructure 2025 Certified Developer Professional",
    "when": "Oct 2025",
    "summary": "Developing and deploying applications with Oracle Cloud Infrastructure.",
    "url": "https://catalog-education.oracle.com/pls/certview/sharebadge?id=00D3CEA936F13F2D2905235F947DED4EA6503F96C7E69973D265C93E05AD3DC5"
  },
  {
    "group": "professional",
    "issuer": "Oracle",
    "mark": "OR",
    "items": "Oracle Cloud Infrastructure 2025 Certified Architect Associate",
    "when": "Oct 2025",
    "summary": "Oracle Cloud Infrastructure architecture and cloud design fundamentals.",
    "url": "https://catalog-education.oracle.com/ords/certview/sharebadge?id=B292D02B22DF5A1C895F880AA38DAE04CFECC912C094910A7609F4C7B8AD45CF"
  },
  {
    "group": "professional",
    "issuer": "Oracle",
    "mark": "OR",
    "items": "Oracle AI Vector Search Certified Professional",
    "when": "Oct 2025",
    "summary": "Vector indexing and semantic search in Oracle Database 23ai.",
    "url": "https://catalog-education.oracle.com/ords/certview/sharebadge?id=3185B297B63CFB0C026C0932DC7862BD722B907FC3332D6BDA2A5D96C927D306"
  },
  {
    "group": "professional",
    "issuer": "Oracle",
    "mark": "OR",
    "items": "Oracle Cloud Infrastructure 2025 Certified Data Science Professional",
    "when": "Oct 2025",
    "summary": "End-to-end cloud machine learning workflows and MLOps on OCI.",
    "url": "https://catalog-education.oracle.com/pls/certview/sharebadge?id=D9C78F28D89D65279F354EEE901A5B40788333EB0F3B9E5C2B36AE2DFF6599D1"
  },
  {
    "group": "professional",
    "issuer": "Oracle",
    "mark": "OR",
    "items": "Oracle Cloud Infrastructure 2025 Certified Generative AI Professional",
    "when": "Oct 2025",
    "summary": "Generative AI workloads, fine-tuning, and OCI services.",
    "url": "https://catalog-education.oracle.com/ords/certview/sharebadge?id=3C89FBEBDA81EC0D06C13927A10CA75773E4117F437F99B4B06AF7356D24CC99"
  },
  {
    "group": "professional",
    "issuer": "Astronomer",
    "mark": "AS",
    "items": "Astronomer Certification for Apache Airflow 3 Fundamentals",
    "when": "Oct 2025",
    "summary": "Core concepts for authoring and operating Apache Airflow workflows.",
    "url": "https://www.credly.com/badges/ef9a1b33-9899-46b7-b25e-5a2acb979e69/linked_in_profile"
  },
  {
    "group": "professional",
    "issuer": "Astronomer",
    "mark": "AS",
    "items": "Astronomer Certification DAG Authoring for Apache Airflow 3",
    "when": "Oct 2025",
    "summary": "Building and scheduling DAGs with Apache Airflow 3.",
    "url": "https://www.credly.com/badges/863162ef-ee67-4e23-b577-82a36d96ebfa/linked_in_profile"
  },
  {
    "group": "course",
    "issuer": "OpenAI Academy",
    "mark": "OA",
    "items": "AI Foundations",
    "when": "16 Oct 2026",
    "summary": "Course completion badge, earned with AI assistance. Expires 16 Apr 2027.",
    "url": "https://oaiacademy.credential.net/3bcda655-d5ca-418f-aac2-f17724f886ad"
  },
  {
    "group": "course",
    "issuer": "Claude Academy",
    "mark": "CL",
    "items": "Claude 101",
    "when": "16 Oct 2026",
    "summary": "Course completion badge, earned with AI assistance.",
    "url": "https://academy.claude.com/verify/be08d5b205c977103968365dbf95bbc6"
  },
  {
    "group": "course",
    "issuer": "Claude Academy",
    "mark": "CL",
    "items": "AI Fluency: Framework and foundations",
    "when": "16 Oct 2026",
    "summary": "Course completion badge, earned with AI assistance.",
    "url": "https://academy.claude.com/verify/fd3decdcc20f36553c9678198ae14dcf"
  },
  {
    "group": "course",
    "issuer": "Kaggle Learn",
    "mark": "KG",
    "items": "Intermediate Machine Learning",
    "when": "16 Oct 2026",
    "summary": "Course completion certificate, earned with AI assistance.",
    "url": "https://www.kaggle.com/learn/certification/ashwinupadhyay/intermediate-machine-learning"
  },
  {
    "group": "course",
    "issuer": "Databricks",
    "mark": "DB",
    "items": "Academy Accreditation - Generative AI Fundamentals",
    "when": "Oct 2025",
    "summary": "Generative AI concepts and workloads in the Databricks platform.",
    "url": "https://credentials.databricks.com/d0424f1c-b0e0-4b02-beef-5fbbb4c6d80e"
  },
  {
    "group": "course",
    "issuer": "Databricks",
    "mark": "DB",
    "items": "Academy Accreditation - AI Agent Fundamentals",
    "when": "Oct 2025",
    "summary": "Foundations for building AI agents with Databricks tools and patterns.",
    "url": "https://credentials.databricks.com/bd8fd17f-12f6-4f9b-8da0-4c68b628ed02"
  },
  {
    "group": "course",
    "issuer": "KodeKloud",
    "mark": "KK",
    "items": "Kubernetes for Absolute Beginners",
    "when": "Oct 2025",
    "summary": "Container orchestration, deployments, services, and cluster basics.",
    "url": "https://certificates.kodekloud.com/a22750a7-822e-449c-bcb9-6e048a98f5ca/2c52f2b1-b94a-467d-89da-a6317ba68b4f/fe7d88e3-8261-42c6-86ae-707143cda34f.pdf"
  },
  {
    "group": "course",
    "issuer": "KodeKloud",
    "mark": "KK",
    "items": "RAG Crash Course",
    "when": "Oct 2025",
    "summary": "Retrieval-augmented generation concepts and implementation basics.",
    "url": "https://certificates.kodekloud.com/81da9e5d-809c-466c-a3b0-614ce677b524/74039b22-3f2e-45bc-acc7-e2aefe8e63ba/89a6ef67-6aba-4d40-983d-67112d3ce2be.pdf"
  },
  {
    "group": "course",
    "issuer": "Udemy",
    "mark": "UD",
    "items": "JavaScript 2019: JavaScript ES6 Certification Course",
    "when": "Nov 2024",
    "summary": "JavaScript ES6 language features and modern JavaScript fundamentals.",
    "url": "https://udemy-certificate.s3.amazonaws.com/pdf/UC-b337ecb9-867b-48e8-b3b2-6800d07daf62.pdf"
  },
  {
    "group": "simulation",
    "issuer": "Forage",
    "mark": "AWS",
    "items": "AWS - Solutions Architecture Job Simulation",
    "when": "Jul 2025",
    "summary": "Designed scalable Elastic Beanstalk hosting and explained its cost model.",
    "url": "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/pmnMSL4QiQ9JCgE3W/kkE9HyeNcw6rwCRGw_pmnMSL4QiQ9JCgE3W_GbrwZJ7GpEHHpCD3m_1752581762033_completion_certificate.pdf"
  },
  {
    "group": "simulation",
    "issuer": "Forage",
    "mark": "LL",
    "items": "Lloyds Banking Group - Technology Engineering Job Simulation",
    "when": "Jul 2025",
    "summary": "Designed and presented a customer-focused mortgage calculator.",
    "url": "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/Zbnc2o4ok6kD2NEXx/8AFfeg9k5udSCu6r5_Zbnc2o4ok6kD2NEXx_GbrwZJ7GpEHHpCD3m_1752586634915_completion_certificate.pdf"
  },
  {
    "group": "simulation",
    "issuer": "Forage",
    "mark": "DA",
    "items": "Deloitte Australia - Data Analytics Job Simulation",
    "when": "Jul 2025",
    "summary": "Analyzed data, built a Tableau dashboard, and used Excel to draw conclusions.",
    "url": "https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_GbrwZJ7GpEHHpCD3m_1752579647907_completion_certificate.pdf"
  }
]

export const credentialGroups = [
  { id: 'professional', title: 'Professional certifications', items: certs.filter((cert) => cert.group === 'professional') },
  { id: 'course-simulation', title: 'Course certificates & job simulations', items: certs.filter((cert) => cert.group !== 'professional') },
]

export const achievements = [
  {
    "v": "943 problems",
    "l": "LeetCode: 160 hard, contest rating 1,752, and 32 badges.",
    "url": "https://leetcode.com/u/wtfashwin/"
  },
  {
    "v": `${verifiedKaggleBadges.length} Kaggle badges`,
    "l": "Badges across coding, competitions, notebooks, and datasets.",
    "url": identity.links.kaggle
  },
  {
    "v": `${certs.length} credentials`,
    "l": "Oracle, Astronomer, Databricks, AI security, GenAI, and job simulations.",
    "cta": "View credentials ↓",
    "url": "#certifications-list"
  }
]

// ── Open-source contributions, meaningful, merged, across the ecosystem ─────
// contributions.json holds every merged PR outside wtfashwin's own repositories.
// `selected` records appear on the homepage; the rest are on /open-source/.
const toEntry = (record) => ({
  repo: record.repository,
  num: `#${record.number}`,
  title: record.title,
  note: record.note,
  kind: record.kind,
  summary: record.summary,
  problem: record.problem,
  change: record.change,
  result: record.result,
  anchor: `pr-${record.repository.split('/')[1]}-${record.number}`.toLowerCase(),
  quote: contributions.maintainerQuotes.find((quote) => quote.repository === record.repository && quote.number === record.number) ?? null,
  domain: record.area,
  url: record.url,
  mergedAt: record.mergedAt,
  selected: record.selected,
  release: record.release ?? null,
})
export const mergedRecord = {
  checkedAt: contributions.checkedAt,
  method: contributions.method,
  total: contributions.records.length,
  repositories: new Set(contributions.records.map((record) => record.repository)).size,
  entries: contributions.records.map(toEntry),
  newestFirst: contributions.records.map(toEntry).sort((a, b) => b.mergedAt.localeCompare(a.mergedAt) || Number(b.num.slice(1)) - Number(a.num.slice(1))),
  quotes: contributions.maintainerQuotes,
}
export const openSource = mergedRecord.entries.filter((entry) => entry.selected)

// One card per project in the Open source section. Each `prs` entry must also
// be in openSource above, which feeds the text and JSON exports.
// Keep result + how under 40 words, result first.
export const openSourceProjects = [
  {
    org: 'dlt-hub', name: 'dlt',
    result: 'ADBC Parquet loads now stream instead of decoding the whole file first.',
    how: 'In my 6M-row PostgreSQL test, peak memory fell from 1,614 MB to about 313 MB. Load time did not change. Released in dlt 1.34.0.',
    tags: ['Python', 'PyArrow', 'ADBC', 'Parquet'],
    prs: ['#4739', '#3947'],
    caseStudy: './case-studies/dlt-adbc-parquet-memory/',
  },
  {
    org: 'rahilp', name: 'Second Brain',
    result: 'Writes to a team you have not joined are now rejected, and long memories no longer get a duplicate tail entry.',
    how: 'Both fixes are credited in the project’s 4.0.2 and 4.2.7 changelogs.',
    tags: ['TypeScript', 'MCP', 'Cloudflare Workers'],
    prs: ['#389', '#487'],
  },
  {
    org: 'PrefectHQ', name: 'Prefect',
    result: 'Refreshing a cached result in Azure Blob Storage no longer crashes.',
    how: 'Result storage raised ResourceExistsError on refresh. It now overwrites the old result.',
    tags: ['Python', 'Azure Blob Storage'],
    prs: ['#22035'],
  },
  {
    org: 'langfuse', name: 'Langfuse',
    result: 'The Python SDK now accepts wrapt 2.x.',
    how: 'The old limit blocked installs on GCP Cloud Composer. I raised it once OpenTelemetry had lifted its own cap.',
    tags: ['Python', 'OpenTelemetry', 'GCP'],
    prs: ['#1664'],
  },
  {
    org: 'unslothai', name: 'Unsloth Studio',
    result: 'Chat search hides threads that don’t match, and Send no longer gets stuck.',
    how: 'The Send bug followed CJK keyboard input in Chrome on WSL. Also merged: a docs fix.',
    tags: ['TypeScript', 'Chat UI'],
    prs: ['#5651', '#5551', '#5524'],
  },
  {
    org: 'VictoriaMetrics', name: 'VictoriaMetrics',
    result: 'PromQL integrate() no longer over-counts after a series ends.',
    how: 'It stops at the end of the data instead of extrapolating past it.',
    tags: ['Go', 'PromQL'],
    prs: ['#10974'],
  },
]

// ── Skills (used in Capabilities scene chips) ───────────────────────────────
export const skills = {
  "AI applications": [
    "RAG",
    "LangGraph",
    "LangChain",
    "Embeddings",
    "Reranking",
    "Retrieval evaluation"
  ],
  "Backend": [
    "Python",
    "FastAPI",
    "SQLAlchemy",
    "Celery",
    "Redis",
    "REST APIs"
  ],
  "Data": [
    "SQL",
    "PostgreSQL",
    "Alembic",
    "Parquet",
    "Data modeling"
  ],
  "Applications": [
    "React",
    "TypeScript",
    "Swift",
    "SwiftUI"
  ],
  "Delivery": [
    "Docker",
    "GitHub Actions",
    "pytest",
    "OpenTelemetry"
  ],
  "Security": [
    "RBAC",
    "OAuth / JWT",
    "Tenant isolation",
    "Credential encryption",
    "Mutation auditing"
  ]
}

// Contact line used by the text exports.
export const contactLine = 'Open to backend and applied AI engineering roles. B.E. Information Technology, SPPU, CGPA 7.31 (First Class).'

export const achievementGroups = [
  {
    "title": "Kaggle badges",
    "items": verifiedKaggleBadges
  },
  {
    "title": "LeetCode · 32 earned badges",
    "items": [
      "500 Days Badge — awarded 2026-02-05",
      "365 Days Badge — awarded 2025-09-17",
      "200 Days Badge 2026 — awarded 2026-08-09",
      "100 Days Badge 2026 — awarded 2026-04-22",
      "50 Days Badge 2026 — awarded 2026-02-21",
      "Annual Badge 2025 — awarded 2025-11-08",
      "200 Days Badge 2025 — awarded 2025-07-30",
      "100 Days Badge 2025 — awarded 2025-04-19",
      "50 Days Badge 2025 — awarded 2025-02-26",
      "100 Days Badge 2024 — awarded 2024-12-13",
      "50 Days Badge 2024 — awarded 2024-10-18",
      "Jun Badge — awarded 2026-09-14",
      "Aug Badge — awarded 2026-09-14",
      "Jul Badge — awarded 2026-07-31",
      "Feb Badge — awarded 2026-02-28",
      "Nov Badge — awarded 2025-11-30",
      "Oct Badge — awarded 2025-10-31",
      "Sep Badge — awarded 2025-09-30",
      "Aug Badge — awarded 2025-09-01",
      "Jan Badge — awarded 2025-09-01",
      "Dec Badge — awarded 2025-09-01",
      "Jul Badge — awarded 2025-07-31",
      "Feb Badge — awarded 2025-07-01",
      "Mar Badge — awarded 2025-07-01",
      "Jun Badge — awarded 2025-06-30",
      "Apr Badge — awarded 2025-06-07",
      "May Badge — awarded 2025-06-07",
      "Nov Badge — awarded 2024-11-30",
      "Oct Badge — awarded 2024-10-31",
      "LeetCode 75 — awarded 2024-11-05",
      "Introduction to Pandas — awarded 2024-10-06",
      "Top SQL 50 — awarded 2024-09-29"
    ]
  }
]
