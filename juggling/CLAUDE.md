# Cascade (three-ball juggling tutorial)

Single `index.html`, no build step. Three.js 0.170 comes from jsDelivr through the import map. Audience: an 11-13 year old, zero experience, phone propped up while they practise with real balls. The route stops at a comfortable three-ball cascade; tricks are only teased.

- **Engine is separate from rendering.** `RT` holds routines (balls at the start, throws, loop length). `build()` turns one into a seamless loop; `ballsAt()`, `handAt()` and `arc()` give positions at any time. All pure functions, no three.js.
- **Real gravity.** A throw lasts `d` beats and its height follows from that, so a slower beat means higher throws. Don't fake heights; change `d` or the beat. The Watch speeds only slow down time.
- In routines and lesson text, `S`/`{S}` is the strong hand and `W`/`{W}` the other one. Never write "left" or "right" in lesson text for a specific throw.
- The balls copy the user's own: four vinyl panels (yellow, green, red, navy) stitched pole to pole, all three identical. Number tags and dotted path colours tell them apart, numbered in throw order.
- Hands are generated: a distance field around finger bones, meshed with surface nets, then skinned. `pose()` closes the fingers.
- Each level has exactly 4 goals, one per ball panel (`badge()`). `FIX` holds the common mistakes, each with a wrong and a right routine.
- The camera fits the pattern between the top buttons and the bottom chips (`aim()`).
- Progress is in localStorage under `cascade-v1`, keyed by level id, so don't rename ids.
- `window.__jug` exposes internals for testing. After changing routines, check that balls never overlap (centres at least 0.055 m apart) in non-mistake routines.
