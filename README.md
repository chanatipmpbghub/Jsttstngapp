# momento

A personal carousel and collage maker for Instagram, in the spirit of SCRL, built to run as a Home Screen app on iPhone and iPad. Everything runs in the browser. Photos never leave the device.

## Files

| File | What it is |
|---|---|
| `index.html` | Page structure: top bar, canvas, tool bars, panels |
| `style.css` | Look and layout (phone layout, iPad side panel) |
| `app.js` | All behavior (see `PROJECT.md` for how it is organized) |
| `look.js` | Looks: the light and color engine |
| `denoise.js`, `denoise.bin` | Noise reduction that keeps the details, and its trained numbers |
| `tests/` | Checks for the developer; the app doesn't use them |
| `steady.js` | Steadies shaky videos |
| `sw.js` | Service worker: offline use, and always fetches the newest files when online |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Home Screen app info and icons |
| `tests/smoke.mjs` | Developer-only browser test. Not needed on the website |
| `PROJECT.md`, `CHANGELOG.md` | Notes for continuing development |

The files are flat (no folders) on purpose, so they can be uploaded from an iPad.

## Put it online (GitHub Pages, free)

1. Create a GitHub repository and upload every file except the `tests` folder and the `.md` notes (those are optional).
2. Repository **Settings → Pages → Deploy from a branch → main → / (root) → Save**.
3. Wait a minute or two. Your address is `https://<your-name>.github.io/<repo-name>/`.
4. On iPhone or iPad open it in **Safari → Share → Add to Home Screen**.

## Update it

After a new version is made, upload only the changed files (usually `index.html`, `style.css`, `app.js`, `sw.js`) to the repository: **Add file → Upload files**, then **Commit changes**. The app picks up the new files the next time it is opened with internet. The version number shows under **Canvas → Project**.

## Run the test (optional, needs Node, Playwright and Chrome)

```
node tests/smoke.mjs
```

It opens the app in a phone-size and an iPad-size browser, swipes, selects, moves, imports piles, swaps, zooms, switches and deletes projects, exports and reloads, and saves screenshots to `/tmp/shots`.
