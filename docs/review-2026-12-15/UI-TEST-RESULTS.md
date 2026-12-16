# UI test results, 16 December 2026

The e2e suite (`e2e/run.sh`, contract version 1) ran against the 1.1.1 bundle
(`tool-box-1.1.1.zip`), built from the `chore/conventions-review` branch with the M1 change
included. Each version ran on a fresh test instance with the Sierra Leone demo database for
that version, as a user with the ALL authority. The release index was the live one, generated
16 December 2026. An earlier round on the same day, with the 1.1.0 bundle before M1, also
passed 5/5 on all four versions.

| Flow                | 2.40.12 | 2.41.11 | 2.42.7.1 | 2.43.3 |
| ------------------- | ------- | ------- | -------- | ------ |
| `admin-table`       | Pass    | Pass    | Pass     | Pass   |
| `limited-user`      | Pass    | Pass    | Pass     | Pass   |
| `index-unreachable` | Pass    | Pass    | Pass     | Pass   |
| `stale-index`       | Pass    | Pass    | Pass     | Pass   |
| `apps-unavailable`  | Pass    | Pass    | Pass     | Pass   |

| Version  | Database                          | Result | Duration |
| -------- | --------------------------------- | ------ | -------- |
| 2.40.12  | Sierra Leone demo database, 2.40  | 5/5    | 17 s     |
| 2.41.11  | Sierra Leone demo database, 2.41  | 5/5    | 16 s     |
| 2.42.7.1 | Sierra Leone demo database, 2.42  | 5/5    | 14 s     |
| 2.43.3   | Sierra Leone demo database, 2.43  | 5/5    | 18 s     |

After every run, `GET /api/dataStore/e2e-state/tool-box` returned 404 and no `E2E` user role
was left on the instance.

## Notes on the runs

- The runs cover both ways of matching an installed app. The toolbox matches on its app key
  (`tool-box`). Job Status Tool 0.2.0 and Dashboard Pruner Tool 0.1.7 have no `short_name` in
  their manifests, so DHIS2 derives other keys, and they match through the display-name
  fallback.
- In the 1.1.0 round, the first 2.40 run failed `limited-user` with `Connection reset by
  peer` from an API call. Tomcat had not restarted, and the re-run passed 5/5, so this was a
  network problem, not the app.
- The fixture downloads in `test_toolbox.py` use `urllib.request.urlopen(...).read()`. Behind a
  proxy that cuts responses short, setup stops with `IncompleteRead` and exit code 2. This is
  correct contract behaviour, but a retry on download would make the suite more tolerant.

## Screenshots

The screenshots were read, not only the pass results. On every version the admin table shows
12 tools sorted by name, an **Index updated** line, no out-of-date notice, **Up to date** for
the toolbox (1.1.1 installed, 1.1.0 the latest in the index) and **Update available** for Job Status Tool 0.2.0 and Dashboard Pruner
Tool 0.1.7.

| Version | Admin table                               |
| ------- | ----------------------------------------- |
| 2.40    | ![2.40 admin table](screenshots/2.40-admin.png) |
| 2.41    | ![2.41 admin table](screenshots/2.41-admin.png) |
| 2.42    | ![2.42 admin table](screenshots/2.42-admin.png) |
| 2.43    | ![2.43 admin table](screenshots/2.43-admin.png) |

On 2.43, the other four states:

- User without ALL: **Limited view of installed apps**; the toolbox shows **Up to date** and
  every other tool **Not installed**.
  ![2.43 limited user](screenshots/2.43-limited.png)
- Old index (`generated_at` set to 1 January 2025): **The tool index is out of date**, with
  the table still shown.
  ![2.43 stale index](screenshots/2.43-stale-index.png)
- Index blocked: only **Could not load the tool index**, naming the index URL.
  ![2.43 index unreachable](screenshots/2.43-index-unreachable.png)
- `/api/apps` blocked: **Could not read installed apps**; installed version and status show
  **Unknown**.
  ![2.43 apps unavailable](screenshots/2.43-apps-unavailable.png)

## Not covered

The manual checks that need a person in the browser have not run: links opening in a new tab,
the author and icon in App Management, the browser console, and the user documentation
against the screen.
