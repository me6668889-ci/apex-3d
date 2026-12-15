# Car configurator QA - 15 Dec 02:00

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

## R34 kit edge: the conform never actually runs
Main saw the splitter's outer edge as jagged (zigzag), not a clean curve. Before touching the edge I turned on the conform log (`__KITDBG`) on the R34 with splitter + skirts + diffuser on:

    conform start splitter partMeshes 10
    conform splitter moved 0 missed 475 borderVertices 204
    conform start skirts partMeshes 10
    conform skirts moved 0 missed 133 borderVertices 47

`moved 0` means every vertex in the outer band missed the car body, so the conform has never moved a single vertex on this car. The edge main sees is the raw cut edge out of the donor, untouched.

I wrote the relax pass main asked for (`relaxBorder`, average each border vertex with its neighbours along the border, N passes) and it is in the file behind `window.__KITRELAX` so it can be measured, but I am not switching it on: relaxing a border that was never conformed just pulls the outline inward, and my first measurement of the border turn angle got worse, not better (95.8 to 168 degrees average). Smoothing a wrong edge is not the fix.

Next on this: find why the band raycast misses on the R34 (the band is picked on the x extremes of the part and the ray is cast at the car body; the R34's kit sits at x 2.03 with the part only 0.49 deep, so the band may be selecting the part's ends rather than its leading edge), fix that, then the relax pass becomes worth turning on and gets verified by eye.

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

Neither is in the catalogue yet because both look wrong on screen:
- `bmw-g30-framing.png`: the car loads and paints correctly but the studio camera sits far too close, the car is cropped in frame. The fit is reading the wrong bounding box for this model.
- `bmw-f10-patchy.png`: the body renders as grey/white/dark patches. Looks like a baked texture on the shell, the same class of problem the Shark had, and it needs the same treatment before anyone sees it.

Rule I am keeping to: a car that looks wrong stays out until it looks right.

## Next
BMW G30 fit/camera box, BMW F10 body map, then both into the catalogue. Then anchors for all four new cars (Shark, Booma, G30, F10), then sound, drag, share, PWA.
