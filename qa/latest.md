# Body kit QA - 15 Dec 01:24

Kit is OFF for every car in the live build until three cars pass by eye.

| Car | State |
| --- | --- |
| Nissan Skyline R34 | Splitter sits under the bumper, diffuser at the tail, skirts on both flanks. Skirt still stands off the sill instead of hugging it. See r34-kit-overview.png and r34-skirt-closeup.png |
| BMW M2 (donor) | Close; the diffuser has a flap standing out at the rear corner. See donor-diffuser.png |
| BMW M3 E30 | Broken: the parts scatter around the car. Needs its own calibration. |
| Mitsubishi Lancer Booma | Not tried yet. |

## What changed (commit f920a57)
The parts are now measured and placed against the car's own box in the car's frame, not the donor's assumed axis. Root cause found: the R34's length axis is z, not x, and its geometry sits 3.5 m off its own origin. The kit is parented to the car root so it rides the car's transform.

## Decision needed
None right now. If the M3 E30 cannot be seated cleanly, the kit gets disabled for that car only (per-car `kit` flags in anchors.json), per the standing rule.
