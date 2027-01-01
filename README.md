# Ashwin Upadhyay — Portfolio

A portfolio for backend and applied AI engineering, with source-linked projects, upstream contributions, professional experience, and dated credential records.

[View the portfolio](https://wtfashwin.github.io/Portfolio/)

## What it does

- Presents public projects, accepted upstream changes, profiles, and technical writing.
- Uses React for the interface and background visuals.
- Pre-renders the React application so work and contact links are present in the initial HTML.
- Publishes standalone pages that need no JavaScript: the [dlt #4739 case study](https://wtfashwin.github.io/Portfolio/case-studies/dlt-adbc-parquet-memory/), the [merged pull request record](https://wtfashwin.github.io/Portfolio/open-source/) and a [backend resume](https://wtfashwin.github.io/Portfolio/resume/backend/).
- Generates `profile.json`, its `portfolio.json` alias, `portfolio.md`, and `llms.txt` for readers and crawlers.
- Includes an engineering notebook and project diagrams that explain the work.

The notebook and diagrams are explanations of the work, not live sessions or benchmark results.

## Develop

Use Node.js 20, as configured in the Pages workflow, and npm.

```bash
git clone https://github.com/wtfashwin/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Edit the content or interface, then check and preview the production build:

```bash
npm test
npm run check:theme
npm run build
npm run preview
```

The build generates the public exports, builds with Vite, pre-renders the application, and checks the crawler-facing output. The output directory is `dist/`.

## Content and source guide

- `src/data.js` — identity, experience, and projects. The employer title is left out of every page while `role` is `null`.
- `src/contributions.json` — every merged pull request outside this account. Counts on the site and in the exports come from this list. GitHub search can miss records, so check with the GraphQL `user.pullRequests` query. A record may carry a `release` (tag, ISO date, https URL) for the first tagged release that contains its merge; leave it out when unconfirmed. `maintainerQuotes` (at most four, exact text) feed the "What maintainers said" block, and each needs a matching claim in `docs/claims.json`.
- `docs/claims.json` — sourced wording, with scope and check date. A test fails if a page drops or changes the wording.
- `scripts/pages.mjs` and `public/pages.css` — the standalone pages. Update a page’s `updated` date only when its content changes; the sitemap uses it.
- `src/platforms.json` — public profiles and writing links.
- `src/kaggle-evidence.json` — dated Kaggle evidence. A competition's `finalStanding` has its own check date and source.
- `src/ui/` — interface and visual components.
- `scripts/generate-profile.mjs` and `scripts/prerender.mjs` — text/JSON exports and initial HTML.
- `tests/` and `scripts/refresh-work.test.mjs` — available tests.

Update public claims against their linked sources and retain the original evidence dates. Badge awards and competition scores have separate check times; refreshing badges does not reverify scores. Keep planned awards, private paths, and credentials out of public data.

[Public profiles](https://wtfashwin.github.io/Portfolio/#profiles) and [technical writing](https://wtfashwin.github.io/Portfolio/#writing) use native disclosures. The [Kaggle badge roadmap](docs/kaggle-badge-roadmap.md) and [public benchmark dataset](https://www.kaggle.com/datasets/ashwinupadhyay/measured-cpu-ml-benchmarks) provide supporting records.

## Available checks and utilities

- `npm test` — notebook-content and refresh-utility tests.
- `npm run check:theme` — fixed-palette source checks.
- `npm run check:crawlers` — checks the generated `dist/` HTML and text exports; run after a build.
- `npm run refresh:work` — local candidate-review utility; its ignored cache is excluded from public exports.
- `npm run check:refresh` — refresh-utility recovery tests.

## Deployment and limits

[GitHub Actions](.github/workflows/deploy.yml) builds and publishes GitHub Pages on pushes to `main`. The workflow runs `npm ci`, `npm test`, and `npm run build`. Vite uses a relative asset base for static hosting.

Credential and platform records are dated snapshots. Automatic activity feeds are excluded. The earlier scroll-theme utilities remain in source but are not mounted by the current fixed-palette design.

Crawler rules need an origin-level `/robots.txt` to govern crawling. A file at `/Portfolio/robots.txt` is informational for this project path. The effective file is in the `wtfashwin.github.io` repository. On 2026-12-17 it returned 200, allowed all paths and listed this sitemap.

`social-card.png` and `case-study-dlt.png` are 1200 by 630 renders of the generated SVG files. Render them again when the SVG text changes.

## License and attribution

No repository-wide license file is included. Instrument Sans is bundled with its [SIL Open Font License](public/fonts/OFL-Instrument-Sans.txt). Platform-logo notes are in [docs/platform-logos.md](docs/platform-logos.md).
