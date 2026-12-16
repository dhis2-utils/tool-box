# Review findings: DHIS2 Admin Toolbox 1.1.0 (+ unreleased)

Reviewed: 2026-12-15 · Scope: code review and conformance with
[reference-tool-conventions](https://github.com/dhis2-utils/reference-tool-conventions) at
`24cad0f`, including adoption of its lint setup (LINTING.md) · Reviewer: agent (Claude Code,
Opus 5.5)
Base commit: `875c008` (`main`, "Merge pull request #13 from dhis2-utils/chore/rename-dq-helper")

## Summary

The app code is small, typed and well tested. Nothing in it is broken. The work was mostly
conformance: the lint setup moved from ESLint and Prettier to Ultracite on Oxlint and Oxfmt,
the author string now matches NAMING.md, the e2e README now meets TESTING.md, agent working
notes that named team-internal tooling were removed, and user documentation was added in
`docs/user/`. One design change followed on 16 December, after a decision: installed apps are
now matched on the app key, with the display name as a fallback (M1). The branch is released
as 1.1.1.

The e2e suite ran on 16 December 2026 against the 1.1.1 bundle, with M1 included: 5/5 on
2.40.12, 2.41.11, 2.42.7.1 and 2.43.3 (see `UI-TEST-RESULTS.md`). The manual browser checks
(links, author and icon in App Management, console, user documentation) have not run yet.

Checks on the final tree: `pnpm lint` (Ultracite), `pnpm exec ultracite doctor` (8 passed),
`pnpm typecheck`, `pnpm test` (48 passed), `pnpm test:index` (9 passed) and `pnpm build` all
pass.

## Findings

### HIGH

None.

### MEDIUM

#### M1. Installed apps are matched by display name, which changes more often than the key

- **Where**: `src/lib/mergeTools.ts:44-48`, `src/types.ts:19-22`
- **What**: a tool's row is joined to `/api/apps` on a case-insensitive display name. Display
  names do change (`tool-dq-helper` was renamed to "Data Quality Configuration Tool" in
  `36a40fb`). If `tools.json` is updated before the release with the new name is installed,
  or an instance keeps an older release, the tool shows **Not installed** although it is
  installed. The app key does not have this problem any more: NAMING.md fixes it to the repo
  name and forbids changing it, and the latest release of all 12 listed tools already ships
  `short_name` equal to its repo name (checked by downloading every release zip in the live
  index on 2026-12-15).
- **Fix**: add `key` to `InstalledApp`, and match on
  `app.key === tool.repo.split('/')[1]`, falling back to the name for older installs whose
  key still differs. Update the README ("Adding or moving a tool") and the limitation in
  `docs/user/tool-box.md`. This changes product behaviour, so it was left for a decision.
- **Status**: fixed in 1.1.1 (`src/lib/mergeTools.ts`, with unit tests). The e2e oracle in
  `e2e/test_toolbox.py` uses the same order: key first, then name.

### LOW

#### L1. Pre-release suffixes compare as strings — `src/lib/compareVersions.ts:39-43`

`1.0.0-beta.10` sorts before `1.0.0-beta.2`. The impact is small: GitHub's
`/releases/latest` never returns a pre-release, so only an installed pre-release can be
compared, and none of the tools publishes one. Compare dot-separated identifiers numerically
when both are numbers, if it ever matters.

#### L2. The index guard checks only `repo` and `name` — `src/hooks/useReleaseIndex.ts:5-23`

A malformed `generated_at` renders as "Index updated Invalid Date", and a non-string
`version` reaches `compareVersions`. The index is produced by this repo's own script, so the
risk is low. Check `generated_at` with `Date.parse` and `version` as string-or-null in
`isReleaseIndex` if the format is ever produced elsewhere.

## Conformance with reference-tool-conventions

| Rule | Before | Now |
| --- | --- | --- |
| Repo name and app key (`tool-box`) | Conforms | Conforms |
| Author `HISP Centre - University of Oslo` (NAMING.md) | `HISP Centre, University of Oslo` | Fixed (`d2.config.js`, `package.json`; checked in the built manifest) |
| Icon (sha256 of `assets/app-icon-96.png`) | Conforms | Conforms |
| `LICENSE`, BSD-3-Clause | Conforms | Conforms |
| README header block | Conforms | Conforms |
| `ci.yml`, `release.yml` vs templates, action pins | Conform (extra `Test index script` step in CI) | Unchanged |
| `.sonarcloud.properties` | Conforms, with `src/test-utils/**` added as TESTING.md allows | Unchanged |
| Lint setup (LINTING.md, report-only) | ESLint and Prettier | Adopted (see "Changes made") |
| No team-internal dev tooling | `docs/superpowers/` named the instance broker, `dhis2-instances`, `$SANDBOX_HOST_PORT` and local paths; `e2e/README.md` named `local_admin`; `pnpm-workspace.yaml` mentioned a sandbox | Fixed: notes deleted, README and comment rewritten. The strings remain in git history |
| `e2e/README.md` opens with `> [!WARNING]`, local example URL, points to a way to get an instance | No | Fixed |
| `e2e/run.sh` contract | Conforms | Unchanged |
| User documentation in `docs/user/` (DOCS.md) | Missing | Added: `index.yml`, `index.md`, `tool-box.md` with the `about`, `before-you-start`, `install` and `limitations` anchors |
| README links to `docs/user/`, covers the developer topics | No link; limitations in README | Fixed; limitations moved to the user docs |
| Changelog format | Conforms | Unchanged; `[Unreleased]` entry added for the author change |

Validated-level evidence still missing (the badge is Experimental, so nothing is reported
against it): an `e2e/run.sh` pass on each of the last three DHIS2 majors, recorded with this
tree.

## Changes made

The lint migration followed LINTING.md steps 1 to 7. Code changes made to satisfy the new
rules:

- `import type` for type-only imports (autofix, 9 files).
- `Number.parseInt` instead of `parseInt` (autofix).
- Test mocks return `Promise.resolve(...)` instead of `async` functions without `await`
  (`Toolbox.test.tsx`, `useReleaseIndex.test.ts`, `build-release-index.test.mjs`).
- `ToolsTable.tsx`: the status `switch` has a `default` that assigns to `never`, so
  TypeScript still fails if a status has no case.
- `Toolbox.tsx`: the staleness check measures from the time the index was fetched
  (`dataUpdatedAt`) instead of calling `new Date()` during render (`react/purity`). The
  result is the same: the page does not re-render on its own between fetches.
- `renderWithProviders.tsx`: the wrapper component has a name (`react/display-name`).
- Disabled on one line each, with the reason: `no-await-in-loop` in
  `build-release-index.mjs` (sequential on purpose) and `no-script-url` in
  `ToolsTable.test.tsx` (the test feeds a `javascript:` URL that the table must refuse).
- `.agents/` and `skills-lock.json`, which `ultracite init --install-skill` adds, are in
  `.prettierignore`, so Oxfmt does not check vendored files.

## Notes for reference-tool-conventions

Found while adopting the lint template; worth folding back into LINTING.md:

- Step 4 says Oxfmt should change only import order on a Prettier-formatted repo. Oxfmt 0.71
  also wraps a union type that Prettier keeps on one line (`src/interfaces/apiQueryTypes.ts`).
- `ultracite init --install-skill` writes `.agents/` and `skills-lock.json`, which then fail
  `ultracite check`. The template could ship a `.prettierignore` entry for them.
- `default-case` fires on exhaustive `switch` statements over a TypeScript union. The `never`
  pattern satisfies it and keeps the type check; the template could say so.
- RELEASE-WORKFLOW.md says `minDHIS2Version` goes into the generated manifest. With
  `@dhis2/cli-app-scripts` 12.10.3 it goes into `d2.config.json` in the bundle, not into
  `manifest.webapp`.
- Outside this repo: the released manifests of four listed tools have no author, and one
  has `HISP Centre` (see the M1 check above).

## Claims investigated and rejected

- **Claim**: a `tools.json` name no longer matches a released manifest after the rename in
  `36a40fb`. **Refuted by**: all 12 release zips in the live index have a manifest `name`
  equal to their `tools.json` name.
- **Claim**: the release index has stopped updating. **Refuted by**: the live index had
  `generated_at` 2026-12-14T18:12Z on 2026-12-15.

## Environment gaps

No DHIS2 instance was available when this review was written. The e2e suite ran the next
day on fresh test instances for 2.40 to 2.43 (`UI-TEST-RESULTS.md`). The manual browser checks
still need a person: links, the author and icon in App Management, the browser console, and
the user documentation against the screen.
