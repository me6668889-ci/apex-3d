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

## Booma grille and lights (by material)
The Cedia file has 20 materials and zero textures: chrome, grille, headlights and tail lights are all plain grey factors plus a flat pure red. Finished them by material name (`MAT_RECIPE` in index.html, keyed per model):
- chrome trim, window surrounds and the Mitsubishi badge: real metal, roughness .16-.20, and excluded from body paint so they stay chrome when you change colour
- headlight lenses: clear glass with a warm emissive core
- indicators: amber
- tail lights: red lens with emissive
- black plastic: satin dark

`booma-lamps.png` is the result: silver badge and trim, glass headlights, clean black grille. Tail lamps are set the same way but I have not seen the rear of the car yet, so that is unverified.

## Decisions for you
1. M3 E30: stays without a kit, or hand-tune its mount?
2. Kit colour: dark carbon by default. Body colour instead?
3. Shark: it now takes the normal paint colours with no livery at all. If you wanted a specific Shark look (a stripe, a colour), say which.

## Next
Booma grille and lights by material, then the G30 and F10 into the catalogue, then anchors for all four.
