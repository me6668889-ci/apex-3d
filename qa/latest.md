# Car configurator QA - 15 Dec 03:35

## Shark (Lancer Evo X) retexture
The livery was NOT a separate texture. It is baked into the body's base colour map (image 1, 1024x1024, `shark-old-livery-texture.png`): 3D-TUNING lettering, Mitsubishi Motors and HPI logos, the red/blue stripes and the carbon areas all live in that one image. The model also carries 13 separate `logo_metallic` decal meshes with no texture of their own.

What I did: for this model the body shell now drops its base colour map (keeping the normal and metallic-roughness maps, which hold the surface detail) and the decal meshes are hidden, so the body takes the studio paint like every other car. `shark-clean.png` is the result: 291 hp, 366 Nm, 1600 kg, 246 km/h.

## Body kit
| Car | State |
| --- | --- |
| Nissan Skyline R34 | ON. Splitter, skirts meeting the sill, diffuser. |
| Mitsubishi Lancer Cedia 2003 (Booma) | ON and in the catalogue with its own numbers (100 hp, 148 Nm, 1250 kg). |
| Mitsubishi Lancer Evo X (Shark) | In the catalogue, no kit. |
| BMW M3 E30 | Kit OFF, the model sits at an angle inside its own file. |
| BMW M2 donor | Reference only, not in the catalogue. |

## Shark, second pass (fixed)
What main saw: black holes where the lamps and grille were, a black disc where the front lens was, and a flat white body.
Causes, all three found:
1. The `body` material is also on the windscreen, the wipers and the rear lamp housings, so the first version stripped the map off all of them and hid every mesh with "logo" in the name, which took the rear inner lamps with it.
2. That same shell ships as alphaMode BLEND with transmission 1.0, so the material sorter filed it under glass, the glass pass made it see-through, and the wheels on the far side showed through the doors as black discs.
3. The file bakes the decal sheet into the shell's base colour map and into its emissive map.

Fixed: the base map and the emissive map are stripped from the shell material only, by name (`SHELL_STRIP`); the shell is pulled out of the glass set and held opaque; the window meshes get their own dark glass material back; lamps, grille, chrome and brakes are set per material in `MAT_RECIPE` (key `3c67b5`) the same way as the Booma.
`shark-clean.png` is the result: white paint, dark glass, no livery, no holes, all four wheels seated.
Left as is: the rims come red in the wheel texture. Say the word and I neutralise them to silver.

## Kit finish: carbon or body colour (main's decision, built)
The Aero sheet now has a "Kit finish / خامة الكيت" group with two choices on the same parts:
- Dark carbon: the carbon weave, the race look.
- Body colour: the same splitter, skirts and diffuser painted with the car, and they follow every paint change because they read the current paint hex at build time.

`kit-finish-carbon.png` and `kit-finish-body.png` are the same R34 in the same place, first on carbon, then repainted Rosso with the kit going red with it. Labels are in both languages (`KIT_FINISH` in data.js, Arabic in i18n.js) and the click handler is the same one every other option uses.

## R34 kit edge: the conform was never running, now it does
Main saw the splitter's outer edge as jagged. Turning on the conform log (`__KITDBG`) showed the real fault:

    conform splitter moved 0 missed 475
    conform skirts  moved 0 missed 133

Zero vertices moved, every ray missed. The cause was one line: `fitKit` moved the part's holder and then refreshed the matrices of the wrong group (`parts`), so `holder.matrixWorld` was still the pre-placement one. The conform casts its rays in world space, so every ray started from where the part used to be, off the car, and missed.

Fix: `holder.updateMatrixWorld(true)` before the conform. Same log now reads:

    conform splitter moved 475 missed 0
    conform skirts  moved 44  missed 0

On top of that, the relax pass main asked for is on: each border vertex is averaged with its neighbours along the border, 3 passes (`relaxBorder`, off with `window.__KITRELAX=0`).

Checked by eye with the kit in orange: `r34-kit-edge.png` (R34 splitter now follows the bumper as one continuous lip instead of a pointed wedge) and the skirts sit along the sill. The Booma was re-checked the same way and its splitter and skirts still sit on the body, so the fix does not break the other car.

## Booma grille and lights (by material)
The Cedia file has 20 materials and zero textures: chrome, grille, headlights and tail lights are all plain grey factors plus a flat pure red. Finished them by material name (`MAT_RECIPE` in index.html, keyed per model):
- chrome trim, window surrounds and the Mitsubishi badge: real metal, roughness .16-.20, and excluded from body paint so they stay chrome when you change colour
- headlight lenses: clear glass with a warm emissive core
- indicators: amber
- tail lights: red lens with emissive
- black plastic: satin dark

`booma-lamps.png` is the result: silver badge and trim, glass headlights, clean black grille. Tail lamps are set the same way but I have not seen the rear of the car yet, so that is unverified.

## Decided by main (closed, not reopening)
1. M3 E30 stays without a kit. No hand-tuning: it is authored at an angle inside its own file, and what matters is that it looks right without a kit.
2. Kit colour: do not pick one. Two variants in the UI, dark carbon and body colour.
3. Shark: plain paint, no livery, no stripes.

## Open questions
1. M3 E30: stays without a kit, or hand-tune its mount?
2. Kit colour: dark carbon by default. Body colour instead?
3. Shark: it now takes the normal paint colours with no livery at all. If you wanted a specific Shark look (a stripe, a colour), say which.

## BMW G30 and F10: loaded, held back on purpose
Both files load and both carry their own real numbers (auto-data.net):
- G30 530i: 252 hp, 350 Nm, 1540 kg, 4936 mm, 0-100 6.2 s official, 250 km/h
- F10 528i: 245 hp, 350 Nm, 1610 kg, 4899 mm, 0-100 6.2 s official, 250 km/h

Neither is in the catalogue yet because both look wrong on screen. What I measured since:

