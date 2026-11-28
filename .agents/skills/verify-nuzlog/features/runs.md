# Runs

Several saved runs on one device: starting a new solo run, switching between runs from Options, deleting a run, and which run and mode come back after reload.

## Sub-features

- New run: `aria/New Solo Run` in the "Solo Run" dialog saves the current run and opens an empty one named "Weakness Calculator", with the current run's ruleset and Tera setting.
- Empty runs are not kept: a run with no Pokemon, no defeated or pinned gym and no name is deleted when you leave it (new run or switch).
- Switch Run: the Options dialog lists every other run under "Switch Run" (solo runs by name, or "Weakness Calculator" when unnamed; Soul Link runs by name or `<player> & <player>`). Tapping one saves the current run and loads that one with its team, box, death box, gyms, name, ruleset and Tera setting.
- Delete: `aria/Delete This Run` closes Options and opens the "Delete Run" dialog ("This run and all its data will be permanently deleted."). `aria/Delete` deletes the active run and loads the next one; deleting the last run opens a fresh empty run. ✕ or a tap on the overlay keeps the run.
- Reload restores the active run and the run mode (solo or Soul Link, see `soul-link.md`).
- Cloud backup of a solo run by invite code (needs Supabase).

## How to get to it (user POV)

- ⚔️ Solo Run in the header for a new run.
- ⚙️ Options for "Switch Run" and "Delete This Run".

## Driving it in the browser

Start from the baseline in `README.md`. Add Pokemon as in `team-and-box.md`.

- Name the run "Kanto Run" (`aria/Solo run name`, then Tab), add Charmander, tap the water gym card, and in `aria/Options` switch to "Using Pre-Gen 6 Rules". Close Options.
- `aria/Solo Run`, `aria/New Solo Run` → the dialog closes, the header reads "Weakness Calculator", the team shows "Empty Slot", no gym is defeated, and there are 17 gym cards (Pre-Gen 6 carried over).
- Add Squirtle. `aria/Options` → a "Switch Run" section lists one button, "Kanto Run" (find it with `tab.observe()`).
- Click "Kanto Run" → the header reads "Kanto Run", the team is Charmander and water is defeated. `aria/Options` → "Switch Run" lists `aria/Weakness Calculator`. Close; `tab.reload()` → still "Kanto Run" with Charmander.
- `aria/Options`, `aria/Weakness Calculator` → the header reads "Weakness Calculator" and the team is Squirtle.
- `aria/Options`, `aria/Delete This Run` → the "Delete Run" dialog with "This run and all its data will be permanently deleted.". `aria/Delete` → the header reads "Kanto Run", the team is Charmander, and Options has no "Switch Run" section.
- `aria/Options`, `aria/Delete This Run`, then ✕ (`.reset-dialog-cancel`) → the run is still "Kanto Run" with Charmander.
- `aria/Options`, `aria/Delete This Run`, `aria/Delete` → a fresh run: header "Weakness Calculator", "Empty Slot", no defeated gym, still 17 gym cards. `tab.reload()` → the same empty run.

## Gotchas

- "Switch Run" is styled uppercase, so `waitForText` must look for "SWITCH RUN" (the text in the page reads that way).
- An empty run left behind disappears from "Switch Run". Give a new run a Pokemon or a name before switching away if the journey needs to come back to it.
- Run names are user text and are not in `src`, so the run buttons are found from `tab.observe()`; only the unnamed label "Weakness Calculator" can be written as an `aria/` selector.
- The dialogs fade in. Wait for `.dialog-enter-active` to be hidden before clicking ✕, or the click lands on the overlay that is still animating.
- Cloud backup and "Leave This Run" need Supabase and are not driven.
