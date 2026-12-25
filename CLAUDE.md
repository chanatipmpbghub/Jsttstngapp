# Working on Frameroll

- Read `PROJECT.md` first: what the user cares about and how `app.js` is organized.
- When a change is finished, tested and pushed, open a pull request into `main` and merge it, both without asking (the user gave standing permission). Only merge when every suite below passes and the pull request is this session's own; otherwise leave it open and say why.
- Run `node tests/smoke.mjs phone` and `node tests/smoke.mjs ipad`, then `node tests/studio.mjs phone` and `node tests/studio.mjs ipad` and `node tests/arrange.mjs phone` and `node tests/arrange.mjs ipad` (each pair can run at the same time) before pushing. Chrome hides Safari's storage bugs: for changes to storage or backups also try WebKit (`apt-get install webkit2gtk-driver gir1.2-webkit2-4.1`, with a permanent data folder, and read the data again after a restart). After changing `look.js`, also run `node tests/look.mjs`; after `steady.js`, `node tests/steady.mjs`. Don't run `look.mjs` next to a `studio` run: it takes all the computing power and the live steadiness check then fails.
- Raise `APP_VERSION` in `app.js` and add a `CHANGELOG.md` entry for each release.
