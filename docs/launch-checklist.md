# Production cutover checklist

## Before switching DNS

- [ ] Unzip, inspect, load into a **private** RAD-owned Git repository.
- [ ] Run `npm ci`, `npm test`, `npm run build`.
- [ ] Connect production static host to the repository and preview the deployed build.
- [ ] Test mobile, desktop and keyboard navigation, contact and RFP flows, site search, calculators and all Intelligence Center pages.
- [ ] Exercise the AI Visibility Index lab with fictional data, including JSON import/export, CSV, print, progress, evidence capture, and restoration in a fresh browser.
- [ ] Export any real existing research study JSON from the previous browser/origin.
- [ ] Configure and test form POST endpoints with dummy records, thank-you/error states, spam prevention, CRM handoff and notifications; verify optional RFP file-upload setup if required.
- [ ] Supply actual gated playbook and configure protected delivery; do not place private files in public static directories.
- [ ] Restore required GA4/GTM events, consent banner/opt-out choices and verification tags; inspect actual tracking only with consent rules applied.
- [ ] Verify asset licenses and privacy, cookie, legal and accessibility statements.
- [ ] Crawl root paths and legacy alias URLs, test 404 and redirect handling; validate JSON-LD in a structured-data testing tool.
- [ ] Stage without public indexing; verify current production domain remains online.
- [ ] Record current DNS, hosting and rollback configuration. Keep old site temporarily.

## Cutover

- [ ] Configure www.radenrollsedu.com as custom domain at the new production host.
- [ ] Follow exact DNS instructions for the new host; preserve email MX, TXT and other unrelated records.
- [ ] Verify HTTPS and apex/www redirects; enforce HTTPS after certificate issuance.
- [ ] Verify the live domain (not staging URL), canonicals, Open Graph images, robots.txt, sitemap.xml, llms.txt, Markdown variants and feeds.
- [ ] Confirm real lead delivery and analytics with an authorized non-sensitive test.
- [ ] Check Search Console ownership and submit the updated sitemap.
- [ ] Re-import relevant JSON research studies from locally saved export files.
- [ ] Monitor broken links, accessibility, performance, organic landing pages, form completion rates and conversion events during the transition.
- [ ] Keep rollback option available until the new site is confirmed stable.
