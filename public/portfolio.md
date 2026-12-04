# Ashwin Upadhyay

> AI Systems & Backend Engineer. Pune, India. I build AI applications and the backend systems behind them: retrieval, secure APIs, data models, and reliable workflows.

## Canonical sources

- [Portfolio](https://wtfashwin.github.io/Portfolio/): Human-readable work, public evidence, and contact details.
- [Structured profile](https://wtfashwin.github.io/Portfolio/profile.json): Profile, selected source records, and evidence dates.
- [Portfolio JSON](https://wtfashwin.github.io/Portfolio/portfolio.json): The same structured profile at the existing public endpoint.
- [Text portfolio](https://wtfashwin.github.io/Portfolio/portfolio.md): Public facts, records, and dated sources in Markdown.
- [GitHub](https://github.com/wtfashwin): Public projects and contribution records.
- [Complete upstream record](https://github.com/wtfashwin/wtfashwin/blob/main/OPEN_SOURCE.md): Merged, open, and closed submissions are distinguished.
- [LinkedIn](https://www.linkedin.com/in/upadhyayashwin/): Professional profile.
- [Contact](mailto:ashwinupadhyay09@gmail.com): Email Ashwin.

## Runnable examples

Source, fixtures, checks, and limits for six small engineering problems.

### Audit how complaint records become ranked problems

Six synthetic complaint records become five deduplicated mentions and three ranked problems. Selection runs on fixture data only.

- [Read the worked ranking guide](https://wtfashwin.github.io/Portfolio/complaint-ranking/)
- [Run the fixture pipeline](https://github.com/wtfashwin/pain-pipeline/tree/03148aa9ae8579211081e9672108f13d7e502578)

### Airflow retries and exception policy

Local examples of a retry and an explicit exception policy. A retry alone does not make writes duplicate-safe.

- [Run the retry example](https://gist.github.com/wtfashwin/1997b331f3a4a5dc17c621ee3bd97f3a)
- [Inspect the exception policy](https://gist.github.com/wtfashwin/373319b939b76759dd97cf164b1965cb)

### Keep meaning when reading a CSV

A synthetic five-row batch that keeps IDs, integer money units, missing values, and explicit timestamps intact. The notebook walks through the same cases.

- [Run the CSV checks](https://gist.github.com/wtfashwin/aca8c85f3d6d3da1374c5f1e4945c075)
- [Open the worked notebook](https://gist.github.com/wtfashwin/dce7ceedb2214464352997b427bff1fd)

### Check an API request-body boundary

A local ASGI proof checks the body limit against a pinned source commit using fixed test doubles.

- [Run the body-limit proof](https://gist.github.com/wtfashwin/864824eb480b0f01a13bb2d057447ea7)

### Remove exact repeats without hiding conflicts

Nine synthetic CSV records become seven retained records, with two exact repeats and two conflicting keys recorded in the audit.

- [Run the duplicate audit](https://gist.github.com/wtfashwin/d4781a7504c871a5531d0403eeb40652)

### Read classification counts before the score

Invented counts show how precision, recall, and the cutoff trade off. No model is involved.

- [Run the toy count example](https://gist.github.com/wtfashwin/a082d9456219a0e2ef22d26870361ca7)

## Public projects

- [Invoice Followup](https://invoice-followup.zany-hippo-3715.chatgpt.site/): A free invoice queue and editable payment reminders. [Source code](https://github.com/wtfashwin/invoice-followup). Public validation prototype; production readiness and measured outcomes are not established.
- [CSV Reporting Example](https://wtfashwin.github.io/Portfolio/reporting-example/): A synthetic campaign report from two fictional CSV files. [Source code](https://github.com/wtfashwin/csv-report-pilot). Synthetic example using fictional CSV inputs; no upload, live connector, customer results or production reporting service is established.
- [Customer Support System](https://github.com/wtfashwin/Customer-Support-System): AI support workflows and retrieval. Public implementation; deployment and production outcomes are not asserted. Evidence checked 2026-10-27; [source commit 60f711e7d2bec62a0fcc9bf48515027965f071ef](https://github.com/wtfashwin/Customer-Support-System/tree/60f711e7d2bec62a0fcc9bf48515027965f071ef). [Merged database setup fix](https://github.com/wtfashwin/Customer-Support-System/pull/12); [CI: builds, API checks and fresh database setup](https://github.com/wtfashwin/Customer-Support-System/actions/runs/38647008014); [Python tests and dry fixture evaluation](https://github.com/wtfashwin/Customer-Support-System/actions/runs/38647007939). GitHub Actions passed on 14 Oct 2026: web/API builds and checks, fresh and repeated PostgreSQL 16 setup, Python tests, and dry fixture evaluation. Deployment, external providers, authentication and live RAG paths are not covered.
- [Context Dock](https://github.com/wtfashwin/ContextDock): Native macOS developer tool. Public implementation; deployment and production outcomes are not asserted. Evidence checked 2026-10-27; [source commit f20c8fb871f1a89685ffc6e3222dcc14a9eec061](https://github.com/wtfashwin/ContextDock/tree/f20c8fb871f1a89685ffc6e3222dcc14a9eec061). [Swift package build and tests](https://github.com/wtfashwin/ContextDock/actions/runs/38643769670). GitHub Actions passed shell checks, package build and tests on 14 Oct 2026 at this pull-request commit. They do not cover native UI behavior, external CLI compatibility or end-user runtime.
- [Fraud Detection](https://github.com/wtfashwin/fraud-detection): Credit-card feature scoring and asynchronous explanations. Public implementation; deployment and production outcomes are not asserted.

## Selected accepted upstream changes

Checked 2026-10-12: 11 visible merged PRs across seven upstream repositories. The 7 selected records below are a subset. This is not a lifetime census or a claim of endorsement.

- [PrefectHQ/prefect #22035](https://github.com/PrefectHQ/prefect/pull/22035): Allow cached task results in Azure Blob Storage to be overwritten on reruns.
- [dlt-hub/dlt #3947](https://github.com/dlt-hub/dlt/pull/3947): Load Parquet row groups individually to limit SQL Server ingestion memory.
- [VictoriaMetrics/VictoriaMetrics #10974](https://github.com/VictoriaMetrics/VictoriaMetrics/pull/10974): Stop integrate() from adding data beyond the end of a metric series.
- [unslothai/unsloth #5551](https://github.com/unslothai/unsloth/pull/5551): Release a stuck IME typing state so users can send their messages.
- [langfuse/langfuse-python #1664](https://github.com/langfuse/langfuse-python/pull/1664): Support installation with wrapt 2.x.
- [TracecatHQ/tracecat #2715](https://github.com/TracecatHQ/tracecat/pull/2715): Request only the Elastic alert fields a workflow needs.
- [ParisNeo/lollms-webui #690](https://github.com/ParisNeo/lollms-webui/pull/690): Clarify path sanitization and add traversal regression tests.

## Evidence scope

- Professional experience is supplied by Ashwin. Employer code is private; implementation and runtime outcomes are not independently established by this page.
- Interactive notebook flows are illustrative. Use the linked PRs to inspect accepted changes.
- Platform statistics are dated snapshots, not live counters. Kaggle badge records were checked 2026-10-14; competition scores keep their individual check times. LeetCode records were checked 2026-10-08.
- Credentials include professional certifications, course completion certificates, and job simulations. These are distinct categories; source URLs are in profile.json.
- No ranking, speedup, business impact, production readiness, or employer endorsement should be inferred from accepted code or credential records.

## Kaggle competitions

- [LLM Classification Finetuning](https://www.kaggle.com/competitions/llm-classification-finetuning): validation Log loss 1.0525683147808185; public Log loss 1.04297; checked 2026-10-08T11:55:42.727668+00:00.
- [Predicting Airline Satisfaction](https://www.kaggle.com/competitions/playground-series-s6e10): validation ROC AUC 0.9602769654320251; public ROC AUC 0.9596; checked 2026-10-14T20:36:56.285997+00:00.

## Additional profiles

- [Kaggle](https://www.kaggle.com/ashwinupadhyay)
- [LeetCode](https://leetcode.com/u/wtfashwin/)
- [Credly](https://www.credly.com/users/ashwin-upadhyay.d80bc5d2/badges/credly)

## Public profile directory

Profile evidence dates and user-supplied status are retained separately.

- [GitHub](https://github.com/wtfashwin): Code & open source; checked 2026-10-08T16:14:10.336314+00:00.
- [LinkedIn](https://www.linkedin.com/in/upadhyayashwin/): Professional profile; checked 2026-10-17T06:28:55.775Z.
- [Kaggle](https://www.kaggle.com/ashwinupadhyay): ML experiments; checked 2026-10-08T16:14:10.336314+00:00.
- [Medium](https://medium.com/@ashwinupadhyay): Technical writing; checked 2026-10-08T16:14:10.336314+00:00.
- [Hashnode](https://hashnode.com/@wtfashwin): Technical writing; checked 2026-11-02T18:02:38.605821+00:00. Public name, handle, bio and portfolio link checked. No articles or publications were listed at this check.
- [CodePen](https://codepen.io/wtfashwin-): Frontend demos; checked 2026-10-08T16:14:10.336314+00:00.
- [LeetCode](https://leetcode.com/u/wtfashwin/): Problem solving; checked 2026-10-08T16:14:10.336314+00:00.
- [GeeksforGeeks](https://www.geeksforgeeks.org/profile/wtfashwin): Problem solving; checked 2026-10-08T16:14:10.336314+00:00.
- [Codolio](https://codolio.com/profile/wtfashwin): Coding activity; checked 2026-10-08T16:14:10.336314+00:00.
- [Credly](https://www.credly.com/users/ashwin-upadhyay.d80bc5d2/badges/credly): Verified credentials; checked 2026-10-08T16:14:10.336314+00:00.
- [TIJER](https://tijer.org/tijer/viewpaperforall.php?paper=TIJER2505180): Research publication; checked 2026-10-08T16:14:10.336314+00:00.
- [Twine](https://www.twine.net/AshwinUpadhyay): Freelance profile; checked 2026-10-08T16:14:10.336314+00:00.
- [Collective](https://www.collective.work/profile/ashwin-upadhyay): Freelance profile; checked 2026-10-08T16:14:10.336314+00:00.
- [PyPI](https://pypi.org/user/wtfashwin/): Package profile; checked 2026-10-08T16:24:47.736792+00:00.
- [RemoteOK](https://remoteok.com/@wtfashwin): Professional profile; checked 2026-10-08T16:24:47.736792+00:00.

## Writing and research

- [SHAR: Scalable Human Activity Recognition](https://tijer.org/TIJER/papers/TIJER2505180.pdf): TIJER; Co-author; published 2025-05.
- [Harnessing Future Insights: A Beginner’s Guide to Predictive Analytics](https://ashwinupadhyay.medium.com/harnessing-future-insights-a-beginners-guide-to-predictive-analytics-769254e74a8d): Medium; Author; published 2024-03-29T15:58:19+00:00.
- [Stopwatch project using Frontend technologies](https://ashwinupadhyay.medium.com/stopwatch-project-using-frontend-technologies-6b1d091abec4): Medium; Author; published 2024-03-02T15:42:36+00:00.
- [Building a Password Generator with HTML, CSS, and JavaScript](https://ashwinupadhyay.medium.com/building-a-password-generator-with-html-css-and-javascript-1549198fc5a3): Medium; Author; published 2024-03-02T15:17:02+00:00.
- [From Code to Insights: Navigating the Journey from Web Development to Data Science](https://ashwinupadhyay.medium.com/from-code-to-insights-navigating-the-journey-from-web-development-to-data-science-452018749e8f): Medium; Author; published 2024-03-02T10:50:59+00:00.

## Professional experience

### Founding AI Engineer · Sylox

Feb 2026 to Present. Supplied professional summary.

- Owned IRIS feature delivery across FastAPI, React/TypeScript, and PostgreSQL, from requirements through review and release.
- Rebuilt sensitive-data classification and repaired tests, migrations, and authentication failures.
- Built secure integrations and provider-agnostic AI verification services; proposed customer-hosted scanning architecture.

### AI Engineer · Contract · LOPhils Inc.

Oct to Nov 2025. Supplied professional summary.

- Built ingestion, embeddings, metadata isolation, hybrid retrieval, reranking, and grounded answers.
- Developed asynchronous ingestion, search, and chat APIs with retries, caching, and retrieval checks.

## Credential records

- [Fusion AI Agent Studio Certified Foundations Associate · Rel 1](https://catalog-education.oracle.com/pls/certview/sharebadge?id=32E3D22C92D717455374A138EDB6F9D13FD05BC72298FBA0430F7B64E25A92C1): Oracle; May 2026; professional.
- [AI Security & Governance](https://education.securiti.ai/verification/1451D2717-1451D2586-13EEB4DC5/): Securiti AI; Feb 2026; professional.
- [Identity Security for AI Age](https://www.linkedin.com/in/upadhyayashwin/overlay/Certifications/1941196376/treasury/?profileId=ACoAACoEXhsBoRSy1GtJ2ZRN8QPPUEeXhcKrgNU): Saviynt; Dec 2025; professional.
- [Oracle Cloud Infrastructure 2025 Certified AI Foundations Associate](https://catalog-education.oracle.com/pls/certview/sharebadge?id=8A67E3A33AECF97AAEB719CB796CB04A057F8BDE066F19BF1C47CE965C9A6733): Oracle; Dec 2025; professional.
- [AI Fluent Tech Professional](https://certificate.calyptus.co/ai-fluency/14-ashwin-upadhyay): Calyptus; Nov 2025; professional.
- [Oracle Cloud Infrastructure 2025 Certified Developer Professional](https://catalog-education.oracle.com/pls/certview/sharebadge?id=00D3CEA936F13F2D2905235F947DED4EA6503F96C7E69973D265C93E05AD3DC5): Oracle; Oct 2025; professional.
- [Oracle Cloud Infrastructure 2025 Certified Architect Associate](https://catalog-education.oracle.com/ords/certview/sharebadge?id=B292D02B22DF5A1C895F880AA38DAE04CFECC912C094910A7609F4C7B8AD45CF): Oracle; Oct 2025; professional.
- [Oracle AI Vector Search Certified Professional](https://catalog-education.oracle.com/ords/certview/sharebadge?id=3185B297B63CFB0C026C0932DC7862BD722B907FC3332D6BDA2A5D96C927D306): Oracle; Oct 2025; professional.
- [Oracle Cloud Infrastructure 2025 Certified Data Science Professional](https://catalog-education.oracle.com/pls/certview/sharebadge?id=D9C78F28D89D65279F354EEE901A5B40788333EB0F3B9E5C2B36AE2DFF6599D1): Oracle; Oct 2025; professional.
- [Oracle Cloud Infrastructure 2025 Certified Generative AI Professional](https://catalog-education.oracle.com/ords/certview/sharebadge?id=3C89FBEBDA81EC0D06C13927A10CA75773E4117F437F99B4B06AF7356D24CC99): Oracle; Oct 2025; professional.
- [Astronomer Certification for Apache Airflow 3 Fundamentals](https://www.credly.com/badges/ef9a1b33-9899-46b7-b25e-5a2acb979e69/linked_in_profile): Astronomer; Oct 2025; professional.
- [Astronomer Certification DAG Authoring for Apache Airflow 3](https://www.credly.com/badges/863162ef-ee67-4e23-b577-82a36d96ebfa/linked_in_profile): Astronomer; Oct 2025; professional.
- [AI Foundations](https://oaiacademy.credential.net/3bcda655-d5ca-418f-aac2-f17724f886ad): OpenAI Academy; 16 Oct 2026; course.
- [Claude 101](https://academy.claude.com/verify/be08d5b205c977103968365dbf95bbc6): Claude Academy; 16 Oct 2026; course.
- [AI Fluency: Framework and foundations](https://academy.claude.com/verify/fd3decdcc20f36553c9678198ae14dcf): Claude Academy; 16 Oct 2026; course.
- [Intermediate Machine Learning](https://www.kaggle.com/learn/certification/ashwinupadhyay/intermediate-machine-learning): Kaggle Learn; 16 Oct 2026; course.
- [Academy Accreditation - Generative AI Fundamentals](https://credentials.databricks.com/d0424f1c-b0e0-4b02-beef-5fbbb4c6d80e): Databricks; Oct 2025; course.
- [Academy Accreditation - AI Agent Fundamentals](https://credentials.databricks.com/bd8fd17f-12f6-4f9b-8da0-4c68b628ed02): Databricks; Oct 2025; course.
- [Kubernetes for Absolute Beginners](https://certificates.kodekloud.com/a22750a7-822e-449c-bcb9-6e048a98f5ca/2c52f2b1-b94a-467d-89da-a6317ba68b4f/fe7d88e3-8261-42c6-86ae-707143cda34f.pdf): KodeKloud; Oct 2025; course.
- [RAG Crash Course](https://certificates.kodekloud.com/81da9e5d-809c-466c-a3b0-614ce677b524/74039b22-3f2e-45bc-acc7-e2aefe8e63ba/89a6ef67-6aba-4d40-983d-67112d3ce2be.pdf): KodeKloud; Oct 2025; course.
- [JavaScript 2019: JavaScript ES6 Certification Course](https://udemy-certificate.s3.amazonaws.com/pdf/UC-b337ecb9-867b-48e8-b3b2-6800d07daf62.pdf): Udemy; Nov 2024; course.
- [AWS - Solutions Architecture Job Simulation](https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/pmnMSL4QiQ9JCgE3W/kkE9HyeNcw6rwCRGw_pmnMSL4QiQ9JCgE3W_GbrwZJ7GpEHHpCD3m_1752581762033_completion_certificate.pdf): Forage; Jul 2025; simulation.
- [Lloyds Banking Group - Technology Engineering Job Simulation](https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/Zbnc2o4ok6kD2NEXx/8AFfeg9k5udSCu6r5_Zbnc2o4ok6kD2NEXx_GbrwZJ7GpEHHpCD3m_1752586634915_completion_certificate.pdf): Forage; Jul 2025; simulation.
- [Deloitte Australia - Data Analytics Job Simulation](https://forage-uploads-prod.s3.amazonaws.com/completion-certificates/9PBTqmSxAf6zZTseP/io9DzWKe3PTsiS6GG_9PBTqmSxAf6zZTseP_GbrwZJ7GpEHHpCD3m_1752579647907_completion_certificate.pdf): Forage; Jul 2025; simulation.

## Awarded Kaggle badge records

- [1 Year on Kaggle](https://www.kaggle.com/certification/badges/ashwinupadhyay/49): awarded 2024-09-13; checked 2026-10-14T23:05:01.872Z.
- [2 Years on Kaggle](https://www.kaggle.com/certification/badges/ashwinupadhyay/50): awarded 2025-06-01; checked 2026-10-14T23:05:01.872Z.
- [Getting Started Competitor](https://www.kaggle.com/certification/badges/ashwinupadhyay/6): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Playground Competitor](https://www.kaggle.com/certification/badges/ashwinupadhyay/9): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Code Submitter](https://www.kaggle.com/certification/badges/ashwinupadhyay/13): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Python Coder](https://www.kaggle.com/certification/badges/ashwinupadhyay/30): awarded 2024-09-13; checked 2026-10-14T23:05:01.872Z.
- [R Coder](https://www.kaggle.com/certification/badges/ashwinupadhyay/31): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [API Notebook Creator](https://www.kaggle.com/certification/badges/ashwinupadhyay/34): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Colab Coder](https://www.kaggle.com/certification/badges/ashwinupadhyay/36): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Code Tagger](https://www.kaggle.com/certification/badges/ashwinupadhyay/37): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Notebook Modeler](https://www.kaggle.com/certification/badges/ashwinupadhyay/39): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Dataset Creator](https://www.kaggle.com/certification/badges/ashwinupadhyay/17): awarded 2024-09-25; checked 2026-10-14T23:05:01.872Z.
- [API Dataset Creator](https://www.kaggle.com/certification/badges/ashwinupadhyay/20): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Dataset Tagger](https://www.kaggle.com/certification/badges/ashwinupadhyay/22): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Competition Modeler](https://www.kaggle.com/certification/badges/ashwinupadhyay/29): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Kaggle Community Member](https://www.kaggle.com/certification/badges/ashwinupadhyay/101): awarded 2023-04-18; checked 2026-10-14T23:05:01.872Z.
- [Collector](https://www.kaggle.com/certification/badges/ashwinupadhyay/42): awarded 2025-01-21; checked 2026-10-14T23:05:01.872Z.
- [Bookmarker](https://www.kaggle.com/certification/badges/ashwinupadhyay/43): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Vampire](https://www.kaggle.com/certification/badges/ashwinupadhyay/44): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.
- [Stylish](https://www.kaggle.com/certification/badges/ashwinupadhyay/41): awarded 2026-10-08; checked 2026-10-14T23:05:01.872Z.

## Dated competition records

- [LLM Classification Finetuning](https://www.kaggle.com/competitions/llm-classification-finetuning): validation Log loss 1.0525683147808185; public Log loss 1.04297; checked 2026-10-08T11:55:42.727668+00:00. Prompt-grouped development holdout (Kaggle execution; used for model selection)
- [Predicting Airline Satisfaction](https://www.kaggle.com/competitions/playground-series-s6e10): validation ROC AUC 0.9602769654320251; public ROC AUC 0.9596; checked 2026-10-14T20:36:56.285997+00:00. Fixed 50/50 CPU/GPU blend selected from pooled development before scoring a 111,942-row fresh holdout. The holdout was part of the earlier development pool and is distinct from the public leaderboard.
