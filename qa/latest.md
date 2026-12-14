# Body kit QA - 15 Dec 01:37

The kit is ON for the Nissan Skyline R34 in the live build. Every other car keeps it off.

| Car | State |
| --- | --- |
| Nissan Skyline R34 | ON. Splitter under the bumper, skirts on both flanks meeting the sill, diffuser at the tail. r34-kit.png |
| Mitsubishi Lancer Booma (Cedia) | Mounts cleanly (booma-kit.png) but the car is not in models.json yet, so the kit cannot show until it is added. |
| BMW M2 (donor) | Reference only, not in the catalogue. Close fit; the diffuser has a flap standing out at the rear corner. donor-m2-kit.png |
| BMW M3 E30 | OFF. The model sits at an angle inside its own file and the parts still scatter, so the kit is disabled for this car. m3-e30-kit-off.png |

## How the fit works now
The car's own body is sampled, the yaw that gives the tightest horizontal box is found (that is the car's real frame, which matters for models authored at an angle), the donor frame (4.58 long, 2.04 wide, 1.40 tall) is scaled onto it, and each part is slid onto the face it belongs to: splitter to the nose, diffuser to the tail, skirts to each flank 4.5 cm inboard of the widest point. The kit rides the car root, so it moves and rotates with the car.

Production check on the real page: no console errors, all 8 kit meshes visible on the R34. The kit uses the same dark carbon material as the other aero parts, so on a dark car it reads as a subtle lip rather than a bright one. The bright orange screenshots were a debug material.

## Decisions for you
1. The M3 E30 stays without a kit unless you want me to hand-tune its mount (the model is authored at an angle). Default: stays off.
2. Kit colour: dark carbon by default. Say if you want the splitter/skirts/diffuser in body colour instead.

## Next in the queue
Booma and Shark into models.json (so the kit can show on the Booma), Shark EVO X retexture, Booma grille and lights by material, then the anchors for the four new cars.