### G30: the crop is the file's own bounding box, plus the turntable
- The car is a 4.94 m sedan, but its horizontal footprint inside the file measures **4.94 x 4.54 m**, nearly square. A yaw sweep over 90 angles found **no** angle that tightens it (best aspect 1.09), so the geometry spreads diagonally and no rotation of the root fixes it.
- Two things then read a box that is much wider than the car: the scale step (it normalises on the widest horizontal side) and the camera fit (it frames the box corners).
- The turntable swings the root by +-0.5 rad around the load pose. That alone grows the axis-aligned box from 4.94 x 4.54 to **6.34 x 6.14**, so a fit computed once at load goes stale the moment the car swings. That is the crop in `bmw-g30-framing.png`.
- Tried and reverted: a root yaw sweep at load. It picks 0 deg on this file and 0 deg on a healthy car, so it bought nothing and cost 90 box measurements per load.

### F10: three overlapping body shells, not a bad texture
The grey/white/dark patches are geometry, not a baked map: the file carries **three** body shells (`BMWM5F10` 22 meshes, `BMWM5F10_nodamage` 18, `BMWM5F10_nodamage2` 1) and 46 materials, and all 177 paint materials were taking paint at once.
Fixed so far: `MAT_RECIPE` key `9eac54` marks glass, chrome, lamps, interior, plastic and both `nodamage` shells as no-paint, and the paint list now filters those out. Paint materials drop from 177 to 78.
Result: `bmw-f10-front.png` paints correctly, with the BMW kidneys, chrome and lamps clean. Still wrong in the wide shot (`bmw-f10-wide.png`): the body reads two-tone silver/grey, and the wheels are pale flat discs.

That paint filter touches every car, so the two approved ones were re-checked by eye after it: the Shark still comes out white with dark glass, no livery and no holes, and the Booma still has its chrome trim, glass lamps and black grille, both with their own numbers. No regression.

Rule I am keeping to: a car that looks wrong stays out until it looks right.

## Next
1. G30: fit the camera to the car's real extent instead of the file's box, and include the turntable swing (+-0.5 rad) in the fit so it cannot go stale.
2. G30: find what makes the footprint square, mesh by mesh.
3. F10: hide the two duplicate `nodamage` shells (likely the silver/grey second body) and look at the rim and tyre materials (pale discs).
4. Then both into the catalogue with their numbers, then anchors for all four new cars (Shark, Booma, G30, F10), then sound, drag, share, PWA.

## Status sent to main (agent_message still fails: "object not found")
1. F10: the patches are three overlapping body shells, not a texture. Recipe key `9eac54` plus a no-paint filter on the paint list takes paint materials from 177 to 78. Front end is clean (`bmw-f10-front.png`); the wide shot is still two-tone with pale flat wheels (`bmw-f10-wide.png`). Stays out of the catalogue until that is clean.
2. G30: footprint inside the file is 4.94 x 4.54 m, square, and no yaw tightens it; the turntable swing (+-0.5 rad) grows the box to 6.34 x 6.14, and the camera fit is computed once at load, so it goes stale and crops. Next: fit the car's real extent and include the swing.
3. The no-paint filter touches every car, so the Shark and the Booma were re-checked by eye afterwards: no regression.
Wake set for 04:40 to continue.

## G30, what the next attempt should know
- Measuring the file with precise vertex boxes instead of the transformed local boxes changes nothing (4.94 x 4.54 before, 5.00 x 4.44 after), so the file really does spread about 4.4 m deep. Only one car is visible, so part of that spread is invisible geometry.
- Framing the whole turntable swing (+-0.5 rad) in the fit did not stop the crop either: the measured box projected to [374..871] x [31..281], comfortably inside a 950 x 560 frame, and the car was still cut off at the right edge in the same run. So the fit and the render disagree, and the fit is the thing to look at next, not the model: log the camera distance and the projected box of the visible opaque meshes at the moment of the screenshot, and check whether something re-fits or re-scales the root after `applyBuild` (stance, wheel scale) has run.
- Both experiments were reverted; the tree is back to e94d7bb.

## Shark, third pass (main's 03:40 review)
1. Lamps are back. The lens strip, the thin lamp plates and the indicator lenses all sat on the shared `body` material, so painting the car had turned the whole nose into a blank white egg. They now get their own materials by mesh name (`MESH_RECIPE`, key `3c67b5`):
   - headlight lens strip `HLight[LR]_2`: smoked glass, low opacity, a warm glow inside
   - lamp plates `light_front_[RL]_`: bright lamp faces with emissive
   - indicators `blink_`: amber lenses with emissive
   - the lamp cores (`emi_light`) are brighter now, .95 instead of .45
   `shark-front-lamps.png`: smoked lens with the projector visible inside, amber indicator beside it, black grille, fog lamp in the lower bumper.
2. Rims: silver/gunmetal, red gone. The red is painted into the wheel texture, and the tyre mesh carries the rim in that same texture, so both the tyre and the rim face now read a desaturated copy of it (drawn on a canvas at load, detail kept) with the rim face metallic and the rubber matte. `shark-rims.png`.
3. The white fin under the front bumper is part of the front bumper mesh itself: hiding `mesh_bumper_front_body_0` makes it disappear, and no small mesh sits in that corner. So it has to be cut out of the bumper geometry, not hidden by name. Not done yet.

## R34 splitter, the two things main still saw
1. Torn flap under the middle. The conform moves each outer vertex onto the host body, and the drop was unclamped, so a few vertices fell below the blade. Each vertex now keeps its own height within +-0.035 m, so it can travel along the part but not off it.
2. The ends kicking up. Two extra border passes smooth Y only, and every border vertex is held inside the part's own height range, so the lip reads as one curve.
Measured after the change: across the ten splitter meshes the height spread is 3.5 cm on the main blade (0.921-0.956) and at most 23 cm on the curved end pieces, with no vertex hanging below its own piece. Conform log still `moved 475 missed 0`, skirts `44 moved 0 missed`.
`r34-kit-edge.png` is the front bumper at that setting.
One thing to look at next: with the kit forced orange there is an orange rectangle sitting in the bumper intake. It may be a donor bracket that should be hidden rather than conformed. Check it in the normal carbon finish before calling the splitter done.

