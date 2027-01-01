const normalize = value => String(value || '').normalize('NFKD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim()
const actions = [
 {target:'dlt-case-study',href:'./case-studies/dlt-adbc-parquet-memory/',title:'Read the dlt case study',description:'Why a generator still loaded a whole Parquet file, and what fixed it.',keywords:'dlt adbc arrow parquet memory recordbatchreader generator streaming postgres benchmark'},
 {target:'backend-resume',href:'./resume/backend/',title:'View backend resume',description:'Experience, merged contributions and skills on one page.',keywords:'resume cv hire backend python'},
 {target:'fraud-detection',title:'Operate the Fraud Detection workbench',description:'Submit jobs, inspect saved records, and explore failure recovery.',keywords:'transactions queue worker jobs failure retry finance celery redis postgres'},
 {target:'context-dock',title:'Capture a task in Context Dock',description:'Create, edit, and export a browser note with project context.',keywords:'swift task notes markdown local developer macos'},
 {target:'customer-support-system',title:'Explore Customer Support System',description:'How the retrieval service ingests documents, searches, and checks authorization.',keywords:'retrieval fastapi rag api document query search authorization'},
 {target:'twiggy-genie',title:'Explore Twiggy Genie',description:'Food ordering over MCP, with allergy, diet and order rules enforced in code.',keywords:'mcp server food ordering safety guardrails prompt injection nextjs postgres evals commerce api agent'},
 {target:'certifications-list',title:'Find a credential',description:'Filter the credential records by issuer and subject.',keywords:'certifications credentials oracle ibm cloud courses learning'},
 {target:'proof',title:'Inspect accepted upstream changes',description:'Source links to the checked contribution record.',keywords:'open source merged github contributions prefect dlt victoriametrics unsloth langfuse second brain tracecat lollms'},
 {target:'work',title:'Explore all projects',description:'Public source, interactive sketches, and engineering details.',keywords:'portfolio projects code applications'},
 {target:'writing',title:'Read writing and research',description:'Technical articles and a co-authored paper.',keywords:'medium hashnode articles writing research paper'},
 {target:'profiles',title:'Connect with me',description:'All 14 public profiles: code, writing and experiments.',keywords:'github linkedin x twitter huggingface kaggle leetcode profiles'},
 {target:'practice',title:'How I approach engineering',description:'Failure, access boundaries, and recovery.',keywords:'principles approach practice correctness'},
 {target:'about',title:'About Ashwin',description:'Professional experience and education.',keywords:'experience sylox engineer education about'},
 {target:'contact',title:'Start a conversation',description:'Email and contact links.',keywords:'contact hire email talk'},
 {target:'hero',title:'Explore the engineering notebook',description:'Bounded memory and time-series calculation explanations.',keywords:'memory parquet notebook bounded time series integration'},
 {target:'runnable-examples',title:'Explore runnable engineering examples',description:'Source, fixtures, checks, and limits for the examples in Work.',keywords:'runnable examples source fixtures'},
]
export function searchPortfolio(query, limit = 8, runnableExamples = []) {
 const tokens=normalize(query).split(/\s+/).filter(Boolean)
 const exampleActions=runnableExamples.map(example=>({
  target:`${example.id}-title`,title:example.problem,description:example.scope,
  searchLabels:example.links.map(link=>link.label).join(' '),
 }))
 // Visible link labels name the examples; incidental prose should not outrank them.
 return [...actions,...exampleActions].map((entry,index)=>({entry,index,
  haystack:normalize(`${entry.title} ${entry.description} ${entry.keywords || ''} ${entry.searchLabels || ''}`),
  titleTerms:normalize(`${entry.title} ${entry.searchLabels || ''}`),
 }))
  .filter(({haystack})=>tokens.every(token=>haystack.includes(token)))
  .map(item=>({...item,score:tokens.reduce((sum,token)=>sum+(item.titleTerms.includes(token)?3:1),0)}))
  .sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,limit).map(({entry})=>entry)
}
export function filterCredentialGroups(groups,query='',issuer='') {
 const tokens=normalize(query).split(/\s+/).filter(Boolean)
 return groups.map(group=>({...group,items:group.items.filter(item=>(!issuer||item.issuer===issuer)&&tokens.every(token=>normalize(`${item.issuer} ${item.items} ${item.summary}`).includes(token)))})).filter(group=>group.items.length)
}
