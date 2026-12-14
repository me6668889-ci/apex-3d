# Body kit QA - 15 Dec 01:33

The kit is live for the Nissan Skyline R34 only. Every other car keeps it off.

| Car | State |
| --- | --- |
| Nissan Skyline R34 | ON. Splitter under the bumper, skirts on both flanks meeting the sill, diffuser at the tail. r34-kit.png |
| Mitsubishi Lancer Booma | Mounts cleanly (booma-kit.png) but the car is not in models.json yet, so it cannot be switched on until it is added. |
| BMW M2 (donor) | Reference only, not in the catalogue. Close fit; the diffuser has a flap standing out at the rear corner. donor-m2-kit.png |
| BMW M3 E30 | OFF. The model sits at an angle inside its own file and the parts still scatter, so the kit is disabled for this car. m3-e30-kit-off.png |

## How the fit works now (commit f920a57 + this one)
The car's own body is sampled, the yaw that gives the tightest horizontal box is found (that is the car's real frame, which matters for models authored at an angle), the donor frame is scaled onto it, and each part is slid onto the face it belongs to: splitter to the nose, diffuser to the tail, skirts to each flank 4.5 cm inboard of the widest point. The kit rides the car root.

## Decision needed
The M3 E30 needs its own mount or it stays without a kit. I am treating "stays off" as the default per the standing rule, and will report if a proper mount turns out to need per-car hand tuning.
