# Activate RAD Enrolls lead capture on Netlify

The site preserves a clearly labeled email-app fallback until native Netlify Forms has been enabled and verified. Never store credentials in this public repository.

1. Confirm Netlify is connected to this repository, with the existing production branch. The included netlify.toml sets npm run build and build/ as the publish directory.
2. Enable form detection in Netlify Forms and deploy. Verify forms rad-consultation, rad-rfp, and rad-playbook.
3. Add both email notifications (all verified forms): joe@riveravenuedigital.com and info@riveravenuedigital.com. Confirm recipient validation if required.
4. Set the Functions-scoped environment values CRM_ORIGIN (private Lead Center server origin), RAD_SYNC_KEY (dedicated integration secret) and CRM_SITE_ACCESS (private server access credential). Never expose these in the frontend or GitHub. The verified form event function sends the lead to the authenticated RAD-only import API; Netlify retains the verified submission if forwarding fails.
5. Set the build-scoped RAD_NETLIFY_FORMS_ENABLED=true and redeploy to activate direct browser submissions. Verify a clearly labeled test lead in Netlify Forms, both email inboxes and Lead Center. If direct capture fails, set the value false and redeploy to restore the email fallback.
6. The GA4 property G-Z3C35J2WWP is installed behind the analytics preference. Mark generate_lead as a key event and inspect Realtime/DebugView after an opt-in test. The event contains only form type, not lead PII. Email-app fallbacks do not count as confirmed leads.
7. Keep the protected playbook protected: no full resource file was available in the Sites source. Access requests are followed up by RAD.

Netlify's form detection and email recipients are dashboard configurations, not repository files.
