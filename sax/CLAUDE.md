# Brass Tacks (alto sax game)

Single `index.html`, no build step. Three.js 0.170 comes from jsDelivr through the import map. Audience: people who already play another instrument, mostly on phones. No real sax or microphone needed.

- **All note names are written alto pitch.** Sound is 9 semitones lower (`freq(midi - 9)`), so written C is concert E♭.
- `FING` lists accepted fingerings. `soundMidi()` works out what any key combination sounds. They must agree: every `FING` entry must produce its own note.
- Keys **latch** on touch (tap down, tap up, swipe for several) because iPhones track only 5 touches and low notes need 6 or more fingers. On a keyboard they are held.
- `SONGS` strings: `note:beats`, `r` for a rest, `|` for a bar. Each bar must add up to `sig`, with one chord per bar. A mismatch logs a console error. Only use notes in `FING`, and only public domain or original tunes.
- Levels are async functions in `COURSE`. Wrap every wait in `live()` so leaving a level stops its script.
- The camera fits a `VIEWS` box into the screen area the interface leaves free (`region()`).
- Progress is in localStorage under `brass-tacks-v1`, keyed by level id, so don't rename ids.
- `window.__sax` exposes internals for testing.
