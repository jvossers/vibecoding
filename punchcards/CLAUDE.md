# Do Not Fold (punch card lessons)

No build step. `index.html` (markup, styles), `card.js` (format, code, machine logic), `stage.js` (all three.js), `app.js` (lessons, UI). Three.js 0.170 comes from jsDelivr through the import map. Audience: basic computer and maths knowledge, on a phone in portrait.

- **`card.js` is pure and must stay accurate.** A column is a 12-bit mask, bit 0 = row 12, bit 11 = row 9. Character codes are the IBM 029 set and agree with EBCDIC (Python's `cp037`). Dimensions are real inches (ISO 1682 pitch 0.087 in, rows 0.25 in, holes 0.055 × 0.125 in).
- Cards feed 9 edge first, so time runs 9…1, 0, 11, 12 (`TIMES`). The reader, the adding wheels and the sorter all depend on that order.
- `sortPass()` must stay stable. That is what the sorting lesson teaches.
- Known simplifications, stated in the lessons: the reader shows cards face up (real ones went face down), the sorter is slowed and its pockets are closer together than real ones. If you add another, say so on screen.
- `stage.js` has four sets (`bench`, `reader`, `sorter`, `stack`), one visible at a time through `show()`. Holes are cut with texture alpha, so shadows and light pass through them.
- `view()` fits a box between the insets (`l r t b`, in pixels); `edge:true` stops it panning off the card.
- Punching works on one column at a time because a column is only about 11 px wide on a phone. Row keys are HTML buttons lined up with the 3D rows each frame.
- A step is a function `c => {}`: set the scene, add text with `c.h/c.p/c.add`, call `c.done(msg)` when finished. Use `c.tick` and `c.off` for animation and cleanup, and check `c.alive` in timers.
- Progress is in localStorage under `punchcards-v1`, keyed by lesson id, so don't rename ids. Lessons deep-link as `#sorting`; `#free` is the free keypunch.
- `window.__pc` exposes internals for testing.
