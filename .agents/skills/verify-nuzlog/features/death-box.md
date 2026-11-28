# Death box

Fainted Pokemon: killing a team or box Pokemon, the death box view, adding straight to it, reviving into the box, and deleting for good.

## Sub-features

- Kill: 💀 (`.delete-mode`) on an open team or box Pokemon moves it to the front of the death box and switches the grid to the death box (the mode toggle shows 💀).
- Death box view: `aria/View Death Box` in the "Solo Run" dialog (and in the "Soul Link" dialog in Soul Link mode). An empty death box shows no slot. The mode toggle (💀) leaves it for the box view.
- Add to the death box: "+" while the death box shows adds the picked Pokemon straight to it.
- Dead Pokemon panel: tapping a dead Pokemon opens the draft panel with 💓 (`.revive-mode`) and 🗑 (`.delete-mode`), the moves button centred, and no ⇄.
- Revive: 💓 moves the Pokemon to the front of the box and switches to the box view.
- Delete: 🗑 removes the Pokemon for good and closes the panel; the death box stays open.
- Everything persists across reload.

## How to get to it (user POV)

- ⚔️ in the header (Solo Run), then "View Death Box".
- Killing a Pokemon opens the death box on its own.

## Driving it in the browser

Start from the baseline in `README.md`. Add Pokemon as in `team-and-box.md`.

- Add Charmander and Squirtle to the team. Tap Charmander → the panel shows 💀 (`.delete-mode`). Click it → the panel closes, the mode toggle shows 💀 and the grid is Charmander.
- `.mode-toggle` → it shows 📦 and the box shows "Empty Slot". `.mode-toggle` → the team is Squirtle.
- `tab.reload()`, `aria/Solo Run`, `aria/View Death Box` → the dialog closes and the death box is Charmander.
- Tap Charmander → the panel shows 💓 (`.revive-mode`) and 🗑 (`.delete-mode`) and no ⇄. Click 💓 → the mode toggle shows 📦 and the box is Charmander.
- Tap Charmander in the box, click 💀 → the death box is Charmander again.
- "+" (`.add-button`), pick Pidgey, close → the death box is Pidgey, Charmander.
- Tap Pidgey, click 🗑 → the panel closes and the death box is Charmander.
- `tab.reload()` → the team is Squirtle and the box is empty; `aria/Solo Run`, `aria/View Death Box` → the death box is Charmander.

## Gotchas

- 💀 and 🗑 are the same button (`.delete-mode`); its icon and action depend on whether the Pokemon is dead. Check the icon before clicking.
- Nothing asks for confirmation: kill, revive and delete act at once.
- Reload always opens the team view, not the death box.
- Soul Link kills and the linked pair rule are covered in `soul-link.md`.
