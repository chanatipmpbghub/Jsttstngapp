# Frameroll project notes

Goal: a better, personal version of the SCRL app (carousel and collage maker for Instagram), used on iPhone and iPad as a Home Screen web app. Single user. No accounts, no server.

## What the user cares about (keep honoring these)
- Easy to use on a phone, SCRL-like: canvas in the middle, bottom toolbar, panels that slide up, a context row under the canvas for the selected item.
- Free layout: every photo, video and text is its own layer (drag, resize, rotate, pinch). Hold = place it (`pickUp()`, `dropOn()`, `swapPics()`): dropped on a layout photo the two change places, on an empty frame it fills it; works for tapped and untapped photos, loose or framed. Tap, then drag at once = move freely, also over a layout. A hold takes the photo that is visible under the finger (not the selected one under it), nothing stays selected after a swap, and a layout photo without a target keeps its place (`g.stay`): a refused swap must never move a photo out of the layout.
- Resizing is one-sided: the opposite side or corner never moves (`resizeFrom()`); no growing from the centre.
- Swiping must never move a photo by accident: only a selected (tapped) or held photo moves. Sliding is one continuous strip with momentum; only the vertical direction is locked, no page-by-page snapping.
- Imports stay on the current slide as one diagonal stack, however many; never spread them out or force new slides.
- Several projects, shown as cover pictures without names or other text.
- A layout never moves, removes or auto-fills photos. The user arranges by hand, or taps Arrange my photos. Suggest first before changing this.
- Snapping must be weak (it was too strong before). Default is "Light". It covers moving (`snapMove()`) and resizing (`snapSize()`: edges, same width, same height).
- No accidental crop: crop starts only from the Crop button.
- Crop shows the rest of the photo faded outside the frame, with a ratio bar and a custom ratio at the end.
- Style can be preset before selecting anything, then changed per photo.
- A Position panel for arrange, align, fill and flip.
- Exports like SCRL: separate carousel images, long image, scrolling panorama video, saved through the iOS share sheet.
- Ratio custom field takes only a ratio (W : H), not pixels.

