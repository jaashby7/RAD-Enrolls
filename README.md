# RAD Enrolls — Higher Education Marketing

**Independent GitHub migration package**  
Source: RAD Enrolls redesign, saved version 7 (December 27, 2026). The original saved source is represented by commit `188a1697327d5d71ef254154d249f9d28f4450d6`. This export is standalone and has migration-specific fixes documented below.

This is a **static multipage website**. It does not require ChatGPT Sites, a framework, a database, an AI API, a hosted component service, or a proprietary build system. The original editable HTML, CSS and browser JavaScript are in `dist/`. There is no separate React/TypeScript source or component tree to recover: these are the actual source files for the existing site.

## 1. What's inside

| Directory/file | Purpose |
| --- | --- |
| `dist/index.html` and route folders | All source pages, with copied `.html` legacy aliases. |
| `dist/assets/` | Original images, logos, fonts, and 53 previously CDN-hosted assets (including the one-pager PDF). |
| `dist/styles.css` | Global visual system, navigation, page layouts, responsive styles. |
| `dist/script.js` | Global navigation and interactions. |
| `dist/page-index.js`, `dist/migration.js` | Searchable site content index and capability search. |
| `dist/intelligence-center/`, `dist/intelligence.css`, `dist/intelligence.js` | Intelligence Center, executive outlook, funnel calculator and assessments. |
| `dist/intelligence-center/ai-search-visibility-index/`, `dist/rad-index.js`, `dist/rad-index.css` | RAD AI Search Visibility Index methodology and research lab. |
| `dist/portable-forms.js`, `dist/form-config.js`, `dist/portable-forms.css` | Portable lead request forms and optional public POST endpoint configuration. |
| `dist/sitemap.xml`, `dist/robots.txt`, `dist/llms.txt`, Markdown and feed files | SEO and AI discovery resources. |
| `scripts/` | Dependency-free checks, portable static build, local server and HTTP smoke tests. |
| `docs/` | Route and asset inventories, provenance, migration audit and launch checklist. |
| `.github/workflows/` | Validation CI and optional manually triggered GitHub Pages deployment. |

The source snapshot contained 125 HTML files / 63 directory-index routes. This export retains all of those files and adds the recovered Geographic Market Expansion page (with alias) and a custom 404 page, yielding 128 HTML files / 64 directory-index routes. Route counts include a legacy redirect and restricted-resource landing page. See `docs/route-inventory.csv`.

Shared header, mega-navigation, footer and CTA sections are authored directly in the HTML in the original project. Shared appearance and behavior are centralized in CSS/JS. Edit the matching directory `index.html` **and** its `.html` alias when making future changes; the validation script checks parity. The root home page has no separate alias.

## 2. Run locally

Install Git and Node.js **20+** (Node 24 LTS recommended; package tested with Node 24.24.0). No third-party npm dependencies are required. Node is only used for development and build scripts; the deployed website requires only static file hosting.

Unzip the archive and open the directory containing `package.json` in a terminal or Visual Studio Code:

```bash
npm ci
npm run dev
```

Open **http://127.0.0.1:4173/** in a browser. Do not use file:// URLs: root-relative paths, clipboard capabilities, and browser storage work more reliably via localhost or HTTPS. Optionally use `npm run dev -- --port 8080`.

Useful test routes:

- `/Contact-Us/`
- `/intelligence-center/`
- `/intelligence-center/enrollment-funnel-calculator/`
- `/intelligence-center/ai-search-visibility-assessment/`
- `/intelligence-center/enrollment-marketing-assessment/`
- `/intelligence-center/ai-search-visibility-index/`
- `/intelligence-center/ai-search-visibility-index/lab/`

## 3. Validate and build

```bash
npm run check    # source routes, aliases, metadata, JSON-LD and JS syntax
npm test         # builds and HTTP-tests root and project-subdirectory hosting
npm run build    # validated static export to build/
npm run preview  # serve build/ locally on port 4173
```

Stop the dev server before starting preview on the same port. Build does not bundle or transpile the actual application; it copies validated static source to `build/`, writes public form configuration and optionally adapts root-relative links to a repository URL prefix.

For generic root-domain hosting, deploy the **contents of `build/`** — not the project root. Alternatively, `dist/` is a ready-to-serve static tree with default email fallback forms. No server-side Node process is required in production. The local Node server is a development/test convenience, not a production web server.

For a GitHub project subdirectory build, set `RAD_BASE_PATH=/rad-enrolls` (the workflow derives this from Pages configuration). Example on macOS/Linux:

