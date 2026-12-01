# Pages#39 acceptance failure: module version regression

Failed run: https://github.com/chenxingzi2371-sys/government-policy-public-site/actions/runs/46595344555 . Artifact upload, Pages deployment and anonymous HTTPS checks succeeded. The subsequent browser acceptance failed at verify-live.mjs:40 with `TypeError: withinRetention is not a function`.

The approved PR#7 merge af64f39 (successful Pages#38) exported withinRetention and the cache/lifecycle helpers. The following automated metadata-sync commit df1406c replaced app.js and search.mjs with the older private-main mirror while retaining the newer verifier. Both overwritten files are byte-identical to that producer's main mirror. The dynamic import resolved the correct path, but destructuring a missing export produced undefined; invoking it caused the TypeError. This was not resolved by changing spelling or weakening assertions.

Fix:
- Restore only app.js and search.mjs from the already approved af64f39 version. Preserve current public.json/status.json, index.html and CSS.
- Share an explicit callable-export contract between live verification and a prepublication package check. Check every named app import too. A missing export produces a precise failure before upload/deploy; all postdeployment anonymous/date/department/count/link checks remain.
- Companion private repair makes ordinary automatic sync data-only (public.json/status.json). Frontend and workflow changes must use reviewed public-repository PRs, so a legacy private bundle cannot downgrade the reviewed app again. No sender, scheduler, collector or Webhook changes.

Validation before PR:51Node tests (32original+12lifecycle+7contract),4Pages guard Python tests, and local1440/390/320px browser checks passed. Each browser checked all four date presets, custom range, department/type/region filters, statistics identity,78matching official title links, selection/export and no horizontal overflow.12online/offline cache cases passed. These are local checks against the current public JSON, not a production redeployment or proof that every government detail endpoint returns200.

Neither repository main nor public JSON has been changed during this repair. Approval is required before merging/deploying. Review both repairs together; protect application ownership in the data producer before the next automatic sync can overwrite the public app.
