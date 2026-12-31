# Changelog

## 7.44.0

- Light, Color, Mix, Vignette and all sliders of masks now work the way Lightroom does it: everything happens in one kind of light, the one in front of the camera, in the same order and with the same simple rules. Before, every tool had measured curves of its own, and errors added up when several were used.
- Contrast now turns around the same brightness as in Lightroom. Before, white areas of the photo (a white sky, a white wall) counted too much there, and Contrast could be 10 of 255 too dark or too bright.
- Masks: Exposure, Temperature, Tint, Saturation and Hue are on average 99.7 % the same as Lightroom's exports (99.4 before; the worst one 99.4, before 97). Bright tones under Exposure of a mask were up to 12 of 255 too dark, now 2. Soft edges of a mask are exact.
- The same tool for the whole photo and in a mask adds up as in Lightroom (for example Contrast 50 and 50: 99.6 %, 98.4 before).
- Photos with 12 to 14 sliders at once: 99.25 % (98.9 before). Exposure 99.66 % (99.56), Whites and Blacks 99.65 % (99.59), Vignette 99.69 % (99.61), Contrast 99.60 % (99.58; the test photos have no white sky). On the color chart with 6,320 colors 99.72 % (99.54).
- For comparison: Lightroom adds a tiny random grain to every edited photo, so even a perfect copy would only reach 99.67 to 99.73 % when points are compared one by one.
- Photos already edited with these tools look a little different with this version, with Contrast and a white sky clearly so.

## 7.43.0

- Highlights, Shadows and Clarity above 0 now work by one common rule, the way Lightroom does it: small differences between neighboring areas stay, large ones are softened (Highlights, Shadows) or strengthened (Clarity), and the middle brightness of the photo stays where it was. Before, each photo got a mix of curves from similar photos.
- Same as Lightroom's export at full strength, average of 48 test photos: Highlights 99.5 % (99.0 before), Shadows 99.3 % (98.8), Clarity 99.0 % (98.2). On eight photos of the user 99.4 % (99.0). For photos momento has never seen the rule reaches about 98.9, 98.9 and 98.5 % (98.1, 98.2 and 97.4 before).
- Highlights and Shadows together, or Clarity with Dehaze: 99.0 % (98.4 before; the worst photo 98.5, before 97.5).
- Structure of every size gets as much stronger as in Lightroom, within a few percent; before, Clarity did too little for fine details.
- Even areas and simple shapes stay as they are with Clarity and Shadows, as in Lightroom.
- Photos already edited with Highlights, Shadows or Clarity above 0 look a little different with this version.
- Known limits: pictures that are half pure white with one even tone beside it get too dark there with Clarity. Smooth gradients without any detail are off by up to 6 of 255 (3 before, because these very gradients had been learned).

## 7.42.0

- Dehaze now works with the same formula as Lightroom: same color of the haze, same strength in every part of the photo, no pink or cyan tints in clouds, and dark land keeps its depth.
- Same as Lightroom's export, average of 60 photos: Dehaze 100: 99.4 % (97.9 before; the worst photo 98.5, before 92.9). Dehaze -100: 99.6 % (98.2 before; the worst 99.0, before 95.1). Every single photo is closer than before. At 50 and -50: 99.6 %.
- Dehaze in a mask: 99.3 to 99.5 % (95 to 97 before).
- Clarity no longer gets weaker next to Dehaze; it does not in Lightroom either.
- Fine grain, for example in snow, is no longer smoothed away by strong color or Dehaze settings. Clean skies still stay free of rings.
- Photos already edited with Dehaze look different with this version.
- Known limits: the first time you use Dehaze on a photo it needs a moment longer than before. In videos Dehaze is a little less exact than in photos.

## 7.41.0

- Clarity above 0 follows Lightroom closer. In Lightroom it also makes whole areas a little brighter or darker, and how much depends on the photo. momento now learns that from pictures Lightroom edited, as Highlights and Shadows do since 7.40.0.
- Clarity 100, same as Lightroom's export: 97.4 % on photos left out of the learning (96.2 before; the worst photo 95.1, before 86.6). On the test photos themselves 98.2 %.
- Dehaze below 0: dark photos stay darker. The black parts of a night photo got far too much mist before. Dehaze -100 on the 48 test photos: 98.4 % (97.6 before; the worst photo 96.3, before 93.2).
- Highlights and Shadows learned from four more photos, which 7.40.0 had made a little worse than 7.39.0 (Highlights 0.7 % on two sunsets). They are back to where they were.
- Photos already edited with Clarity above 0 or Dehaze below 0 look a little different with this version, Highlights and Shadows very slightly.
- Known limits: Dehaze above 0 is as before (98.0 %); a new rule was better on some photos and worse on others. Dehaze -100 is 0.5 % worse on two sunset photos. Lightroom's Clarity is hard to predict: the same dark spot gets darker, brighter or stays as it is depending on its size.

