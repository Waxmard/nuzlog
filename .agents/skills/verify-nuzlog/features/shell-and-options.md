# Shell and options

The header (three icon buttons and the run name) and the Options dialog: ruleset and Tera toggles, the two resets, and the cloud controls the browser cannot reach.

## Sub-features

- Header buttons: ⚙️ `aria/Options` opens the "Options" dialog, ⚔️ `aria/Solo Run` opens the "Solo Run" dialog ("View Death Box", "New Solo Run"), 🔗 `aria/Soul Link` opens the "Soul Link" dialog ("New Soul Link Run"; in Soul Link mode also "View Death Box" and `View <other player>`).
- Run name: the header title is a text field, `aria/Solo run name` in solo mode, with the placeholder "Weakness Calculator". The name saves on blur; an empty name falls back to "Weakness Calculator".
- Options, rules: the ruleset toggle reads "Using Post-Gen 6 Rules" (default, 18 gym types) or "Using Pre-Gen 6 Rules" (17, no Fairy); the Tera toggle reads "Enable Tera Types" or "Disable Tera Types". Both keep the dialog open and persist.
- Options, resets: `aria/Reset Team & Box` empties team and box; `aria/Reset Gyms` restores every defeated gym. Each closes the dialog.
- Options, "Switch Run" and "Delete This Run": covered in `runs.md`.
- Dialog close: the ✕ button (`.reset-dialog-cancel`) or a tap on the dimmed overlay.
- "Join Run" with an invite code, the invite code in the Solo Run and Soul Link dialogs, and "Leave This Run" (needs Supabase).
- Load error banner "Failed to load saved data. Tap to retry." (not reachable, see Gotchas).

## How to get to it (user POV)

- The three icons at the top left of every screen.
- The run name in the middle of the header; tap it to edit.

## Driving it in the browser

Start from the baseline in `README.md`.

- `aria/Options` → the "Options" dialog lists "Using Post-Gen 6 Rules", "Enable Tera Types", `aria/Reset Team & Box`, `aria/Reset Gyms` and `aria/Delete This Run`, and no "Join Run" (Supabase is off).
- `aria/Using Post-Gen 6 Rules` → the button reads "Using Pre-Gen 6 Rules" and the dialog stays open.
- `aria/Enable Tera Types` → the button reads "Disable Tera Types".
- `tab.reload()`, then `aria/Options` → both toggles still read "Using Pre-Gen 6 Rules" and "Disable Tera Types". Close with ✕ (`.reset-dialog-cancel`) → the dialog is gone.
- `tab.fill('aria/Solo run name', 'Kanto Run')`, then `tab.press('Tab')` → the header reads "Kanto Run"; `tab.reload()` → still "Kanto Run".
- Fill `aria/Solo run name` with an empty string and press Tab, then `tab.reload()` → the field reads "Weakness Calculator". Set it back to "Kanto Run" the same way.
- Add a Pokemon (as in `team-and-box.md`) and close the panel, then tap the Water gym card (`.gym-card:has(img[alt="water"])`) → that card gains the `defeated` class.
- `aria/Options`, then `aria/Reset Gyms` → the dialog closes and no card has the `defeated` class.
- `aria/Options`, then `aria/Reset Team & Box` → the dialog closes and the team shows "Empty Slot"; `tab.reload()` → still "Empty Slot", no defeated gym, and the run name is still "Kanto Run".
- `aria/Solo Run` → the "Solo Run" dialog lists "View Death Box" and "New Solo Run"; close it. `aria/Soul Link` → the "Soul Link" dialog lists only "New Soul Link Run"; tap the overlay above the dialog → the dialog closes.

## Gotchas

- The verify server blanks the Supabase variables, so "Join Run", invite codes and "Leave This Run" never render. Report them as not driven.
- The load error banner shows only when IndexedDB fails to load; the browser cannot trigger that without writing app state by script, so it is not driven.
- The ruleset and Tera toggles belong to the run. A new run starts with the current run's settings, and switching runs brings back each run's own (seen in `runs.md`).
- The run name saves on blur, so a fill must be followed by a Tab press (or another blur) before reload.
- The header buttons are icons with an `aria-label`; the run name field is the only text field in the header.
