# CLAUDE.md

## Project overview

"Half-Life": a swipeable refresher on school and first-year science for adults who've forgotten it.
Vertical swipe moves between topics, horizontal swipe drills into one. Vanilla HTML/CSS/JS, no build
step, no dependencies except Google Fonts. Open `index.html` directly to run it. Live at
labs.vossers.com/halflife/

## Files

- `engine.js`: palettes (`PAL`), the `Pen` canvas kit (360 x 260 logical space, scaled to fit) and shared helpers.
- `maths.js`, `physics.js`, `chemistry.js`, `biology.js`: content. Each pushes a subject onto `SUBJECTS`.
- `app.js`: builds the cards, navigation, the topics index, memory model and the draw loop (only the visible card animates).
- `style.css`: subject colours are set by `.s-<subject>`. Keep them in step with `PAL`.

## Content format

A topic is `{ id, name, cards: [summary, deeper, deeper], q }`. A card has `t` title, optional `short` name,
`p` text, `f` formula, `eg` example and `v` visual. `q.o[0]` is always the correct answer; options are
shuffled at render.

A visual is `{ alt, init(s), draw(g, s, dt, t), tap(s, x, y), ctl }`. `ctl` entries are sliders
(`k,label,min,max,step,val,fmt`), segmented options (`opts`, value is the index; `show` prints the label) or
buttons (`btn, fn`). `dt` is 0 when paused, so `draw` must cope with that.

## Rules

- Every card must fit without scrolling at 390 x 664 (iPhone Safari). Keep `p` under about 45 words and `eg` to
  two or three lines. Below 630px tall the card scrolls instead.
- Check the science in the picture as well as the text: signs, directions, polarity.
- British spelling.

## Memory model

`localStorage` key `halflife.v1`: `{ topicId: { t, h } }`. Strength is `2^(-(now - t) / h days)`. A clean first pass
sets `h` to 2. Passing again below 80% doubles it. A pass after a wrong answer sets it to 1.