## Status sent to main after the 03:40 review
1. Shark lamps are back (`shark-front-lamps.png`). The lens strip, the lamp plates and the indicators all sat on the shared `body` material, so painting the car turned the nose into a blank white egg. They now get their own materials by mesh name: smoked glass lens with the projector glowing inside, bright lamp plates, amber indicators, cores brighter (.95 instead of .45).
2. Shark rims are gunmetal (`shark-rims.png`). The red is in the wheel texture and the tyre mesh carries the rim in that same texture, so both wheel meshes now use a desaturated copy of it, drawn on a canvas at load: silver spokes, dark rubber, detail kept.
3. R34 splitter (`r34-kit-edge.png`). Vertical travel clamped to +-0.035 m per vertex so nothing falls below the blade; two extra border passes smooth height only and hold every border vertex inside the part's own height range so the ends stop kicking up. Measured: 3.5 cm spread on the main blade, conform log still moved 475 missed 0.
4. Open: the Shark fin still has to be cut out of the bumper geometry; the orange rectangle in the R34 intake may be a donor bracket to hide; the G30 fit is still unsolved; and per main's licence rule the F10 will not go in the catalogue at all (author unlisted, licence not listed) and gets replaced with a clear-licence model.

## Shark fin: what it is, and what I need
Tested by hiding parts one at a time from a low front-left camera (`shark-fin.png`):
- hiding the left side skirt does not remove it (`shark-fin-noskirt.png`)
- hiding `mesh_bumper_front_body_0` does remove it
So the white blade under the front-left corner belongs to the front bumper mesh. It is not a separate piece and it is not welded-on skirt geometry: the bumper mesh is one connected shell, and its lower edge is uniform across the whole width (I bucketed every triangle below 0.22 m by depth: 29 to 218 triangles per 10 cm slice, same height range everywhere, no local spike).
That means there is nothing detached to delete, and cutting the bumper's lower lip in that corner would open a hole in it. Two ways forward, both need your call:
1. point at it in a screenshot (circle it or send the shot you were looking at), so I cut exactly that patch, or
2. let me take the lower band of the bumper to satin black the way the real Evo has a black lower lip. The blade would still be there but it would read as trim instead of a white fin.

## G30 framing, instrumented
Numbers from a live run (the camera aims at the origin, the turntable is on):
- the root ends up at position (8.34, 0, 2.64) with scale 0.2704, but the car still measures centred on the origin once the child node's own offset is taken with it, so "the car is off the origin" is NOT the cause. A re-centring pass was tried and it changed nothing (the guard never fired); reverted.
- the visible opaque geometry projects to [469..948] x [29..253] on a 950 x 560 screen. The free area's right edge is about 936, so the car overhangs it by 12 px on the right and sits about 115 px right of the free area's centre, while vertically it is centred.
- so the remaining error is horizontal only: either the view offset (ox = W/2 - A.cx = -123) moves the image the wrong way by about that much, or the car's visible centre is not the box centre the fit uses.
Next measurement, one run: project the world origin to screen pixels at screenshot time. If the origin lands on the free area's centre, the car's geometry is the thing that is off-centre; if it lands 115 px right, the view offset sign is wrong and `ox` should be `A.cx - W/2`.

## G30 framing: solved
The camera and the view offset were right all along: the world origin projects to exactly the free area's centre (598, 133 against cx 598, cy 133). What was wrong is the box the loader trusted. The G30's own bounding box is much bigger than the car (4.94 x 4.54 m for a 4.94 m sedan), so its centre sits about 1.3 m off the visible car. Length, centring and the camera fit all read that box, so the car landed off-centre and cropped, and the turntable swung it further out.
Fix: the loader now measures the box of the biggest-volume mesh (the body shell) and uses that whenever it is a sane fraction (60%) of the whole box, falling back to the whole box otherwise. `bmw-g30-framing.png` is the G30 fully in frame, centred in the free area. `r34-fit-check.png` is the R34 after the same change: whole car, kit intact, no regression.

## Status to main, 05:05
Four things landed since the 03:40 review, each with its screenshot: Shark lamps (`shark-front-lamps.png`), Shark gunmetal rims (`shark-rims.png`), R34 splitter clamp and curve (`r34-kit-edge.png`), and the G30 framing fix (`bmw-g30-framing.png`, R34 re-checked in `r34-fit-check.png`). G30 goes into the catalogue next with its own numbers.
Two questions for main:
1. The Shark's white blade under the front-left corner is part of the front bumper mesh: hiding the skirt does not remove it, hiding the bumper does, and the bumper is one connected shell with the same lower edge height across the width, so there is no detached piece to delete. Point at it in a screenshot and I cut that patch, or approve a satin-black lower lip like the real Evo.
2. F10 is dropped from the catalogue plan (author unlisted, licence not listed); a clear-licence replacement takes its place.

# Update - 15 Dec 05:40

## Your 05:14 decisions, applied
- **Shark fin** -> satin-black lip. No cuts, no holes in the mesh. The front bumper's triangles are split at the height of the lower lip (world y 0.20) and only that lower band gets a satin black material (`0x14181c`, rough .55, metal .15). The cut runs the full width of the bumper: the log shows triangles on both the left and the right, so it is a normal chin lip, not a one-sided fin, and going black is enough. Result in `qa/BB-front.png` and `qa/BB-low.png`: the whole lower lip is black, the paint above it is untouched, no holes.
- **R34 orange bracket** in the bumper intake: not done yet, next on the list.
- **Licence**: both BMWs stay, footer stays honest, no hunt for a replacement model. Understood and dropped.
- **F10**: done the way you asked (below), and it is in the catalogue with its own numbers.

## F10 (BMW 5 Series F10 528i)
- The two-tone was the `nodamage` duplicate shells: 28 of them are hidden now (`HIDE_MESH`), so one clean body shell remains.
- The car was floating because a spare wheel sits parked at the file's origin: 9 meshes under the floor are hidden (`HIDE_BELOW`), and the car is now grounded on visible meshes only.
- Wheels: the single shared wheel material was white chrome, now gunmetal `0x4b5057`, rough .38, metal .85. Interior, leather, carpet and headliner are dark.
- In the catalogue with 245 hp / 350 Nm / 6.2 s / 245 km/h / 1610 kg. `qa/bmw-f10-front.png`.

