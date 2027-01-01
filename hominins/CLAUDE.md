# Not Alone (hominins)

A phone-first map with a time slider (7.2 million years ago to today) showing which hominin species lived where. No build step, no libraries.

- `data.js`: all content. `SPECIES` (dates, range keyframes, label anchors, fossil sites, text), `MILESTONES`, `SEA` (sea level), `ICE`, `VIEW` (where the camera goes when following). Times are in thousands of years ago (ka).
- `index.html`: app. Ranges are turned into 1° signed-distance fields (`field()`), interpolated between keyframes and drawn in a WebGL2 fragment shader, clipped to whatever is land at that time. A range shape may therefore spill loosely over sea, but must not cover islands that weren't inhabited yet.
- At most 8 species can be alive at once (two RGBA textures). Species that overlap in time need clearly different colours.
- `first` and `last` milestones must use exactly the species' `from` and `to`, and `MILESTONES` must be in descending time order.
- `height.png` is metres + 140 (clamped), so the shader can move the coastline with sea level. `relief.webp` is elevation tone (R) and hillshade (G). Rebuild both with `_build/terrain.py`.
- The slider is logarithmic (`posOf` / `timeOf`). `#300` in the URL opens the page at 300 ka.
- Dates change often in this field. Check recent papers before editing, and keep the uncertainty wording.