## 7.40.0

- Highlights and Shadows follow Lightroom much closer. How strongly they work depends on the whole photo in Lightroom, and momento used to look at the average brightness only. Now it looks at the spread of light: the average without pure black and white, how much is pure black or white, and how dark and bright the ends are. From that it mixes the curves of the most similar of 59 pictures that Lightroom edited.
- Same as Lightroom's export at full strength: on photos momento had never seen, Highlights 98.1 % and Shadows 98.1 % (both 96.6 before; the worst photo 91.6 and 93.8, before 87.4 and 91.2). On the 48 test photos themselves 99.2 and 98.8 %. Highlights 100 and Shadows -100 are just as close.
- A picture of one even color stays as it is with both sliders, as in Lightroom.
- Photos already edited with Highlights or Shadows look a little different with this version.
- Known limits: photos that are mostly white, or with large even areas of two or three tones, are still the farthest away (92 to 96 %).

## 7.39.0

- Masks: shapes now fade as in Lightroom, measured on 31 of its own exports with masks. Linear Gradient, Radial Gradient (goes on softly to 1.4 of its radius) and Brush (every Feather, Flow and size) are 99.8 to 99.99 % the same; a large brush was 96 %.
- Brush: a stroke ends at the finger; before, it stopped up to a fifth of the brush earlier. A tap starts exactly as strong as in Lightroom.
- Masks: Contrast, Whites, Blacks, Temperature, Tint, Saturation, Hue, Clarity below 0 and Dehaze above 0 work differently in a mask than for the whole photo, in Lightroom too. momento now does the same. Same as Lightroom's export at full strength: Temperature 99.0 to 99.3 % (before 78 to 87), Tint 99.5 (91 to 93), Whites 99.7 (92 to 96), Blacks 99.4 to 99.7 (91 to 97), Contrast 99.6 (96), Saturation 99.1 to 99.7 (97 to 98), Hue 99.2 to 99.4 (98.5 to 99).
- Photos that already have masks look a little different with this version, because their masks follow these rules too.
- Known limits: measured at -100 and 100 on one photo, so the way between may still be a little off. Dehaze 100 in a mask is 95 % the same, Clarity 100 97 %, like the sliders of the whole photo.

## 7.38.0

- The version is easy to find: open Projects (the tiles button at the top left); it stands at the bottom of the screen with the small momento logo in front of it. The same line is at the end of the Canvas panel.

## 7.37.0

- Masks, Objects, Brush Select: hills, trees, sky, walls and other land are followed much better when you paint over them. Before, the network only knew things with a name, so trees in front of a hill came along. Bad selections on 160 photos with land and sky it never saw: 25, before 54.
- Things: a little better with loose strokes (34 instead of 43 bad of 582), strokes clearly over the edge (11 instead of 15 of 200) and several things painted in one go; a little worse with very neat strokes (24 instead of 18 of 400).
- Known limits: small trees in front of a hill can still come along in part, and hills painted with a small brush end about where the strokes end. Add a stroke for what is missing, or Subtract.

## 7.36.0

- Masks, Subject: finds people and animals much more reliably, also small ones, several at once and those in front of a wide landscape. Before, it often took a post, a hut or the view instead. A new network, trained on 17,900 public photos, now tells what is where: persons, animals, things, sky, mountains and so on. On photos it never saw, 1 of 78 people and animals was missed, before 17; and each one is outlined more exactly.
- Every person and animal is a part of its own, as before, to keep or remove. A thing that somebody holds, like an umbrella, comes as a part too.
- Masks, Sky: fog in a valley below the hills is no longer selected as sky, and bright clouds behind the hills are.
- Subject takes about as long as before although it looks for more; with many people or animals it takes a little longer. Two networks now work at the same time where the device allows it.
- Known limits: a post or a figure that looks like a person can still be selected (remove its part), and animals standing close together can share a part.
- The first Subject or Sky after this update loads the new network once (2.4 MB); after that it works offline too.

## 7.35.0