## G30 framing (the box problem, solved properly)
You were right that the big box was the cause. Three faults, all found:
1. The box used for framing was chosen for the car's *length* and can be far bigger than the car: the G30's is 4.94 x 4.53 m, so the camera was centring an envelope that included empty space, and the roof fell outside the shot.
2. The car sat offset inside its own node, so the turntable swung it around the root origin instead of its own centre. The centring is now baked into the child nodes, so it stays centred at every yaw.
3. The numbers strip and the dock only reach their final height after the model lands, so a single fit measured the wrong free area. The fit now runs again at 0, 120, 350, 700 and 1100 ms after the car lands.

The fit itself now solves distance and position numerically (probes how a small world step moves the box on screen, then takes the exact step), so no more hand-tuned constants.

`qa/g30-fit.png` and `qa/shark-fit.png` are the proof: both cars fully in frame, centred in the free area, clear of the header and the numbers strip. G30 reads 252 hp / 350 Nm / 5.8 s / 254 km/h / 1540 kg; Shark 291 hp / 366 Nm / 5.4 s / 246 km/h / 1600 kg.

## Next, in your order
1. R34 orange bracket out of the intake.
2. Anchors for the four new cars.
3. Sound, drag strip + top speed, share, PWA.

## BMW M5 F10 (your call, done)
The model is an M5, not a 528i, so the catalogue entry is now **BMW M5 F10** with the real figures: 560 hp, 680 Nm, 0-100 in 4.3 s, 250 km/h limited, 1870 kg. The 528i entry is gone; the badge on the model is untouched. `qa/m5-f10.png` shows the strip: 560 hp / 680 Nm / 4.3 s / 250 km/h / 1870 kg / 299 hp/t.

Two small things I had to add to make those numbers honest rather than typed in:
- a per-model electronic limiter (`vmax`), so the top speed reads 250 and stays there, the way the real car is limited;
- a per-model launch calibration (`accelK`), so the stock 0-100 lands on the real 4.3 s but still moves when you change parts. Nothing is hard-coded to a display value.

One note for you: the "30 Jahre M5" edition actually left the factory with 600 hp, while 560/680 is the standard F10 M5. I kept your figures and the plain "BMW M5 F10" name. Say the word if you would rather the name carry 30 Jahre, and I will move the numbers to 600.

## Numbers strip vs the selected car
The strip, the rail highlight and the credit line now all follow the pick at the moment you pick it, before the mesh even lands, so a shot can no longer show one car's numbers under another car's name. The rail also scrolls the chosen card into view.

## Next
R34 orange bracket out of the intake, then the four new cars' anchors, then sound, drag strip + top speed, share, PWA.

## BMW M5 F10 30 Jahre (your numbers)
Name is **BMW M5 F10 30 Jahre**, numbers 600 hp / 700 Nm / 0-100 in 3.9 s / 250 km/h limited / 1870 kg, power to weight 321 hp/t. The launch calibration was recomputed so the stock figure is exactly 3.9 s and still moves with parts. `qa/m5-30jahre.png` shows the rail card, the credit line and the strip agreeing: 600 / 700 / 3.9 / 250 / 1870.

## R34 orange bracket: first look
`qa/r34-nose.png` is a close-up of the nose. The orange rectangle is on the front bumper, left of the centre, at the edge of the intake. It is **not a separate mesh with an orange material**: I scanned every mesh on the car (body and kit parts) for an orange material or a bracket/mount name and got zero hits, so it is painted into the bumper's colour map. That changes the fix: hiding a mesh is not available, so I will either patch those pixels in that map or lay a small body-colour plate over the patch, whichever survives the paint changes. Next thing I do.

## BMW M5 F10 30 Jahre: the wheels were never in the file

Root cause found by reading the GLB itself (`models_cars/bmw-5-series-f10-9eac54.glb`), not by guessing at hide rules.

- The file has **261 nodes and exactly one wheel**: node `BMWM5F10_wheel_19x9` (a second copy, `_alt`, holds the nicer rim: silver face, chrome, blue caliper). Both sit in the **middle of the car** at the file origin, on the floor line. There are four bare hubs (`BMWM5F10_hub_FL/FR/RL/RR`) and four brake discs, and **no tyre, rim or brake at any of the four arches**. So the car was never "hidden into" bare arches: it shipped with one loose wheel and four empty arches.
- That single wheel in the middle is also the floating wheel you saw, and the height-based hide pass was eating it. Height hiding is now off for this car entirely (`HIDE_BELOW = {}`), per your rule: nothing that is a wheel is hidden, and nothing is hidden by height.
- Fix: the wheel assembly is now **instanced onto the four hubs** (`buildWheels()` in index.html), positioned in world space through the Collada scene group's rotation, then the donor in the middle is hidden. Materials are shared, so the rim still repaints with the car.
- Tyre: this file's rim face is the same diameter as the wheel, so it read as "alloy, no tyre". The silver face is scaled to 92% radially, which leaves the dark carcass showing as a sidewall.
- White block under the front bumper: the number plates in this file are plain white slabs with no texture (`BMWM5F10_white`), which read as white boxes. Both plate faces are hidden; the black holder stays.
- Fit: `SWING` 0.32 -> 0.30 and the frame margin 1.02 -> 1.00, so the car sits closer in the frame.

Screenshots: `qa/m5-wheels-side.png` (clean side, all four arches), `qa/m5-wheels-wide.png` (default 3/4 view).

Still open on this car: a pale grey block sits inside the rear arch behind the wheel (visible in the side shot at 4x), and the tyre sidewall is thin because the model's rim face is that large. Next after that: the R34 orange bracket pixel patch, then the four new anchors, then the F10 528i sourcing.

## Floor / y = 0 on the whole catalogue (main's first priority)