## Architecture (app.js, one file, no build step, no libraries)
- Coordinates: the whole project is one wide canvas in "slide units". Slide width `U = 1080`; height `st.h` from the ratio. Slide `i` covers x from `i*U` to `(i+1)*U`. Layers can sit anywhere, including across slide edges (that is how panorama works).
- `layers[]`: `{t:'p'|'t', X,Y (center), w,h, rot, fx,fy (flip), ...}`. Photos also have `m` (media object), `cz` (zoom 1..6 on top of cover-fit), `cx,cy` (-1..1 pan inside frame), `bw,bc,r` (border width, color, corner radius). Text has `s, size, color, f`.
- `pool[]`: imported media `{id, blob, url, el, type}`. IndexedDB: `media:<id>` blobs (ids unique across projects), `p:<pid>` project JSON (its `pool` lists its media ids), `m:<pid>` `{id,updated,thumb}` for the project list, `cur` last open project. `schedSave()` runs from `sync()`; `saveNow()` writes at once. `migrate()` converts the version 6 `proj` record.
- Removed pictures: `tidy()` runs after every save and deletes the media that no layer, `hist` or `redo` holds any more; `tidy(true)`, when another project is opened, ignores the undo steps. It does nothing while a file is being written (`m.wr`, `m.hurt`), during an export, or while a second window is open (web lock `frameroll`). Anything new that holds a photo outside of `layers`, `hist` and `redo` must be added to `unused()`, or it is deleted for good.
- Files dropped from other apps land in the invisible file field `#dropIn` and go through `addFiles(files, at)`, the same path as the Add button. The system photo picker's size can't be changed by a web page.
- Several at once: `multi` is null or the picked layers (`sel` is null meanwhile). `gbox()` is their box, `groupSize()` scales from a corner, `uid` lets undo find them again.
- Defaults for new projects: record `defs` {margin,gap,bw,bc,r}, applied by `freshSet()`; existing projects keep their own values.
- Below every slide: a handle and a menu button (`slideBtns()`, DOM elements placed over the canvas by `render()`), like SCRL. Hidden while something is selected, because the photo's own handles are there, and when there is no room below the slide. `lowPad()` is the room kept for them; on a low stage it shrinks to nothing. Moving: `sortStart()/sortPlace()/sortEnd()` show pictures of the slides in `#sort` and end in `moveSlides(order)`. Menu: `slideMenu()`, `addSlide()`, `dupSlide()`, `stepSlide()`, `delSlide()`.
- The + after the last slide: `addBtn()`. `bounds()` keeps room for it past the end, which is what brings it into view on the phone. There is no row of slide thumbnails (the user finds it not useful): slides are changed by swiping.
- Add has no panel (the user wants the photo menu with one tap, and no list of photos that were already added): `pickMedia()` clicks `#file`, which Safari allows only straight from a click. Safari on iPhone and iPad also drops a click when something new to tap (a toolbar) becomes visible between touching and the click, which Chrome doesn't do; `tests/arrange.mjs` imitates it. So the + of an empty frame is a real button over the canvas (`frameBtns()`), which hands a moving or holding finger on to the canvas, and a tap beside it shows nothing before `cv.onclick` (`waitFill()`).
- Templates: `t:<id>` records in IndexedDB. `makeTemplate()` turns photos into empty frames (`tpl:1`), `useTemplate()` inserts slides. Slide backgrounds are layers with `t:'b'`, drawn first and never selectable.
- Looks: `L.look` (all keys are listed at the top of `look.js`), `L.tr` transparency, `L.sd` shadow. `picL()` keeps finished pictures in `looks`; `fine` = export size. Playing videos go through `Look.run(..., live)` once per new frame (`m.fr`, from requestVideoFrameCallback). The vignette is drawn by `vignette()` because it follows the frame. The panel's sliders come from the table `LSL`. Replace `L.look`, never change it in place (undo shares it). Every new look gets `lv:LV`; `newLook()` converts older ones (up to 7.18) when a project, the presets or a backup are read. Check with `node tests/look.mjs`.
- Light sliders are fitted to Lightroom: one landscape photo edited in both apps by the user (Exposure ±0.5, Contrast ±40, the others ±35), average difference 2.7 of 255 (4.7 before); a single curve per slider can't get below about 2.5. Exposure, Contrast, Whites and Blacks are tone curves in `table()`; Highlights and Shadows also look at the area (guided filter) and act less on a bright spot in a dark area. The measured points are in `tests/look.mjs`. Several sliders together are not compared yet. The photo is the user's own: keep it out of the repository.
- Color, Mix, Grade (brightness), Effects and Detail are fitted the same way, with about 100 settings of the same photo: average difference 3.2 of 255 where 7.18 had 13.7. What was learned: Lightroom works on color in "scene light" (`light()`, the film curve of Exposure undone) in ProPhoto primaries, and there its tools are simple. Temperature and Tint are gains per channel (`white()`), and Exposure joins in the same step. Saturation is HSV saturation with the brightness kept (`keep()`, with a limit, because blue hardly counts). The mixer's hue ±100 is half way to the neighbour color. Haze is subtracted. Grade's brightness is a tone curve per channel (`graded()`), its zones are also used for the tints. Not measured, so chosen by feel: tint strength of the wheels, mixer colors other than orange and yellow, Vignette above 0, noise reduction.
- A photo has only 256 steps per channel, and the film curve stretches the steps near white, so strong color would show rings in a sky: where nothing but the steps is there, `main()` smooths them first. `tests/look.mjs` checks this, and that no color tears away from its neighbours.
- Edit panel (tool `edit`, `editUI()`): the groups `data-tab`/`data-g` Video (`trimUI()`, only with one video selected), Light, Color and Effects (`lookUI()`). `eTab` is the chosen group, `tabNow()` the one that is shown. Inside are drop-downs `data-dd`; which are open is kept in `ui.dd` (defaults `DD0`). A slider with a parent in `LSL` is folded away below it. The user asked for this order: Curve, Light, Presets; Color, Mix, Grade; Effects, Detail. Keep rarely used sliders out of sight and don't add more without asking.
- Trim: `m.t0`, `m.len` belong to the video, not the layer; `range(m)` gives start and end, `looped()` repeats it. Presets: IndexedDB `lens`, `looks`.
- Sliders: `slide(input, {def,start,pow,nudge})` wraps a range input; the input keeps the value. After setting `.value` from code call `input._paint()`.
- Sound level: `m.vol` (1 = 100%, saved in `vols`). `applySound()` decides how: the element's own sound, or, where the volume is locked (iPhone, iPad) or above 100%, a muted element with its decoded sound next to it (`m.mix`), kept in step by `stepMix()`.
- Speed: `m.rate` (saved in `rates`), set on the element by `setRate()`. Sound played apart from the picture is stretched by `fitSound()`/`stretch()`, which keeps the pitch. Trim, looping and steadying all count in the video's own time; only `slideLen()` divides by the speed.
- Only one video plays at a time (`playVid()` stops the others): iOS pauses every other video with sound when one starts (WebKit `ConcurrentPlaybackNotPermitted`; `tests/video.mjs` imitates it).
- Whether a video plays is `m.user` (what the user started), not `el.paused`: a video that is only loading its first picture isn't paused either.
- Steady: `steady.js` has no browser code (`node tests/steady.mjs`). `measure()` plays the part once and stores the camera path as `m.path` (IndexedDB `stab:<id>`); `m.sb {amt,f}` are the settings; `steadyAt()` gives the correction for the frame on screen and `put()` paints with it.
- Backups: an uncompressed zip with `frameroll.json` and `media/`. `openBackup()` gives projects and media new ids and undoes everything when it fails. **Never store a slice of a file in IndexedDB**: WebKit writes the whole file, and after a restart the slice reads as garbage (seen with WebKitGTK 2.52). `solid()` rewrites it, big ones through a temporary file in OPFS. If a new kind of record belongs to a project, add it to `backUp()` and `openBackup()`.
- Sound: the video element plays its own sound (`playVid()` must be called straight from a tap). Exports decode it with `soundOf()`.
- Loading videos: `need(m)` makes sure one is loaded, `primeQ` loads them in turn, `spare()` parks all but `KEEP` (`m.cold`: no `src`, shown from `m.still`; size and length stay in `el._w`/`m.dur`), `again()`/`reopen()` retry after an error. Never read `m.el.currentTime` of a parked video: use `nowOf(m)`.
- Damaged videos (stored up to 7.10): the record's `blob.size` is the video's, but its content is the whole backup it came from. `isZip()` finds them, `healthy()` takes the video out, `walkZip()` also reads backups made from them.
- Videos: iOS paints nothing for a paused, never played video. `prime()` plays it muted briefly, `grab()` keeps a still (`m.still`), `pic(m)` chooses still or live element, `needTap` retries on the next tap.
- Piles: `pileUp()` places photos, `L.pile` remembers the spot, `inPile()` is false once the user has moved or resized the photo.
- Panel height on the phone: `#grip` is the handle, `ui {tall,rest}` the chosen heights (share of the app's height, IndexedDB `ui`), `sheetSize()` applies them. The iPad (700 px and wider) has the panel at the side and no handle; the user is happy with that part. They want as little room as possible taken above and below the slide: on its side, slides and tools share one row from 1100 px.
- Installed on an iPhone, `height:100%` and `position:fixed` leave out the status bar's height (873 of 932), only `100vh` is the whole screen (measured by others on iOS 18.2; pixels from `screen.height` get cut off). See the standalone rule in `style.css`; `tests/panel.mjs` imitates it. The iPad has the same fault (992 of 1024, seen in the user's screenshots), but also split view and windows, so there `wholeScreen()` measures first and sets `html.full`. Don't use `scrollIntoView`: it can push the whole page up (`showIn()` instead).
- `view {z,x,y,auto,fit}`: free zoom/pan of the editor. `bounds(z)` says where the view may rest, `settle()` ends every gesture (momentum, ends of the strip), `flyTo()/stepFly()` animate. `drawR()` renders with the view transform. Export uses `draw(ctx, x0, scale, false)` with no UI.
- `sel` = selected layer, `act` = active slide (used by layouts, add text, export "this slide"), `cropMode`, `lift` (long-press pick-up in progress), `D` = style preset for new photos, `st` = project settings, `ex` = export settings.
- `sync()` refreshes every control from state. Call it after any state change. `dirty=true` just redraws the canvas (used during drags).
- Undo: `save()` before a change pushes a snapshot of `N` and `layers`.
- Pointer handling is in `cv.onpointerdown/move/up`. One finger: handle drag, crop pan, moving the selected layer, otherwise swipe (tap selects, hold lifts). Two fingers: pinch on the selected layer (both fingers on it) or on the crop photo, otherwise zoom/pan the view.
- Crop: `anchorOf/applyAnchor` keep the photo fixed in slide space while the frame changes. `frameRatio()` never makes the frame larger than the photo.
- Export: `renderSlide / renderLong / renderScroll`. Videos are re-recorded in real time with MediaRecorder (MP4 on iOS) with audio routed through WebAudio. Result files are held in `pending` and handed to `navigator.share`, with download as fallback.
- Service worker is network-first with cache fallback, so uploading new files is enough to update.

## Known limits
- Video export is real time and has no sound mixing beyond the videos' own audio.
- No stickers, drawing or background removal (SCRL has these).
- Projects live in the browser storage of the device (clearing Safari website data erases them). No cloud sync; backups are made by hand.
- Not yet tried on a real iPhone or iPad by the developer; only in headless Chrome (`tests/smoke.mjs`).

## Backlog ideas
- Stickers, drawing.
- More layout presets, lock layer.
- A play-all preview.

## How to continue in a new chat
Attach this project (or the zip), say what to change, and ask for the updated files. Keep the files flat and keep `smoke.mjs` passing.