- Masks, Objects, Brush Select: what you paint over is selected much more exactly, above all small things, things behind others, and strokes that go over the edge. A second network does this now. It was trained on public photos with every kind of stroke: neat, loose, and far over the edge. Bad selections on photos it never saw, before and now: painted neatly 91 and 18 of 400, painted loosely 93 and 43 of 582, painted clearly over the edge 62 and 15 of 200.
- Painting over a part selects only that part: just the shirt, or just the stripe on a ball. A tap or a thin line still means the whole thing.
- Two people or things painted in one stroke are both selected more often (38 instead of 30 of 40 pairs).
- Taps, thin lines, Rectangle Select and Subject work as before.
- Known limit: something of the painted person that lies right next to somebody in front, like a hand beside another hand, can be left out. Add, Objects and a stroke over it bring it back.
- The first stroke after this update loads the new network once (3 MB); after that it works offline too.

## 7.34.0

- Exported videos are smooth. They used to be recorded live while the slide played: whenever the device was too slow for a moment, pictures were skipped. Now the video is made picture by picture, straight from the file, so none is missing or shown twice, however long each one takes. With one video on the slide the file keeps the timing of that video, at most about 30 pictures a second. It no longer takes as long as the video plays either: it depends on the device only.
- This needs iPadOS or iOS 26 for videos with sound and 16.4 for videos without. Where it doesn't work, the video is recorded live as before, and the window with the save button says why. Every finished file is opened once and compared before it is handed on.
- Cancel in the last moment of an export no longer hands the files over anyway.

## 7.33.0

- Photos could stay blurry, also when zoomed in, as soon as a project had more than a few of them (since 7.20). The app worked on all photos of the project, and those on other slides took the memory for the large versions, so the photo on the screen was shown in its small version of 1400 points. That looked like missing details after Noise reduction. Now only what is on the screen counts, the selected photo first.
- Projects with 20 to 40 edited photos: from about 20 on, every photo was worked out again each time the screen was drawn, and the app nearly stood still. Now only photos on the screen are worked out and drawn, very small ones in a tiny version, and the next slide is prepared when nothing else happens.
- Export: every slide worked out the photos of all other slides too, and the editor behind the window went on drawing. Both is gone, so exports are faster and recorded videos skip less.
- Noise reduction no longer starts for the small cover of a project while another slide is edited.
- Slides that all fit on the screen side by side stay in the middle. After going to the second one the next touch made them jump.

## 7.32.0
- New: Match, below the sliders in the Edit panel, after Reset all. Select one or several photos, tap Match, then tap the photo whose mood and tone you like, also on another slide. The app looks at the finished picture, so it can come straight from a camera or a phone, or be edited already, and it works in both directions. Only the photos' own sliders in Light, Color and Grade (shadows and highlights) move: every one can be changed afterwards, and one Undo takes it all back. Effects, curves, color mix and masks stay as they are. Videos work too.
- How well: on a room photographed by the user with a camera and a phone, the average color difference at the same spots fell from 9.7 to 4.1 (phone made like the camera) and 3.8 (camera made like the phone); about 2.7 is the best these sliders can reach there.
- Known limits: photos with very different contents or light only come closer. On 72 public photos, cut in two and one half matched to the other, the difference fell from 8.6 to 5.0 on average; 53 came closer and 19 ended up further away, a few of them clearly, mostly where the halves show quite different things. Blurred backgrounds and the sharpness of a lens don't come along.
- Noise reduction runs only once per photo. Before, only the last two cleaned photos were kept, and only while the app was open: with several of them in a project, "Removing the noise" came back after changing a slider or a mask, after an export, after zooming, and each time the project was opened, also while another photo was edited. Now the cleaned picture is kept in the storage, without any loss, and fetched from there. Zoomed in on a large photo, every place is cleaned once too, and what was ready when you moved on is not lost.
- Photos that already have Noise reduction are cleaned one last time after this update. The kept copy of a 26-megapixel photo takes about 17 MB; it is deleted with the photo or the project, or when Noise reduction is switched off, and gives way when the storage is full. Backups don't contain it.
- Export: a slide next to one with a video was saved as a video too, because the app went by the diagonal of the video. Now only slides count on which the video can be seen. This also saves the time of recording them.
- Export: the files carry a date inside, one second apart in the order of the slides. Photos sorts by date, and the videos used to come before the pictures.
- Export: while the files are made, a window shows a small still picture of each slide with the progress running around it, and Cancel. When they are ready and it took too long for the share sheet to open by itself, the button to save is right there in the middle of the screen.
- Export: Save to Photos or Share and Save to Files are below the options now. On the iPhone they stay in view at the lower edge of the panel.