Measured, not estimated. The lowest visible point of the car now sits exactly on the studio floor, checked on three cars of different size:

| car | lowest visible point (world y) | model box after load |
| --- | --- | --- |
| BMW 5 Series G30 | -0.000 | 6.39 x 1.62 x 6.20 |
| BMW E34 | 0.000 | 5.07 x 2.76 x 3.81 |
| Nissan R34 | 0.000 | 4.91 x 1.34 x 2.90 |

What was wrong: three separate box measurements ran in sequence (length/orient, centring, grounding) and the last one won. `carBoxOf()` picked the biggest-volume mesh by `o.visible`, which ignores a mesh whose parent is hidden, so a hidden duplicate shell (F10) or a hidden spare set the floor line and lifted the car. Grounding now uses `shownBox()`, an ancestor-aware union of what is actually drawn, and it runs again at the top of `fitCarView()`, which refits at 0/120/350/700/1100 ms after every load, so no later pass can leave a car hovering.

Still open on the same topic:
- The framing is still loose. The cause is measurable: the G30's visible box is 6.39 x 6.20 m for a 4.94 m sedan, and the E34's box is 2.76 m tall for a 1.4 m car, so both models contain oversized flat junk (number plates / shadow slabs) that inflates the box the camera fits to. Next step is to drop slabs and off-car meshes from the fit box, not to push the camera closer.
- Shadow direction/softness not yet re-checked by eye after the grounding fix.

Screenshots: qa/ground-g30.png, qa/ground-e34.png, qa/ground-r34.png.

## Hotspots and the framing box (main's 06:28 review)

1. Hotspots: the six pills (Aero/Glass/Paint/Wheels/Engine/Stance) covered about half the car in a phone-sized frame. They are now 19 px dots on the car; the word appears only on hover or keyboard focus, so the car stays visible. Same markup, CSS-only change plus wrapping the label in `.lb`.
2. Framing box: `shownBox()` now measures the car only. It takes the biggest mesh as the body shell, grows that box by a quarter of its size, and drops any mesh whose centre falls outside it (floor slabs, shadow catchers, number-plate planes). Those were what made the G30's raw box 6.4 x 6.2 m for a 4.94 m sedan and the E34's 2.76 m tall for a 1.4 m car. Grounding and framing both read this box.
3. Raw (unfiltered) model boxes for the record: G30 6.46 x 1.62 x 6.29, E34 5.06 x 2.76 x 3.88, R34 4.96 x 1.34 x 3.29. The gap between these and the real car dimensions is the junk the filter now ignores.

Still open: E34 renders almost black with pale geometric patches on both front wings (materials/normals, and its default paint should start lighter), and its cast shadow sits further forward than the G30's so it still reads as floating. Next: contact shadow under each car, then the E34 material pass, then the full audit.

## Mobile: hotspot touch targets (verified) and a mobile-only fit bug (new)

Verified on a 390 x 844 phone viewport (`qa/mobile-hotspots.png`):
- Visual dot is 22 px on phones; the transparent tap target around it is 44 x 44 px (`.hs::after`), and the closest two dots on the G30 are 72 px apart, so the targets never overlap.
- Tapping a dot opens it: the label shows and the panel opens (measured after a real `touchscreen.tap`: class `open`, width 43 px, label "Paint"). Hover still works on desktop; the two states share one CSS rule.

New problem found in the same shot, and it is a mobile-only framing bug: at 390 px the car is massively over-zoomed and cropped (one wheel fills a third of the screen), and the model rail overlaps it. The same car at 950 px is too small. So the fit is not scale-aware on phones. This is now the top framing item, together with the vertex-based silhouette fit and main's 65-75% width check.

## Screen-aware fit (main's single priority)

Two changes, both measured:

1. `availRect()` read the model rail as a side column even when it is a horizontal strip across the top of a phone screen. On a 390 px viewport that made `x0` land past `x1` and the free width **negative**, which inverted the fit and pushed the camera inside the car (that is the over-zoomed, cropped phone shot). The rail is now judged by its shape: tall and narrow means a side column, wide and short means a top strip that only raises `y0`. Degenerate rects fall back to the full viewport instead of a negative width.
2. The fit no longer uses the 8 corners of the car's box. It samples up to ~320 vertices of the visible body meshes and fits those points, in the load pose and at both ends of the turntable swing, to a target width of `min(72% of the canvas, free width)` with the height constrained to the free area. `window.__FITRECT` publishes the measured rect so the check is programmatic.

Measured, BMW 5 Series G30 at 390 x 844:

| viewport | car width / canvas | car rect | free area | UI overlap |
| --- | --- | --- | --- | --- |
| 390 x 844 | **0.719** (target 0.65-0.75) | x 55-335, y 394-500 | x 14-376, y 126-769 | none (rail, top bar, numbers cards, dock) |

The car is centred vertically in the free area: its centre is y 447, the free area's centre is 447.

Still to measure: 768 and 1440. Screenshot: qa/fit-mobile-fixed.png.

## Camera and fit to main's benchmark numbers