```bash
RAD_BASE_PATH=/rad-enrolls npm run build
npm run preview -- --base /rad-enrolls
```

PowerShell:

```powershell
$env:RAD_BASE_PATH = '/rad-enrolls'
npm run build
npm run preview -- --base /rad-enrolls
Remove-Item Env:RAD_BASE_PATH
```

SEO canonicals, Open Graph URLs, sitemap and AI discovery URLs intentionally use `https://www.radenrollsedu.com`, not a preview host. Protect staging from indexing and use the production domain for final SEO checks.

## 4. Move the code to GitHub

1. Create a new **private** GitHub repository, for example `rad-enrolls-edu`, under RAD's account or organization. Keep it private until RAD has reviewed asset licenses and source access. GitHub stores the code; it does not have to be your public web host. Do not initialize it with a conflicting README or license.
2. Open a terminal in the unzipped project's root (where this README and package.json are located).
3. Run these commands, replacing `YOUR-ORG` with your real account or organization:

```bash
git init
git add .
git commit -m "Import RAD Enrolls standalone website"
git branch -M main
git remote add origin https://github.com/YOUR-ORG/rad-enrolls-edu.git
git push -u origin main
```

Alternatively use GitHub Desktop: File → Add local repository (create a repository in the extracted project folder if prompted), commit all source files, then Publish repository, retaining private visibility. Upload actual files and directories, not the ZIP itself. The included `.gitignore` excludes credentials, local environment files and generated build output; package.json and the lockfile are tracked.

The CI workflow checks push and pull request changes. Use feature branches and PR review before merging to main.

## 5. Production deployment (recommended: GitHub + Cloudflare Pages)

GitHub Pages has commercial usage restrictions; use a Git-integrated static production host for RAD's business website. Cloudflare Pages is one suitable architecture; Netlify, Vercel or a conventional web server can also serve a static output folder.

1. In Cloudflare Pages, create a new project from Git and authorize your private GitHub repository.
2. Select the RAD repository and production branch `main`.
3. Framework preset: **None**. Root directory: repository root. Build command: **npm run build**. Build output directory: **build**.
4. Use Node 24 or another compatible Node version (20+). Configure only the optional public form endpoint variables if required.
5. Deploy first to the provider-generated preview hostname. Re-test all menus, research tools, forms and SEO URLs. Configure access or temporary noindex at the staging host to avoid duplicate indexing.
6. In the deployment host, configure the existing domain **www.radenrollsedu.com**. Follow the provider's exact DNS record instructions; do not switch DNS until the preview passes the launch checklist. Preserve MX/TXT email and validation records, existing apex-to-www behavior, and SSL.
7. After DNS cutover, verify HTTPS, production canonicals, redirects, structured data and actual leads. Resubmit the sitemap in Search Console. Retain the old hosting configuration for rollback during the transition.

Official references:
- Cloudflare Pages Git integration: https://developers.cloudflare.com/pages/get-started/git-integration/
- GitHub Pages custom workflows: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages
- GitHub Pages limits: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- GitHub Pages custom domains: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

**Optional GitHub Pages:** The included manually triggered Pages workflow supports a custom domain or a project URL for appropriate use. Enable Settings → Pages → Source: GitHub Actions, then run the deploy workflow manually. Check GitHub's current usage and account-plan rules before enabling. GitHub Actions deployment reads `RAD_BASE_PATH` from the Pages configuration and does not change DNS. Do not make the source repository public solely to enable Pages; RAD should retain control of code and asset access.

## 6. Backend dependencies and environment variables

**Required backend services: none for public pages or the existing interactive tools.** No framework runtime, hosting manifest, account credential, D1/R2 database, ChatGPT Sites API, OpenAI API key, or node_modules directory is required. Do not put confidential credentials in the repository, public JavaScript, or endpoint URLs.

| Environment variable | Required? | Purpose |
| --- | --- | --- |
| `PORT` | No | Local development/preview server port (default 4173). |
| `RAD_BASE_PATH` | No | Static build path prefix (empty for custom domain or root host). |
| `RAD_CONTACT_ENDPOINT` | No | Public HTTPS POST endpoint for contact form. |
| `RAD_RFP_ENDPOINT` | No | Public HTTPS POST endpoint for RFP form. |
| `RAD_PLAYBOOK_ENDPOINT` | No | Public HTTPS POST endpoint for playbook requests. |