## 7.31.0
- Export asks where to at once: "Save to Photos or Share" and "Save to Files" are the first things in the panel, above the settings. One tap makes the files and opens the sheet of iPhone or iPad; the extra Export button is gone. "Save Image" in that sheet stays the last step: a web app can't write into Photos by itself.
- Safari opens the sheet only within 5 seconds after a tap. A video, which records in real time, or many large slides take longer; then the app says "Ready" and asks for one more tap.
- What was made is used again for a second tap, but only while nothing has changed. Before, an old picture could be saved after an edit.

## 7.30.0
- Masks, Subject: everyone and everything that stands out is selected, not only the one in front. Each is a line of its own (Subject 1, Subject 2, …) with a small picture that shows which one it is, and Delete in its menu removes it. Objects have the small picture too. Where they overlap, each gets their own area; two people close together can still end up as one line. Add, Subject brings back what was removed and never adds the same one twice; when there is nothing more, it says so.
- Masks, Objects: what a finger paints beside the thing no longer comes along. The app looks for the thing in the middle of the painted area. A part of somebody in front of it is often left out, not always.
- Small things: they are looked at from closer up, and the selection is stored up to 2.5 times as fine. One tap on a small thing used to select half of the photo; on 16 public photos with careful outlines the match went from 24 to 54 %, and for a painted one from 50 to 56 %.
- Edges are cleaner, with less of a blurred rim.
- Subject takes about twice as long as before (7 to 12 seconds on the test computer), Objects 1 to 3 seconds.
- Known limits: very small things are still often selected wrongly (6 of those 16). Things of the same color that touch, and a small thing on top of a large one (a badge on a jacket), can still be taken for one. Subtract or the brush corrects that.

## 7.29.0
- Noise reduction keeps more fine detail: knit lines, leaves and stars. The network is nearly three times as large and learned from four more photo pairs of the user. Match with Lightroom's Denoise 100 on the whole photo before and now: autumn trees 97.5 to 99.3 %, knitted elephants 99.41 to 99.47 %, flower in the shade 99.38 to 99.43 %, stars 99.70 to 99.74 %. Faint lines are about 90 % as strong as Lightroom's, before about 70 %.
- It takes about twice as long as before (26 megapixels: 15 to 18 seconds on the test computer, before 8).
- A large photo is cleaned in parts; the places where they meet no longer differ.
- Masks: Sky no longer takes fog and far, pale hills in misty landscapes, and a starry sky is selected without holes. Hills that are hardly darker than the sky can still end up on the wrong side; the brush corrects that.

## 7.28.0
- Masks, after Lightroom's: select a photo, Edit, Mask, "Create new mask". Tools: Subject, Sky, Background, Objects, Brush, Linear Gradient, Radial Gradient, Color Range and Luminance Range. Every mask has its own Light, Color, Effects and Detail sliders, which come on top of those of the photo. Up to 16 masks per photo.
- Brush: round buttons for Size, Feather and Flow at the left edge of the photo, a finger on one goes up or down; the eraser is below them. The painted area shows in red.
- Objects: Brush Select (paint over a thing roughly, or tap it) or Rectangle Select (draw a box around it), and the app finds the exact edge. More things come with Add, and Subtract takes something away again.
- Holding a mask opens its menu: Rename, Duplicate, Duplicate and invert, Invert, Reset sliders, Delete. The eye next to it hides its effect. "Show overlay" shows the selection in red.
- Subject, Sky and Objects are found by small networks that run on the device; no photo leaves it. They are downloaded when first used (8 MB) and then work offline.
- In the Mask tab the view moves close to the photo and goes back afterwards.
- Known limits: masks are for photos, not for videos. Fog and clouds at the horizon can end up on the wrong side of Sky; the brush corrects that.

## 7.27.0
- Noise reduction keeps more of the finest details: a bigger network, trained further with the user's two photo pairs. Edges are straighter and the finest structure is about as strong as Lightroom's. Match with Lightroom's Denoise before and now: flower 99.50 to 99.54 %, small text on a dark photo 99.47 to 99.50 %, leaves 99.46 to 99.51 %. It takes as long as before.
- Contrast follows one rule for every photo, counted from the photo's own average light. Match with Lightroom on a backlit photo at -100 before and now: 98.9 to 99.5 %.
- Vignette below 0 darkens a bright sky as much as Lightroom does; it stayed up to 18 steps of 255 too bright. 99.3 to 99.6 %.
- Shadows is closer in dark and in high-contrast photos (98.0 to 98.8 % on the hardest one), and a smooth sky stays smooth also with every slider at its end.
- Curves: strong colors are a little closer.
- Photos with these sliders look a little different now.

