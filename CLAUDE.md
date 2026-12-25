# Working on Frameroll

- Read `PROJECT.md` first: what the user cares about and how `app.js` is organized.
- When a change is finished, tested and pushed, open a pull request into `main` without asking. The user merges it themselves.
- Run `node tests/smoke.mjs phone` and `node tests/smoke.mjs ipad` (they can run at the same time) before pushing. After changing `look.js`, also run `node tests/look.mjs`.
- Raise `APP_VERSION` in `app.js` and add a `CHANGELOG.md` entry for each release.
