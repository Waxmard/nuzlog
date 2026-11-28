---
name: verify-nuzlog
description: Use after a task changed a file in the Source map of features/README.md, or when the user asks to "verify", "smoke test", "show me a screenshot", or "audit the verify skill": starts a dedicated dev server, drives the matching feature files in omp's browser at iPhone size, and captures evidence.
---

# Verify Nuzlog in the browser

## Launch

Run `make verify-up` from the repo root. It starts Vite on `http://127.0.0.1:5198` (log `.verify/dev.log`) and prints `URL=…`. Running it again while that server is healthy prints the URL and exits. Another port: `VERIFY_PORT=<port> make verify-up`.

The server starts with the Supabase variables blanked, so the app runs local-only. Invite codes, Join Run, Leave This Run, cloud backup of solo runs and realtime Soul Link sync cannot be driven here: report each one touched by the change as not driven, with the iPhone steps that would check it. Never write app state by script to stand in for them.

## Drive

In a JavaScript `eval` cell:

```js
const url = 'http://127.0.0.1:5198';
const tab = await browser.open({ name: 'verify', app: 'own' });
await tab.emulate({ device: 'iPhone 15' });
```

- `app: 'own'` keeps the drive out of the user's Chrome.
- Start every feature file from the baseline in [features/README.md](features/README.md).
- Code edits arrive by hot reload. `tab.reload()` is the persistence round-trip.
- Labelled controls: `` `aria/<label>` `` exactly as the feature file writes it. Icon-only controls and controls whose label holds a name or a score: `tab.observe()`, then `tab.id(n)` on the matching element.
- Wait with `waitForText`, `waitForSelector` or `waitForUrl`. No fixed sleeps.

## Evidence

[features/README.md](features/README.md) holds the proof and skip reporting rules. Evidence goes in `.verify/evidence/<YYYYMMDD-HHMMSS>-<feature>/`. `tab.screenshot({ format: 'png' })` returns the path of a temporary PNG (the default is WebP): copy it to `NN-<step>.png` in that folder. The final report lists the feature files and sub-features driven, the evidence paths, and what was not driven.

## Cleanup

Close the tab, then run `make verify-down` after the last drive and after every failed attempt. It stops only the server `up` started. `.verify/evidence/` and `.verify/dev.log` survive.

## Feature map

[features/README.md](features/README.md) indexes one file per feature area and holds the Source map: which feature files each source file maps to.

- After a task: once, after the last edit and after the normal checks pass, drive at most two feature files picked by the rule under the Source map. Drive every journey in each picked file. List the other matching files as not driven. A task that changed no mapped file needs no drive.
- Full sweep: only on request, normally once at the end of a branch.
- A drive bullet fails: if the task meant to change that behavior or label, fix the feature file and re-drive that bullet once. Otherwise the task broke the app: fix the code, rerun the normal checks, and re-drive that bullet once. Still failing after that: stop and report it with the screenshot path.
- Update a feature file in the same change that moves its behavior or labels.

`npm run feature-map` (also in `npm run ci` and the pre-commit hook) fails when a feature file is missing from the index, a written `` `aria/…` `` label or `` `#…` `` id is no longer in `src`, or the Source map is missing a component or names a path or feature file that does not exist.

## Upkeep

Triggered by "audit the verify skill".

1. Fix the index: every feature file listed, every link resolves (`npm run feature-map`).
2. For each feature file, read the source it names and fix drift in sub-features, paths and labels.
3. Drive every feature once live with the proof bar in [features/README.md](features/README.md).
4. Edit only this skill directory and `scripts/verify.sh`, never product code.
5. A behavior the app no longer has is either map drift (fix the map) or a product bug (report it; do not paper over it).

Report the outcome as one of `clean`, `changed`, or `blocked`, with the evidence paths.

## Gotchas

- Most buttons show only an icon ("+", "⚔️", "📦", "💀", "⇄", "✓", "✕") and have no label. Drive them by the CSS class the feature file gives, or from `tab.observe()`.
- The app never calls `confirm()`: every confirmation is an in-page dialog with its own button.
- Dialogs, the draft panel and the team grid fade in and out, and a click during a fade lands on the overlay. Wait with `tab.waitForSelector(selector, { state: 'hidden' })` on `.dialog-enter-active` or `.draft-panel` before the next click.
- Autocomplete options (Naive UI) are not in `tab.observe()`. Click them by XPath: `xpath///div[contains(@class,"n-base-select-option")][normalize-space()="<option>"]`.
- A `tab.run` that times out reattaches the tab and drops the iPhone emulation: call `tab.emulate({ device: 'iPhone 15' })` again before going on.
- In the dev server, Pokemon sprites load from `raw.githubusercontent.com`, so the drive needs network access for images.