## 7.26.0
- Effects and Detail are measured again on Lightroom's own exports, as Light and Color were in 7.25.0. Average match with Lightroom before and now: Vignette 87 to 99.4 %, Texture 99.0 to 99.6 %, Clarity below 0 99.1 to 99.6 %, Clarity above 0 97.6 to 98.1 %, Sharpening 97.0 to 99.0 %, Dehaze 97.0 to 98.6 %.
- Vignette is much stronger towards the corners and follows Lightroom's shape. Sharpening keeps the color of fine lines. Small amounts of Dehaze are gentler. Grain on small photos has Lightroom's strength; it was ten times too weak there.
- Noise reduction is trained with the noise of a real camera (photos the user made for this) and leaves no grain behind, as in Lightroom's exports. Edges are cleaner and fine lines crisper. Match with Lightroom's Denoise on two photos of 26 megapixels before and now: 99.0 to 99.5 % (a flower in grass) and 99.35 to 99.77 % (a dark table at ISO 12800); the second one with Sharpening 150 on top 97.9 to 99.7 %.
- Photos with these sliders look a little different now, those with Vignette clearly.

## 7.25.0
- Light, Color, Color Mix, Color Grading and the curves are rebuilt from Lightroom's own exports: a chart with 6,320 colors and four photos, 170 settings. They now match Lightroom by 99 to 99.8 % (Shadows 98 to 99.5), where saving the same photo twice as JPG gives 99.85. The largest steps: Whites 100 (91.4 to 99.6 %), Blacks 100 (96.4 to 99.7 %), color grading (92 to 99.8 %), the red, green and blue curves (91.7 to 99.8 %), Shadows 100 (93 to 98 % in the hardest photo).
- Photos with these sliders look a little different now, some of them clearly: Whites, Blacks above 0, Shadows, Color Grading.

## 7.24.0
- Dehaze is fitted again to Lightroom, at both ends. Below 0 the haze now also lies over dark parts of the photo and spills a little over leaves in front of it, as in Lightroom, where dark land stayed too dark before. Above 0 the photo is a little clearer. Photos with Dehaze look different now.
- Noise reduction leaves smooth areas cleaner: the faint clouds that stayed in dark and even parts are nearly gone, and edges are less ragged. Only the very finest grain stays, as in Lightroom.
- The handles in the middle of a photo's sides are thick round bars along the edge instead of dots, and can be grabbed anywhere on the bar. The corners stay round.

## 7.23.0
- Noise reduction keeps much more detail. The app now measures how much noise a photo has, so fine leaves in a clean photo are no longer taken for noise, and at 100 the finest part of the grain stays, about as in Lightroom. Photos with Noise reduction or Color noise look different now.
- Dehaze above 0 is fitted again to Lightroom: in a sunset the sky around the sun stays bright and soft instead of turning too strong and too dark.
- Grain: with the whole photo on the screen it is single fine dots, as in Lightroom, not soft blotches.
- The button for turning a photo or video is below it, with an arrow, and never on the picture. When there is no room below, it is left out; two fingers still turn the photo.
- The blue frame around the current slide is gone.
- Copy is called Duplicate and has a new icon.

## 7.22.0
- Clarity above 0 is fitted again to Lightroom, now with six photos. In a sunset the dark land stays dark and warm, where it turned grey and bright before, and its structure comes out about as strongly as in Lightroom. Hills far away and the sky keep more of their light and color.
- Texture makes bright leaves paler instead of browner, leaves dark ground as dark as it is, and the very finest structure (noise) grows less.
- Photos with Clarity or Texture look different now.

## 7.21.1
- An update of momento no longer removes the offline copy of other apps on the same web address, such as Friendly Planner.

## 7.21.0
- Noise reduction didn't work on a real iPad: the graphics chip gave no result there, and the app used the old blur without saying so. It now runs on the main processor, which gives the same result on every device, and shows how far it is. If it ever fails, the photo stays as it is and the panel says why. At 50 it does 72 % of its work, as in Lightroom.
- Zoomed in, an edited photo is as sharp as the photo itself. Before, everything edited came from a version of at most 12 megapixels, so Sharpening and Noise reduction looked soft. The same for large exports.
- Highlights and Blacks below 0 darken as in Lightroom, and so do Highlights above 0 and Shadows: they now count in light, not in brightness of the finished picture. Photos with these settings look a little different now.
- Clarity next to Dehaze no longer lifts dark land.
- The panel at the side of the iPad is as narrow as Lightroom's (304 instead of 380), with each slider below its name.
- Export has the choice of the size: 1080 (Full HD), 1440 (2K), 2160 (4K) and the largest. Videos go up to 2160.