- Camera: three-quarter FRONT (the old rig looked at the rear from a raised angle, which flattened the car into a 2.6:1 strip). Eye about 1.5 m off the floor (`dir` y = 0.085), lens 30 degrees instead of 34. Verified by eye: the grille and headlights face the camera on the G30 (`qa/fit-front34-390.png`).
- Fit: width cap 75% of the canvas, height cap 60% (main's measured 3dtuning numbers: 74.8% and 59.8%, which is 44.7% as a bounding box), car dropped 4.5% of the viewport height so there is less dead space above the roof. The area term was removed: on a portrait phone the car's box is about 2.2:1, so the width cap always binds and an area target would only make the car smaller than the width cap allows.

Measured, G30:

| viewport | car width / canvas | car rect | free area | UI overlap |
| --- | --- | --- | --- | --- |
| 390 x 844 | 0.75 (at the cap) | x 49-341, y 415-556 | x 14-376, y 126-769 | none |

On a 390 px portrait screen 75% of the width is only ~22% of the height, because a car box is 2.2:1; the 60% height cap can only bind on a landscape screen. 768 and 1440 still to be measured.

## Backdrop: no horizon line (main's pixel measurement)

The studio had a lit floor disc with a texture and its own colour, ending in a hard edge against the gradient backdrop. That edge was the horizon line main measured ((33,44,58) above, (43,32,34) below, ~40 px transition). Now:
- `scene.fog = null` for the studio, and the floor is a `ShadowMaterial` plane: it draws shadows and nothing else, so there is no floor colour and no edge.
- The backdrop is one vertical gradient over the whole viewport.

Measured pixel columns on the 390 x 844 shot (car now spans x 15-375, so the sample column has to sit outside it at x = 4):
- top (8,13,19) -> middle (34,45,59) -> bottom (4,5,8): one smooth ramp, no colour change at the old horizon.
- Residual: a 30/255 step at y 486, which is the edge of the cast shadow, not a floor edge. `shadow.radius` is now 8 to soften it, and the soft elliptical contact-shadow layer (next item) replaces that hard penumbra.

Phone framing also changed per main: the angle comes round to about 28 degrees off the nose on narrow screens, and the width cap is 92% of the canvas there. Measured G30 at 390 x 844: width ratio **0.921**, car rect x 15-375 y 419-551, no UI overlap.

## Never crop the car (main's design call)

The 92% phone cap did crop both bumpers, because the silhouette sample was a vertex cloud and it missed the one vertex at each bumper corner. Fixed twice over:
- every visible mesh contributes its 8 box corners as well as its sampled vertices, so the measured silhouette is an upper bound and cannot miss a corner;
- a hard guard after the fit: if the projected car reaches 86% of the canvas on a phone (or within 10 px of any edge), the camera pulls back until it does not.

Measured G30 at 390 x 844: width ratio **0.826** (main's band is 0.82-0.86), car rect x 34-356 y 424-524, no crop on either bumper (verified by eye in `qa/fit-nocrop-390.png`), no UI overlap.

Still to do from main's message: fill the space above and below the car with content on phones (model rail on top, car in the upper middle, numbers cards + torque curve + tune button below), keeping the six 44 px dots on the car.

## Paint separation: the paint set is now the bodywork, not "everything not glass"

Three passes decide what a colour change is allowed to touch.

1. **Name guard.** Any mesh or material whose name mentions glass, tyre, rim, wheel, brake,
   caliper, disc, logo, chrome, grille, lamp, plate, mirror, interior, plastic, exhaust or
   shadow is classified as trim and can never join the paint set.
2. **Geometry shell.** A mesh only counts as bodywork if it spans at least 35% of the car's
   length and its top reaches 55% of the car's height. That test alone stopped the rim mesh
   from being painted, because a single mesh holding all four wheels spans the whole car but
   never reaches roof height.
3. **Island split for whole-car meshes.** The BMW and Nissan files merge the body panels, the
   rims, the grille slats and the lamp housings into one mesh with one material, so no
   material-level rule can separate them. Those meshes are now split into connected islands
   (welded vertex positions, union-find), and each island is classified by size: an island
   longer than 16% of the car is a panel and takes the paint, a short island (a rim, a grille,
   a lamp, a mirror) keeps the original material. The mesh gets two material slots, and the
   paint slot is swapped on every colour change.

Measured by diffing every material colour between `stock` and `rosso` on the same car
(`/tmp/paintchk3.py`):

| car | materials | changed | wrongly changed | paint meshes | split meshes |
| --- | --- | --- | --- | --- | --- |
| BMW G30 530i | 22 | 9 | 0 | 5 | 3 |
| Nissan Skyline R34 | 20 | 5 | 0 | 3 | 1 |

Inspected by eye at 2x: on the G30 the rims, tyres, glass, kidney grille slats and lamp
internals stay unpainted while the body turns rosso; on the R34 the rims stay silver and the
tyres black. Screenshots: `qa/paint-g30.png`, `qa/paint-r34.png`.

Known left over: on the R34 the door mirror renders blue (its own palette index, unrelated to
paint), and on the G30 the lower bumper intake mesh picks up a little red because its islands
are welded to the bumper.

## Paint separation, second pass: the four things main found in the zoom

1. **Island rule needs two large axes.** Judging an island by its longest dimension painted the
   kidney grille surround (a thin ring a metre wide) and the number plate (a thin slab). A panel
   is large in two axes; a ring, a slat, a plate or a mirror is large in one and thin in the
   rest. The rule is now: longest >= 16% of the car AND second longest >= 9%. Measured on the
   G30: 22 materials, 9 changed, 0 wrongly changed, 5 paint meshes, 6 split meshes.
2. **No base map on split-shell paint islands.** Multiplying a dark shading atlas by the paint
   colour left big dark blotches on the G30 bonnet and the R34 door. Split-shell paint islands
   now paint flat. `qa/paint-g30-front.png` shows the bonnet clean.
3. **Lamps and badges keep their own material.** They were going through the trim pass, which
   flattens every trim colour to #14181e; on the E34 that blacked out the headlights and the
   BMW roundel. They are now in a keep set that no pass touches.
4. **Door mirrors are body colour.** The mirror materials were in no set at all.
5. **Studio exposure.** toneMappingExposure 0.92 -> 1.04, studio key 2.7 -> 3.3, blue fill
   0.42 -> 0.6. Rosso now reads red rather than maroon.

Still open: on the G30 and the R34 the mirror housing still renders blue. It is not a separate
mesh or material (a sweep of every mesh under 0.9 m above y 0.7 finds nothing), so it lives
inside the split shell's atlas and needs a spatial island rule or an authored mask.

## UV islands instead of welded geometry, and the elliptical contact shadow

Main's call was right: the atlas is drawn per part, so the UV chart separates parts that the
geometry welds together. The island split now unions vertices by UV coordinate (rounded to
1/4000) instead of by welded position, and falls back to welded positions when a file has no
UVs. Measured on the G30: 25 materials, 9 changed, 0 wrongly changed, 5 paint meshes, 9 split
meshes (was 6). The kidney grille surround now renders chrome instead of body colour and the
number plate stays dark, because the two-axis size rule is applied per UV island.

Small islands are classified three ways now: paint (large in two axes), original (a grille slat,
a lamp), or carbon (`#1b1f26`) when the atlas paints the island in a saturated colour of its own
(sampled at the island's UV centroid) or when the island sits high and near the outside of the
car. The carbon slot is a third material on the split mesh.

Contact shadow: an elliptical plane built from the four wheel centres, a soft radial falloff
(`shadowTex`), scaled to the wheelbase and track, plus one blob per tyre, at y = 0.012 and
following the car's position and yaw every frame. Main ellipse opacity 0.78, wheel blobs 0.7.
`qa/paint-g30-final.png`.

Still open: the G30's and R34's door mirror still renders blue. The mirror is inside a mesh
whose material is body colour and whose atlas region is the old body colour; neither the mesh
sweep (every mesh under 0.9 m above y 0.7) nor the high-body rule caught it, so the next step
is a per-triangle sample of the atlas colour rather than a per-island one.

## The blue mirror was a metal material reflecting a blue environment

Raycasting the mirror pixel and reading `face.materialIndex` found it: the mirror cap is part of
Object_18's **unpainted** slot, with `metalness = 1`, colour #ffffff and a map. It was never
blue in the atlas; it mirrored the blue fill light. No colour rule could have caught it.

The fix is main's per-triangle spatial rule, applied unconditionally (not only to meshes with an
atlas): a triangle that would stay unpainted, sits above 60% of the car's height and further out
than 28% of the car's width is a mirror cap or a high trim part, and goes to the carbon slot
(#1b1f26, metalness 0.35). The mirror now renders black on the red G30 (`qa/paint-g30-mirror.png`).

## Phone layout: the numbers move under the car

The phone HUD was a four-column grid pinned at y = 142 with `nth-child(n+5){display:none}`, so
half the numbers were hidden and the row overflowed its columns once the dyno graph claimed its
250 px. It is now a three-column grid pinned above the dock (`bottom: 74px`, `transform: none`),
with the power/torque curve spanning the full width under it. Six stat cards plus stability and
100-0 are visible.

Measured on 390x844 (`/tmp/phone.py`, G30): car ratio 0.826 (inside the 82-86% rule), car at
y 314..391, free rect 126..481, rail 64..118, dock 779..830. Screenshot `qa/phone-grid.png`.

Still open on this screen: about 190 px of empty space between the model rail and the car, and
about 90 px between the car and the numbers. The next step is to raise the car in the free rect
and put the model name and the current paint name in the top gap, so the screen reads as a
studio plate rather than a car with two holes around it.

## Phone layout: the title band fills the top, the car sits under it

A car framed at 82-86% of a 390 px width is only about 80 px tall, so a portrait screen cannot
be filled by the car alone. The band between the model rail and the car now carries a model
plate: the model name in 19 px heavy type and, under it, the current paint and finish
("ORIGINAL · METALLIC"), updated on every paint or finish change. The plate is part of
`availRect`, so the car never sits under it.

The car is also biased up on a phone (`-10%` of the free height instead of `+4.5%`), so it sits
directly under the plate and the space below it is the floor.

Measured on 390x844 (`/tmp/phone.py`, G30): ratio 0.826, car y 280..350, free rect 173..481,
plate ends at 155, rail 64..118, HUD starts 481, dock 779..830. The two gaps around the car are
now 125 px above and 131 px below, against 190 and 90 before. Screenshot `qa/phone-plate.png`.

## Phone gaps, measured from pixels instead of the DOM

Main was right that the DOM numbers did not match the screen. `window.__FITRECT` reports the
silhouette box the fit *solved for*, not what is drawn: on a phone it was 60 px away from the
car. Measurements are now taken from the screenshot itself (`/tmp/gap.py`): hide the rail, the
HUD, the dock and the plate, screenshot, then find the first and last row that differs from the
backdrop colour.

What changed: the HUD's height decides how much screen the car has, because it is pinned to the
dock, so it now has `min-height: 44vh` with its rows spread into that band. The phone camera
sits on the car's own length axis (principal axis of the four wheel centres) instead of a fixed
world direction, 10 degrees off the nose and 8 degrees up, so the silhouette is taller than a
three-quarter view. The turntable swing on a phone is 0.14 rad instead of 0.5, and the fit frames
the current pose instead of the swing envelope.

Measured on 390x844 (G30): car pixels 185..308 (123 px tall), plate ends 167, HUD top 399, dock
779..830. Gap above 18 px, gap below 91 px. The target was 60/60: the gap above is inside it,
the gap below is not.

The remaining error is a mismatch between the fit and the render, not the layout: `__FITRECT`
reports the car at 238..339 while the pixels put it at 185..308, a 50 px lift. The next step is
to re-run the fit after `controls.update()` settles, or to drive the fit from the rendered box
instead of the projected one.

## The fit now measures through the final camera

`__FITRECT` came from the solver's own projection, which disagreed with the render by about
50 px, and every layout decision built on it was wrong. The fit now projects the car's own
silhouette points through the final camera, slides the rig until that measured box sits in the
middle of the free area, and reports the box it measured. The phone camera is back to the
three-quarter front view main called the best shot (b0b007c angle), and the numbers block is
`min-height: 43vh`.

Measured on 390x844 (G30, spin stopped, contact shadow hidden, `/tmp/gap.py`): car pixels
211..330, plate ends 167, HUD top 407, dock 779..830. Gap above 44 px (target 60, inside it),
gap below 77 px (17 over). The drawn car still lands about 30 px above where the projection
puts it, so the two gaps are not yet balanced; the next step is to feed the pixel measurement
back into the fit instead of the projected one.

## Phone gaps: one exact correction, measured through the final camera

The solver converges on its own projection, which on a phone disagreed with the render, so a
second pass now measures the car through the camera that will draw the frame and moves the rig
by exactly the residual. `__FITRECT` reports that measured box.

Measured at 390x844 with the spin stopped and the contact shadow hidden (`/tmp/gap.py`), band
173..380, numbers block `min-height: 45vh`:

| car | car pixels | gap above | gap below |
| --- | --- | --- | --- |
| BMW G30 530i | 180..296 | 13 | 94 |
| Nissan Skyline R34 | 230..351 | 63 | 39 |

So one car now sits too high and the other too low. The residual comes from the G30's root box
carrying off-car junk: its box projects about 60 px lower than the car's pixels, while the
R34's box matches its pixels exactly. Measuring the bodywork and the wheels instead of the root
made the G30 worse (it dropped the width ratio to 0.79 and pushed the car over the plate), so
that is not the fix either. Next: measure the box from the meshes that survive the silhouette
pass per model, and check the result against the pixels on both cars before touching the layout.

## Loading: the splash waits for the car, and the car's bytes start earlier

The splash sat on a fixed 2000 ms timer, so the first car stayed behind a clock even when it was
already on screen. It now leaves when the first car is fitted (`window.__apexSplash`, called from
`fitCarView`), with a 400 ms floor so the brand does not flash and an 1800 ms ceiling in case the
model fails.

`boot()` also starts the first car's bytes with a `fetch` the moment the manifest is parsed, and
defers the rail, dock and sheet builds (56 cards with thumbnails) until the car is on screen.
The weld map in the paint classifier uses numeric keys instead of comma-joined strings.

Instrumented breakdown of the first load (`/tmp/marks.py`, desktop viewport, local server):

| phase | ms from loadModel start |
| --- | --- |
| GLB fetch + parse | 445 |
| paint classification | 612 |
| island split | 73 |
| first render frame (SwiftShader) | 3859 |
| fit | 26 |

The 3.8 s is shader compilation and the first frame on the software renderer this sandbox has
(no GPU), not application code. The real payload before the car is three Plex TTFs (about 720 KB)
plus three.js core (1.37 MB) and the module graph.

## Loading: payload before the first car

Measured with `/tmp/waterfall.py` and `/tmp/perf.py` on the local server, with and without a
250 ms delay per request:

| what | before | after |
| --- | --- | --- |
| splash | fixed 2000 ms timer | leaves when the car is fitted, 400 ms floor, 1800 ms ceiling |
| aero spoiler GLBs before the car | 2.83 MB (975 + 954 + 902 KB) | deferred to `requestIdleCallback` |
| UI font before the car | 720 KB blocking | `media="print"` swap, non-blocking |
| rail / dock / sheet builds | before the model request | after the car is on screen |
| bytes before the first car | ~5.3 MB | ~2.46 MB (three.js 1.96 MB + the car 0.50 MB) |

Time to the first car in this sandbox is 15-19 s and does not move with these changes, because
the sandbox renders with SwiftShader (no GPU): the instrumented breakdown puts 3.9 s in the
first render frame alone, against 0.45 s to fetch and parse the car, 0.6 s of paint
classification and 0.07 s of island splitting. Those local seconds are not a phone's seconds,
and the payload table above is the device-independent part.

Next: Draco or meshopt on every GLB, split the big files (lancer 41.8 MB, porsche 22 MB, m2
16 MB) out of the first load, cap textures at 1024, and add a service worker for repeat visits.

## Compression: Draco + WebP + 1024 px textures on the models that were raw

Every model in `models.json` was run through `gltf-transform optimize --compress draco
--texture-compress webp --texture-size 1024`. Ten files came out at least 20% smaller and were
replaced in place; the other 46 were already Draco and did not move enough to justify a new
binary in git (the Yamaha YZF-R1 actually grew, 5.2 -> 6.3 MB, so it was left alone).

| model | before | after |
| --- | --- | --- |
| Mitsubishi Lancer Evo X | 15.20 MB | 1.05 MB |
| BMW 5 Series G30 530i | 6.97 MB | 0.67 MB |
| BMW M5 F10 30 Jahre | 6.21 MB | 0.51 MB |
| Mitsubishi Lancer Cedia | 1.19 MB | 0.29 MB |
| Toyota Supra | 2.15 MB | 1.67 MB |
| McLaren 720S LB Works | 1.96 MB | 1.25 MB |
| Mercedes Maybach 2022 | 1.57 MB | 1.25 MB |
| Mercedes 190E Evo | 0.90 MB | 0.54 MB |
| Tesla Model 3 2018 | 1.28 MB | 1.01 MB |
| Mustang John Bowe 1969 | 1.09 MB | 0.86 MB |

29.4 MB off the catalogue. The G30 was re-checked after compression: same 22 materials, 9
changed, 0 wrongly changed, and it still paints red with dark rims, glass and grille
(`qa/opt-g30.png`).

### Fit release gate: G30 and R34

`python3 qa/fit_gate.py --case 'G30,950,560,en'` (or omit `--case` for the five release cases). An independent browser screenshot pair masks the body; both frames suppress UI, contact shadow and shadow-only surfaces. Keep the measured body at least 12 CSS px within the actual stage, set the target to 92% of the limiting width or height, require final size within 5%, and reject a runtime-versus-screenshot discrepancy above 5%. A local commit hook checks proofs tied to the current source. The candidate does not alter the camera direction. Pictures and JSON readings are in `qa/fit-release/`.

| Model | Viewport | Fit width × height | Independent screenshot | Min. stage clearance |
|---|---:|---:|---:|---:|
| G30 | 950 × 560 | 619 × 325 | 619 × 324 | 24 px |
| R34 | 950 × 560 | 623 × 300 | 623 × 299 | 26 px |
| G30 | 1440 × 900 | 1073 × 590 | 1072 × 589 | 45 px |
| G30 (Arabic) | 360 × 740 | 304 × 147 | 304 × 148 | 14 px |
| R34 | 390 × 844 | 332 × 142 | 331 × 142 | 14 px |

Footer and stats occupy separate regions on desktop. Mobile keeps the model and its stated engine redline in the build card, wraps the five figures into two rows, and reserves three visible header controls. These cases cover the stock studio only; other models, variants, real-device performance and motion still need checking before publication.
