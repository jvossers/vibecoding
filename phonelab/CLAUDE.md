# Phone Lab

Scripted simulation of a developer giving a coding agent a task from PowerShell on Windows. The agent edits and builds a MAUI Android app inside a Docker Sandbox, installs it through a shared folder, and tests it with Maestro on an emulator that runs on Windows. Plain HTML, CSS and JS, no build step.

- `tasks.js`: the three tasks. Each has a fixed test flow, up to three edits, and a `judge` that reads the screenshot.
- `app.js`: the story (generator functions), playback engine, drawing and wires.

## How it works

- The story is a generator. Each `yield* beat(ms, patch)` changes the live state `S`, and the engine stores a snapshot in `hist`. Scrubbing and stepping back only show old snapshots. New beats are made only at the live edge.
- `ask()` pauses the story until the developer picks or types a reply.
- Code changes go `src` > `S.apk` (on build) > `S.app` (on install). Flow checks read `S.app`, so results come from what is installed. Keep it that way instead of scripting pass or fail.
- "Make its fixes fail" skips edits marked `key`. The third edit must still solve the task when the switch is off.
- Wires are measured from the page layout in `layout()`. Names ending in `R` carry results back.
- Under 1100px the three panes become tabs, and "Follow" switches to the pane where the action is.

## Facts to keep true

These come from the setup guide the simulation is based on: the emulator and Maestro run on Windows, never in the sandbox; the agent has no direct ADB access; it tests only after `OK` in `reply.txt`; it waits up to 120 seconds; it stops after three failed attempts; it never weakens the test; connection errors don't count as app defects.