## 7.20.0
- The app is called momento and has a new logo: golden on black when the device is dark, dark on cream when it is light. Projects, templates, presets and backups from Frameroll stay and still open.
- Noise reduction and Color noise keep the details. A small network that has learned to tell grain from fine structure runs on the graphics chip of the device; no picture leaves it. The first time on a photo takes a moment. Videos keep the simple noise reduction.
- Photos with a look are as sharp in the editor as without one, also zoomed out. Before, every edited photo was shown from a smaller version.
- Sharpening works on the cleaned picture, so it no longer brings the noise back, and has the strength and the narrow edges of Lightroom.
- Grain, Texture, Clarity and Dehaze are fitted again to Lightroom, now with several photos in different light. Grain has its size, softness and strength at every setting. Dehaze measures the color and the amount of the haze in the photo itself. Clarity brings out hills and clouds without glowing edges. Texture acts on fine structure and leaves hard edges alone. Photos with these settings look a little different now.
- The small pictures on the Layout buttons have the shape of the canvas.

## 7.19.0
- Look and Edit are one button, Edit, with Play directly left of it. Inside are Video (only for a video), Light, Color and Effects, and each has drop-downs: Light has Curve, Light and Presets; Color has Color, Mix and Grade; Effects has Effects and Detail; Video has Length, Speed, Sound and Steady. The app remembers which ones are open.
- Color, Mix, Grade, Effects and Detail are fitted to Lightroom, from the same photo edited in both apps with about 100 settings. Temperature and Tint reach about three times as far and also brighten the picture, Saturation, Vibrance and the color mixer work on the light instead of the finished picture, the brightness sliders of Grade reach the same tones, Dehaze, Clarity and Texture act on the same areas, grain is finer, sharpening is much gentler, and the vignette reaches black corners.
- New: Size and Roughness below Grain, and Radius, Detail and Masking below Sharpening. Tap the name of the slider to open them.
- Strong color settings no longer show rings in a sky.
- Photos edited before keep their Temperature, Tint, Sharpening and Grain: the values are converted once. Other color and effect settings can look a little different now.

## 7.18.1
- The round + after the last slide is larger and stands further from the slide, with the same space on both sides.

## 7.18.0
- The row of small slides at the bottom is gone, so the slide has more room.
- A round + stands beside the last slide and adds a new one after it. On the phone, swipe past the last slide to see it.
- The tools of a photo or video (Crop, Look, Edit and so on) stand in the middle below the slide.

## 7.17.0
- A tap on the + of an empty frame opens the photo menu on iPhone and iPad too. Safari dropped the tap, because the toolbar appeared between touching and letting go.
- A selected video has one Edit button instead of Trim, Speed and Sound. Its panel has the length, then the speed, then the sound, then steadying. "Keep this video's sound" in Style is gone, as Mute is in Edit.
- While a slide is moved, the small slides stand in the middle of the screen instead of down at the finger.
- The round arrows at the sides of the slide are gone. Swipe, or tap a small picture below.

## 7.16.0
- Photos and videos you remove from the slides are deleted from Frameroll's storage by themselves, once Undo can't bring them back any more: after 50 more steps, when you open another project, or when the app was closed. What older versions left behind goes when you open that project. The originals in the Photos app are never touched.
- Backups no longer contain photos and videos that are on no slide.

## 7.15.0
- Add opens the device's photo menu with one tap. The Add panel and its list of photos that were already added are gone. A tap on an empty frame and Replace open the menu at once too.
- Every slide has two round buttons below it. Drag the left one to move the slide: all slides shrink into a row and make room, and the row scrolls near the edges.
- The right one opens a menu for that slide: add a slide left or right, duplicate, move left or right, delete.
- The Grid tab is gone, as the new buttons replace it.
- iPad: the side panel starts with Layout.

## 7.14.0
- The Light sliders (Exposure, Contrast, Highlights, Shadows, Whites, Blacks) are fitted to Lightroom, from the same photo edited in both apps. Lower Exposure and Whites keep the sun white instead of grey, Whites no longer burns out the sky, Blacks lifts dark tones without haze, Contrast turns around the same brightness, and Shadows and Highlights reach the same areas with the same strength. Photos that already have Light settings look a little different now. Auto was adapted.
- iPad: the app uses the whole screen when opened from the Home Screen. It stopped 32 points above the bottom.
- iPad on its side: slides and tools share one row (screens from 1100 points wide), and the top bar is lower. The slide is about 15% bigger on a 12.9-inch iPad.

