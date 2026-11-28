# Team and box

The solo roster: up to six team members, an unlimited box, the team/box toggle, editing a member, and moving Pokemon between team and box in swap mode.

## Sub-features

- Add to team: the "+" button (`.add-button`, bottom right of the team card) or the "Empty Slot" card opens the draft panel titled "Choose Pokemon". Picking a Pokemon saves it at once; the panel switches to editing it.
- Team/box toggle: the round button at the top right (`.mode-toggle`) shows ⚔️ on the team and 📦 on the box. An empty box shows one "Empty Slot" card. "+" adds to whichever view is showing; a new box Pokemon goes to the front of the box.
- Edit: tapping a filled slot opens the draft panel on that Pokemon (fields in `draft-panel.md`). Changes save as they are made.
- Close the panel: tap the dimmed area outside it.
- Remove: the 💀 button (`.delete-mode`) on an open team or box Pokemon kills it; there is no plain delete for a live Pokemon (see `death-box.md`).
- Swap mode: the ⇄ button (`.swap-mode-btn`) on an open team or box Pokemon. The grid flips to the other side (team member → box plus an "Empty Slot"; box Pokemon → team plus an "Empty Slot" while the team has fewer than six). Tapping a Pokemon swaps the two at once and the Pokemon in hand becomes the one just swapped out, for chain swaps. Tapping "Empty Slot" moves the Pokemon across and ends swap mode. ✓ (`.swap-action-btn.confirm`) keeps the swaps; ✕ (`.swap-action-btn.cancel`) undoes every swap since swap mode began.
- Seventh team member: picking a Pokemon from "+" with six on the team puts it in the box and opens swap mode over the team. Tapping a team member swaps them (the replaced member goes to the front of the box); ✓ alone leaves the new Pokemon at the end of the box; ✕ discards it.
- Everything persists across reload.

## How to get to it (user POV)

- The team card at the top of the screen, under the header.
- The round toggle at its top right switches team and box.

## Driving it in the browser

Start from the baseline in `README.md`. Pick a Pokemon by filling the "Search Pokemon..." field (`placeholder/Search Pokemon...`) with its full name and clicking its option (`xpath///div[contains(@class,"n-base-select-option")][normalize-space()="<Name>"]`). Close the panel with a tap on the dimmed area below it (`tab.clickAt(200, 640)`). Read the grid from the `alt` of each `.team-slot` sprite, after the grid transition ends.

- Click "Empty Slot" → the panel shows "Choose Pokemon" and "Search Pokemon...". Pick Charmander → the panel title reads "Charmander"; close it → the team is Charmander.
- "+" (`.add-button`), pick Squirtle, close → the team is Charmander, Squirtle.
- `.mode-toggle` → it shows 📦 and the grid shows one "Empty Slot". "+", pick Pidgey, close → the box is Pidgey. `.mode-toggle` → ⚔️ and the team is back.
- `tab.reload()` → the team is Charmander, Squirtle and the box is Pidgey.
- Tap Charmander → the panel opens on it with ⇄ (`.swap-mode-btn`) and 💀 (`.delete-mode`). Fill the title field (`.wizard-title-input`) with "Charlie", press Tab, close; `tab.reload()`, tap Charmander again → the title field reads "Charlie". Leave the panel open.
- ⇄ (`.swap-mode-btn`) → ✓ and ✕ appear and the grid shows Pidgey and "Empty Slot". Tap Pidgey → the grid shows Charmander and "Empty Slot". ✓ → the team is Pidgey, Squirtle and the box is Charmander; `tab.reload()` → unchanged.
- Tap Squirtle, ⇄, tap Charmander, then ✕ → the team is Pidgey, Squirtle again and the box is Charmander.
- Tap Squirtle, ⇄, tap "Empty Slot" → swap mode ends, the team is Pidgey and the box is Charmander, Squirtle.
- Box view, tap Squirtle, ⇄ → the grid shows Pidgey and "Empty Slot"; tap "Empty Slot" → the team is Pidgey, Squirtle.
- Add Bulbasaur, Pikachu, Rattata and Caterpie with "+" → six team members.
- "+", pick Weedle → the panel closes into swap mode over the six team members. ✕ → the team is unchanged and the box is still Charmander.
- "+", pick Weedle, tap Caterpie, ✓ → Weedle replaces Caterpie on the team and the box is Caterpie, Charmander.
- "+", pick Zubat, ✓ → the team is unchanged; `tab.reload()` → the box is Caterpie, Charmander, Zubat.

## Gotchas

- The ⇄ on the mode toggle while a panel is open sits under the panel overlay: in the browser a click there lands on the overlay, which closes the panel. Use the ⇄ button on the panel (`.swap-mode-btn`).
- The grid and the panel fade in and out. Wait for `.draft-panel` to be hidden before tapping a slot after a pick that opens swap mode, or the click lands on the leaving panel.
- Clicking an option by `text/<Name>` can hit the search field once it holds the full name; use the option XPath above.
- 💀 on a live Pokemon is a kill, not a delete. Deleting is only possible from the death box.
- The new member's default moves are its own types, so the panel shows type icons on the moves button instead of "Moves" right after a pick.
