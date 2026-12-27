# RAD Enrolls migration audit

**Date:** December 27, 2026  
**Original saved source:** Version 7, commit 188a1697327d5d71ef254154d249f9d28f4450d6.

## Verified source and build

| Check | Result |
| --- | --- |
| Saved source checkout | Latest saved version fetched; matching commit verified |
| Original static source tree | All 157 original dist files retained, with documented portability repairs |
| HTML documents | 128 (125 original, +2 geographic page/alias, +404) |
| Directory index routes | 64 (63 original, +1 recovered geographic page) |
| HTML route parity | All directory-index routes with non-root aliases matched byte-for-byte |
| Title, meta description, canonical parity | All original 125 HTML documents match the saved values |
| JSON-LD | 26 script blocks parse successfully |
| Sitemap | 59 loc entries (58 preserved, 1 recovered page added) |
| robots.txt / llms.txt | Original files byte-identical |
| Markdown files | 56; machine-readable public-content alternatives and a restricted-resource notice |
| Asset inventory | 74 files: original 21 files plus 53 localized assets including an existing PDF |
| CDN localization | All 53 unique referenced legacy CDN assets retrieved; type/signature verified; SHA-256 recorded |
| Local-reference checks | 8,569 per source/build verification, zero unresolved references |
| Existing shared CSS and core JS | styles.css, intelligence.css, rad-index.css, script.js, intelligence.js, rad-index.js, migration.js byte-identical |
| Syntax | Every JavaScript file passes Node syntax check |
| Runtime package dependencies | None (zero npm dependencies) |
| HTTP smoke tests | 73 routes passed at site root; 73 routes passed with /rad-enrolls prefix; missing route returns 404 |
| Protected content | No protected playbook document, credentials or user study data included |
| GitHub/production publication | Not performed; migration package only |

Test commands: `npm run check`, `npm test` (which runs root/subdirectory builds and a local HTTP smoke test), `npm run build`. The original AI Index lab's interactive score/capture test was previously performed in version 7; its scoring source and stylesheet remain unchanged.

The test confirms buildability, internal reference resolution, JSON-LD syntax, source parity, HTTP responses, and local asset integrity. It does not assert that external URLs, third-party form/CRM integrations, browser behavior on every device, analytics events, hosting provider behavior, search rankings or actual leads have been validated. No DNS was changed.

## Portability changes

1. Localized the 53 original legacy CDN resources, including exact favicon, stock image, original logo and one-pager file bytes. See the manifest for original URLs, paths, content type and SHA-256. Metadata image URLs changed from legacy CDN to the canonical production-domain local paths; favicon and runtime asset paths are root-relative.
2. Repaired four circular-on-cutover links: contact, RFP, playbook request and protected playbook landing page. Three allow contact/RFP/playbook requests by prepared email or configurable external HTTPS native POST endpoint. Protected content is not exposed.
3. Recovered Geographic Market Expansion public text/title/description/FAQ from the current original production URL because it was listed in llms.txt but omitted from the saved source. Applied existing RAD page styling and an existing local campus visual, added alias, Markdown, sitemap and page search entry.
4. Generated missing public Markdown alternatives and static RSS/Atom copies. The feed entries are based on public content in the export; the generated feed is not an export of private or historical feed data.
5. Corrected obsolete og:url `/my-post` on the corresponding graduate-program article to its real canonical route. Original canonical tags were unchanged, including case-sensitive canonical routes.
6. Rewrote same-domain body anchors to root-relative links, retained production SEO canonicals and all third-party informational/privacy/social links.
7. Added a custom 404 page, dependency-free scripts, configuration example, package files, validation CI, optional manual Pages workflow and deployment documentation.

## Items requiring RAD approval/configuration

- Production form submission, RFP attachments and CRM/notification routing.
- Gated playbook file and secure access/delivery mechanism.
- Analytics/Tag Manager, consent management, conversion tracking and updated privacy disclosures.
- Stock imagery/font/photo/logo usage rights on the new host.
- Staging and production DNS, TLS, redirect policy and cutover.
- Any real AI measurement automation, shared research database or user login (not in the original static site).