## 7.13.0
- iPhone: the handle above the panel works. Pull it down to make the panel lower and the slide bigger, pull it up for more room. A tap, a quick pull down, or pulling it to the bottom closes the panel. The height is remembered.
- iPhone: the Add panel is only as high as its photos need, so the slide is much bigger.
- Fixed on iPhone: opened from the Home Screen, the app stopped above the bottom of the screen and left an empty band there.
- The full-screen iPad layout is unchanged.

## 7.12.0
- Fixed: with several videos, Play started all of them. iPhone and iPad allow one video with sound at a time, so the chosen one stopped, another one played, and the button did not change. Play now starts only the selected video and stops the one before.
- Fixed: videos that showed "Can't be opened" after opening a backup. Versions up to 7.10 stored videos over 150 MB damaged when a backup was opened, and a new backup of such a project was broken too. The original video is still inside: projects and backup files are repaired automatically.
- Every backup is checked before it is called ready, and every file is compared after a backup is opened.
- Videos load one after the other, a failed one is tried again, and only a few stay loaded at once. A video that still can't be opened is tried again with a tap.
- Look has a strip to go through the video, to check light and color at any moment. In Trim, dragging along the pictures now does the same; Start moves the whole part.

## 7.11.1
- Fixed: after a few swaps a photo could no longer be swapped, and a photo of the layout moved to where the finger let go. A hold now always takes the photo you see under the finger; on a slide with a layout it swaps with whichever photo it is dropped on, framed or loose.
- A layout photo that is held and let go over its own frame, or in the gap beside it, keeps its place. To move it freely, tap it, then drag.
- After a swap nothing stays selected.

## 7.11.0
- Fixed: videos over 150 MB from an opened backup became unreadable on iPhone and iPad. Safari stores the whole backup file when a part of it is saved. Everything from a backup is now rewritten as its own file. Backups made before are fine; projects opened from them need to be opened from the backup again.
- Fixed: when a project fails to open, the project that was open stays as it was, and the message says why.
- Opening the wrong file (an exported picture, an unpacked backup, an unfinished download) is explained. Back up this project is also under Export, and a backup can be dropped onto the app.
- Hold a photo or video, tapped before or not, and drop it on a photo of the layout: they change places, also when a loose photo lies over the layout. Tap and drag still moves freely.
- Margin and gap start at 0. Save as default for margin and gap, and for the style of photos.
- Fixed: Export did not mark which settings were chosen.
- Grid: hold a slide and drag it to another place, tap to select, delete the selected slide.

## 7.10.0
- Contrast, Highlights, Shadows, Whites and Blacks reach much further towards the ends of their sliders; small changes stay as gentle as before.
- Speed per video, 0.25 to 4 times, also in exports and backups. Voices keep their pitch.

## 7.9.0
- Exposure, Contrast, Highlights, Shadows, Whites and Blacks reworked: each acts on its own part of the light and adapts to the picture. Darkening no longer turns whites grey so quickly, less contrast keeps black and white, Whites and Blacks also work on dull pictures. Temperature and Tint reach further.
- New sliders: they never jump to the finger, move finer near zero, and get finer still the further the finger is from the slider. Double-tap resets, a tap beside the knob is one small step. Exposure moves in steps of 0.01.
- Sound level per video, 0 to 200%, also in exports and backups.
- Trim: drag the ends of the film to cut. Steady: choose the largest zoom.
- Fixed: Play did nothing on the first tap when a video had not loaded its picture yet, for example after opening a backup.

## 7.8.0
- Looks rebuilt, now with Lightroom's set of tools in tabs: Auto, Light, tone Curve (all, red, green, blue), Color, Mix (hue, saturation and luminance of eight colors), Grade (color wheels for shadows, midtones and highlights), Effects (Texture, Clarity, Dehaze, Vignette, Grain) and Detail (Sharpening, Noise reduction, Color noise). Tone changes keep hues the way Adobe's DNG software does. More ready-made looks.
- All looks also work on videos, while playing and in exports.
- Steady a shaky video (Trim button): slider for how steady, for the whole picture or one spot chosen by tapping it.
- Backups: save one project or all of them as one file and open it again later, on any device. Opening a backup never replaces what is there.