See `.env.example`. These values are read from the environment by the build scripts. To load a local .env file directly with supported Node versions, use `node --env-file=.env scripts/build.mjs` for build and `node --env-file=.env scripts/serve.mjs --dir build` for preview. Hosting providers normally configure their build environment via the dashboard. Optional GitHub repository variables with these names can be set under Settings → Secrets and variables → Actions → Variables for the Pages workflow. Form endpoint URLs are **public** configuration and emitted into browser-readable JavaScript; never include secrets or tokens.

### Lead generation

The prior preview linked the contact, RFP and playbook CTAs to the original Duda website. After the custom domain switches, those links would lead back to the same page. This export replaces them with actual accessible request fields and a default **mailto** flow that opens a prepared message to info@riveravenuedigital.com. The user must send it from an email client. It is not a server submission and does not claim delivery.

For reliable production form submissions, configure the existing CRM/form provider or a small serverless backend before cutover. Each endpoint must accept a standard HTML POST with `name`, `email`, `institution`, `message`; return a thank-you/error response or redirect; handle validation, spam protection, privacy/retention, routing, and confirmations. RFP file uploads are not implemented; use your secure form/CRM uploader if desired. Provider-specific extra fields or authentication require integration; no secret can be safely embedded in the frontend. Use test data and verify notification and CRM routing prior to launch.

### Protected playbook

The saved site did not include the password-protected 2027 playbook document, password-protection backend, or live form setup. The protected route is retained with noindex/nofollow and a request-access CTA. No protected content is recreated or exposed. To restore gated download, supply the actual playbook and configure an access-controlled server/resource or CRM workflow with delivery and authorization. Do not put the protected file in a public static assets directory.

### RAD AI Search Visibility Index & Intelligence Center

The funnel calculator, readiness assessments, index scoring, lab demonstration, local study creation, manual evidence recording, charts, import/export and printing are client-side. Existing computational code and styles have been retained without modification.

- AI study records are stored in browser localStorage on the current site origin. Export JSON files before the domain changes; import them on the new site to retain studies. Existing browser records are not included in this source export.
- The Index is a manual evidence-based workflow, not an automated crawler or API integration. Actual measurements require collecting real responses from the AI platforms and coding them using methodology v1.0. The illustrative demo is fictional.
- Future automated AI research, server-side team storage, shared study records or accounts would require authorized API integrations, secure secret management and backend storage. None are necessary to run the current application.

### Analytics, consent and other integrations

No active GA4/GTM or Termly banner script, CRM submission service, payment system, or live AI backend was found in the saved source. Existing external privacy-policy, social and research links remain. Restore the desired analytics/consent configuration with RAD's actual IDs and consent rules; verify events and data collection before launch. Review policy pages that reference Duda or third-party processors so that they accurately reflect the new host and integrations. Preserve the existing Google verification meta as included.

## 7. SEO and migration inventory

- All original HTML document titles, meta descriptions and canonical tags match the saved version. Shared JS/CSS for the original design, calculators and AI lab are byte-identical.
- Localized legacy favicon links and Open Graph/Twitter/JSON-LD image references. Purely presentational assets load locally; absolute metadata asset URLs still point at the canonical production host.
- Retained `robots.txt` and `llms.txt` verbatim. Retained the existing sitemap entries and added the recovered Geographic Market Expansion URL.
- Added Markdown alternatives for public content and static RSS/Atom feeds because the prior exported pages linked to endpoints not present in the repository; these are generated from the exported public content, not an original Duda feed archive. XML-extension copies accommodate hosts which need explicit MIME. Existing feed discovery URLs remain.
- Corrected one stale `og:url` on the graduate program case-study article to its existing canonical address. Root-relative internal runtime links now remain in the exported site.
- Included a neutral 404 page. No production domain changes were made. For production redirects, favor HTTP 301 responses in the chosen host over the existing HTML fallback where a legacy page has permanently moved. Preserve the canonical production URLs and case-sensitive `/Contact-Us` route.
- See `docs/migration-audit.md`, `docs/route-inventory.csv`, `docs/asset-migration-manifest.json` and `docs/launch-checklist.md`.

## 8. Ownership and maintenance

Keep this repository private during migration. Source provenance and legacy asset URLs are recorded for RAD's review. Obtain or confirm transferable usage rights for stock imagery, typography, college logos, third-party photographs and the one-pager according to the relevant licenses. The archive does not assert ownership or grant new licenses. No private Git credentials or host provisioning metadata are included.

The migration was validated locally, including both root-domain and project-prefix HTTP serving; provider deployments, DNS changes, actual form delivery, external references, future SEO ranking and third-party service account access were not tested or configured. Use the launch checklist before publishing.
