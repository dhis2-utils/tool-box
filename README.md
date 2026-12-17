# DHIS2 Admin Toolbox

> ![Maturity: Experimental](https://img.shields.io/badge/maturity-Experimental-orange)  
> Intended use: Give overview of system admin tools released by the DHIS2 implementation team, their latest versions, and what is installed in a particular DHIS2 instance.  
> Maintainers: HISP Centre implementation team.

> [!WARNING]
> These tools are intended for system administrators, not end users. They are available as DHIS2 apps but have not been through the same testing as core apps. Use with care and always try them in a development environment first.

Lists the DHIS2 admin tools, their latest releases, and the versions installed on a DHIS2
instance. User documentation: [`docs/user/`](docs/user/tool-box.md).

## How it works

The app reads one static file, the release index, published at
`https://dhis2-utils.github.io/tool-box/releases.json`. A GitHub Actions workflow in this repo
([release-index.yml](.github/workflows/release-index.yml)) rebuilds that file every day, and
whenever `tools.json` changes, by asking GitHub for each tool's latest release. Nothing is
fetched from the GitHub API by the browser, so no token or account is needed.

For each tool the app shows the installed version, the latest released version, the release
date, a status (up to date, update available, not installed, no release yet) and a download
link. Because of CORS restrictions on GitHub release assets, tools cannot be installed from
inside the app: download the zip and install it with the App Management app.

Only apps you have access to are listed by DHIS2. Users without the `ALL` authority see a
warning, because tools they cannot open appear as not installed.

Known limitations are in the
[user documentation](docs/user/tool-box.md#tool-box-limitations).

## Upgrading from 1.0.0 or earlier

The app key changed from `DHIS2-Admin-Toolbox` to `tool-box` in 1.1.0, so DHIS2 installs
the new version as a separate app. Install it, uninstall the old "DHIS2 Admin Toolbox" in App
Management, and add the new app to every user role that gave access to the old one. Bookmarks
to the old app URL stop working.

## Adding or moving a tool

Edit [`tools.json`](tools.json). Each entry has the GitHub `repo` and the app's display
`name`. Installed apps are matched on the app key, which is the repo name. The display name
is the fallback for older releases whose key differs, so keep it equal to the manifest
`name`. Pushing the change to `main`
rebuilds the index. When the repositories move to another organisation, update the `repo`
values here and `RELEASE_INDEX_URL` in `src/config.ts`.

## Repository setup (one-time)

GitHub Pages must be enabled for this repo: Settings, Pages, source "Deploy from a branch",
branch `gh-pages`, folder `/`. The first index appears after the workflow has run once
(Actions, "Release index", "Run workflow").

## Development

Requires Node 22, pnpm 10 (`npm install -g pnpm@10`) and a DHIS2 instance to run against.
Supported DHIS2 versions: 2.40 and later (`minDHIS2Version` in `d2.config.js`).

```
pnpm install
pnpm start --proxy https://play.im.dhis2.org/dev-2-43
```

`pnpm start` serves the app on port 3000 with a CORS proxy on port 8080 pointed at the
given DHIS2 instance; log in at `http://localhost:3000` with `http://localhost:8080` as the
server. When proxying to your own DHIS2 2.41+ instance instead of a play server, browser
login needs `http://localhost:3000` and `http://localhost:8080` in that instance's CORS
allowlist (`POST /api/configuration/corsAllowlist` with that JSON array, or System Settings →
Access → CORS allowlist). Before the index is published, or to test against a different
index, set `DHIS2_RELEASE_INDEX_URL`:

```
DHIS2_RELEASE_INDEX_URL=http://localhost:8099/releases.json pnpm start
```

A local index server for `DHIS2_RELEASE_INDEX_URL` must send `Access-Control-Allow-Origin`
(for example `npx serve --cors`).

Other scripts:

| Command                                | Purpose                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm lint`                            | Lint and format check (Ultracite on Oxlint and Oxfmt)                      |
| `pnpm format`                          | Format all files with Oxfmt                                                |
| `pnpm typecheck`                       | TypeScript type-check                                                      |
| `pnpm test`                            | Jest tests for the app                                                     |
| `pnpm test:index`                      | Tests for the index script                                                 |
| `pnpm build`                           | Production bundle at `build/bundle/tool-box-<version>.zip`                 |
| `node scripts/build-release-index.mjs` | Build `releases.json` locally (set `GITHUB_TOKEN` to raise the rate limit) |

## Releasing

Follow the release procedure in
[reference-tool-conventions](https://github.com/dhis2-utils/reference-tool-conventions/blob/main/RELEASE-WORKFLOW.md):
bump `version` in `package.json`, add a `## [x.y.z]` section to `CHANGELOG.md`, merge to
`main`, then push a tag `vx.y.z` on the merged commit. The release workflow builds the bundle
and attaches it to a GitHub release with the changelog section as notes.

## License

© Copyright University of Oslo 2025. See [LICENSE](LICENSE).