## 7.7.0
- Photo looks (Look button): Exposure, Contrast, Highlights, Shadows, Whites, Blacks, Temperature, Tint, Vibrance, Saturation, transparency and shadow. Histogram, ready-made looks shown on the photo itself, own presets, hold to see the original, works on several selected photos.
- Video trimming (Trim button): start bar with small pictures, length bar, length presets, own presets, one length for all videos. On a slide with several videos, shorter ones repeat.
- Video sound: plays from the video itself and has a Sound button. Exports take the sound from the file.
- Snapping also works when resizing with two fingers; small twists no longer tilt a straight photo. The middle between two slides catches too, also for photos picked up by holding.
- Templates can be made from any chosen slides.

## 7.6.0
- Snapping while resizing: the edge catches on other photos' edges, and the size catches on the same width or height as another photo (that photo gets a dashed outline). Moving also lines up with other photos.
- Select: pick several photos and texts, then move them together (also to another slide), resize from a corner, copy, delete, give them the same size or even gaps.
- My templates (Layout panel): save one slide or all slides as a picture-only template with frames, text, borders and background. Using one adds new slides after the current one and never changes existing slides.

## 7.5.0
- Resizing goes in the direction you drag: the opposite side or corner stays where it is. Every corner and every side has a handle.
- In crop mode the frame stops at the edge of the photo.
- The arrows and zoom buttons step aside while a photo or text is selected, so they no longer cover the handles.

## 7.4.0
- Sliding is one continuous strip: it glides with momentum and stops anywhere. Only up and down is locked. Arrows and thumbnails still centre a slide.
- Added photos always form one diagonal stack, however many there are.
- Drops from other apps are received by a real file field, because iPadOS can hand a page an empty list for items from Photos. If nothing arrives, the app says so.

## 7.3.0
- Drag photos and videos in from another app (iPad: Photos next to Frameroll). One lands where it is dropped, several are stacked on that slide, and one dropped on an empty frame fills it.

## 7.2.0
- Arrange my photos button in the Layout panel: puts the loose photos of the slide into its empty frames. Photos that don't fit stay on the slide.

## 7.1.0
- Videos show their picture instead of a blank box: each one is played silently for a moment and its first frame is kept. If iOS holds a video back it says "Tap to load"; a file that can't be opened says so.
- Changing the layout never moves or removes photos. It only lays empty frames under them, and replaces the previous empty frames.
- Added photos are never placed into layout frames automatically. To fill a frame, tap it first and add, or hold a photo and drop it on the frame.
- Bigger photo picker: three large tiles per row, and on phones the Add panel takes most of the screen.
- Empty frames are no longer exported when a border is set.

## 7.0.0
- Swiping changes slides, even when the finger starts on a photo. A photo moves only after it is tapped (selected), or when it is held and picked up. Tapping a selected photo again deselects it.
- SCRL-like sliding: locked to left and right, follows the finger, a short flick is enough, a hard flick passes several slides, and it always lands centred on a slide.
- Carrying a photo to the screen edge scrolls to the neighbouring slides.
- Imported photos are piled on the current slide, with every photo's top-left corner free, instead of each making a new slide. Photos the user has already placed are not moved.
- Tapping a photo in the Add tray replaces the selected photo only after Replace was tapped; otherwise it is added.
- Projects: picture-only list (first slide as cover), new project, delete (two taps). The version 6 project is carried over.
- A message appears when the device is out of storage.

## 6.0.0
- Free zoom and pan of the whole canvas: pinch, two-finger drag, wheel, and − / + / fit buttons.
- Double-tapping a photo no longer starts crop. Crop is only started with the Crop button.
- Crop mode: whole photo shown faded outside the frame, full strength inside, third-lines grid, ratio bar (Free, Original, 1:1, 4:5, 3:4, 2:3, 9:16, 16:9, 4:3, 3:2, 5:7, 1.91:1) and a custom W : H ratio at the end. Resizing the frame or changing the ratio keeps the photo where it is.
- Style sheet works before anything is selected (sets the style for new photos); selecting a photo edits only that photo. "Use for new photos" and "Apply to all photos" buttons.
- New Position panel: arrange (forward, backward, front, back), align to slide, fill (slide, fit, width, height) and flip.
- Project split into index.html, style.css, app.js. Network-first service worker. Version shown under Canvas.

## 5.x
- Home Screen app (PWA), automatic project saving, iPad side panel, Save to Photos through the share sheet.
- Export as separate carousel images, one long image, or a scrolling panorama video.
- Ratio presets and a custom ratio, weaker snapping, bottom toolbar and sheets, layouts, text, panorama, undo and redo.
