# Operations

How the Royal Copeiras web app reaches production. The database, routines,
alerts and backup are in the backend's `docs/OPERATIONS.md`.

## From a commit to production

1. A pull request runs CI: `commits`, `format`, `lint`, `typecheck`, `build`
   and `bff`.
2. Merged into `master`, CI runs again on the push.
3. **Deploy Frontend to Vercel** deploys, and only passes when the new commit
   answers at `/api/version` and the page and its script load.
4. **Release** opens or updates the `chore: release x.y.z` pull request.
   Merging it creates the tag and the GitHub Release.

Vercel does not deploy by itself (`vercel.json`). Deploy the backend first when
this app depends on it. The version is in the sidebar.

## Secrets

| Where             | Names                                                                                                                 |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- |
| GitHub → Actions  | `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `API_URL`, `CRON_SECRET`, `RELEASE_PLEASE_TOKEN`, `SONAR_TOKEN` |
| Vercel Production | `BACKEND_GRAPHQL_URL` and the other variables read by `server/src/config/env.js`                                      |

`API_URL` and `CRON_SECRET` are the backend's, only to send the alert of a
failed deploy. `RELEASE_PLEASE_TOKEN` **expires**: without it CI does not start
on the release pull request.
`SONAR_TOKEN` is a token of SonarQube Cloud (My Account → Security), used by
`.github/workflows/sonar.yml`. The analysis is not a required check yet.

## Protected branches

`.github/rulesets/master.json` is the ruleset of `master` and `beta`: changes
only through a pull request, up to date and with every CI job green, no
deletion and no rewritten history. The administrator may bypass it.

The file is applied by hand, after a change to it is merged:

```bash
id=$(gh api repos/{owner}/{repo}/rulesets --jq '.[] | select(.name == "master rules") | .id')
gh api -X PUT "repos/{owner}/{repo}/rulesets/$id" --input .github/rulesets/master.json
```

When a CI job is renamed, added or removed, change both files together (CI
checks it) and apply the ruleset right before merging. Until then GitHub waits
for the old name.

Never approve CI for a pull request of somebody you don't know without reading
it: the workflows of a fork run on the same infrastructure.

## When something goes wrong

- **The deploy failed before "Deploy to Vercel":** production still runs the
  previous version.
- **The smoke test failed:** the new version may be live and broken. In Vercel,
  **Deployments → the previous one → ⋮ → Instant Rollback** brings the old code
  back at once. From then on new deploys **do not go live** (and the smoke test
  fails) until the rollback is undone: **Manage → promote a deployment**.
- **A release pull request waits for checks:** `RELEASE_PLEASE_TOKEN` expired.
