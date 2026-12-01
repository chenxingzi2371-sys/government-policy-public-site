# Thirty-day visibility and Pages publication safeguards

Development branch based on b39dcb19011ea57879ed4e344c4031df1583e51e. Review with the private monitor lifecycle PR. Neither PR creation nor passing CI authorizes deployment or merge.

- Layout, CSS, typography, two-column cards, filters, public metadata fields, links and export are preserved.
- The application passes the current Beijing day into search and open-project archive queries. Only current day plus preceding29days is visible, including custom filters. A midnight timer updates visibility while the tab remains open over a weekend; it does not start any crawler/deployment.
- Existing older JSON is logically hidden while waiting for the next successful weekday refresh. The private source physically trims the next public JSON; no current repository data file is changed by this PR.
- Uploaded Pages artifact has explicit github-pages name and1day retention. A separate anonymous API guard verifies exact upload output artifact_id, source run and nonzero artifact bytes before deploy-pages. A quota failure, absent ID,403, mismatch or missing artifact stops publication. It cannot erase the previously deployed site.
- The served catalogue preview uses the same current root application and JSON, not an old preview snapshot. Archived repository files and Git history are not rewritten or deleted. Legacy archived preview files are not separately included in the build.
- Optional browser failure screenshots retain3days and cannot block an already successful deployment. Actual browser checks remain required. Native Actions summaries/logs do not depend on successful artifact uploads.
- The website never fetches the private state or Secrets. Future successful root JSON updates come from the same source batch as the monitor. Historical date recovery, real publication and the private Release capability test are not executed by this branch.

Local verification:32Node search regressions,4Python Pages readiness fault tests, and1440/390/320px browser checks on the sanitized60-announcement,19-site/91-column archived-data export. This is not fresh Dec1 collection and not a production deployment. The underlying archive input remains unchanged. No CSS/index changes, production JSON edits, Secrets changes or real messages.

Rollback: reviewed application revert only, preserving current public data and private delivery receipts. If a new package or deployment fails, keep the previous serving version; do not retry a DingTalk send or rewind monitor-state. If a published application needs reverting, verify it can read the currently deployed JSON schema first.

## Second targeted review

No public UI/schema/data change. The private companion now passes read-only private discovery context into every TTL check, including automatic sync. Missing official dates remain unknown and outside dated counts; private first-discovery time is never exported as publication. Retired identities and verified relocation aliases recover the original TTL clock, while referenced backend records/receipts remain protected.

Future artifacts: successful daily/preflight runs do not archive bulky reports; their native summaries and verified bounded private Release snapshots provide current evidence once upload capability is accepted. Failure-only small diagnostics retain7days in the monitor (3days is too short across a weekend). Public browser failure screenshots retain3days, and the mandatory Pages deployment artifact retains1day. Failed optional uploads do not block prepared delivery. Existing artifacts, unread candidates, repository history and deployed JSON are untouched by these future retention settings. No policy can recover an artifact after expiry; raw HTML/PDF is not promised to be fully archived. The private Release upload gate must be validated independently before production publication.
