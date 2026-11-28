# Draft panel

The panel that adds or edits one Pokemon: species search, nickname, ability and item, move types and special move, Tera type, sprite variant, evolution and Mega forms, and catch location. Every change saves as it is made.

## Sub-features

- Species search: "Search Pokemon..." autocomplete (up to 20 matches, substring, case-insensitive). With no species the panel title is "Choose Pokemon". Picking a species saves the Pokemon and sets its move types to its own types.
- Nickname: the panel title is a text field showing the nickname, or the species name as a placeholder. It saves on blur; the species name or an empty field clears it.
- Details: 🔧 `aria/More details` opens `<name>'s Details` with an "Ability" autocomplete ("Search ability...") and an "Item" grid: a type-resist berry for each type the Pokemon is weak to, plus "Nevermelt Ice" and "Air Balloon". Tapping a selected item clears it.
- Move types: the moves button under the panel (`.moves-btn`, "Moves" or up to four type icons) opens `<name>'s Move Types`, a grid of type buttons that toggle (no limit). `aria/Special moves` opens a "Special move..." autocomplete ("Flying Press", "Freeze-Dry"); the chosen move shows as a badge with ✕.
- Tera type (only after "Enable Tera Types" in Options): `aria/Tera Type` at the bottom of the preview opens `<name>'s Tera Type`; one type at a time. A new Pokemon defaults to its first type.
- Sprite variant: `aria/Switch sprite variant` cycles default → shiny (→ female → shiny female when a female sprite exists) and the button turns active.
- Evolution: ⬆ (`.evolve-btn`) evolves straight away when there is one option; with several (branching evolutions or two Mega forms) it shows sprite pills (`.evolve-option-pill`). A Mega form changes the types and hides ⬆.
- Catch location: the "Location" field at the bottom right of the preview (solo mode); saves on input. Soul Link mode uses a "Catch Location" view instead (see `soul-link.md`).
- `aria/Back` returns from any sub-view to the overview.
- While a team Pokemon is in the panel, the gyms column title reads "Gyms Preview" and the scores include the draft.

## How to get to it (user POV)

- "+" or "Empty Slot" opens it empty; tapping a team or box Pokemon opens it on that Pokemon.
- A tap on the dimmed area outside closes it.

## Driving it in the browser

Start from the baseline in `README.md`. Pick options with the XPath from `team-and-box.md`.

- `aria/Options`, `aria/Enable Tera Types`, close the dialog. "+" (`.add-button`) → the panel title reads "Choose Pokemon" and the gyms title reads "Gyms".
- Type "charm" into "Search Pokemon..." → the options are Charmander and Charmeleon. Pick Charmeleon → the title field shows "Charmeleon" as its placeholder and the gyms title reads "Gyms Preview".
- Fill the title field (`.wizard-title-input`) with "Blaze" and press Tab → the field reads "Blaze".
- `aria/More details` → "Blaze's Details". Type "Levit" into "Search ability..." and pick Levitate. The Item grid lists "Passho Berry", "Charti Berry", "Nevermelt Ice", "Air Balloon"; click "Air Balloon" (`.berry-type-option[title="Air Balloon"]`) → it gains the `selected` class. `aria/Back` → the overview.
- `.moves-btn` → "Blaze's Move Types" with Fire selected. Click Water (`.move-type-option[title="Water"]`) → it is selected too. `aria/Special moves`, type "Fly", pick Flying Press → the badge reads "Flying Press". `aria/Back`.
- `aria/Tera Type` → "Blaze's Tera Type" with Fire selected; click Grass → Grass is selected. `aria/Back` → the Tera button shows the Grass icon.
- `aria/Switch sprite variant` → the button gains the `active` class and the sprite switches to the shiny image.
- ⬆ (`.evolve-btn`) → after the animation the search field reads "Charizard", the nickname stays "Blaze" and the types read Fire, Flying.
- ⬆ again → two pills, Charizard-mega-x and Charizard-mega-y. Click Charizard-mega-x → the types read Fire, Dragon and ⬆ is gone.
- Fill "Location" (`placeholder/Location`) with "Route 4" and press Tab.
- Close the panel → the team slot shows the shiny Mega Charizard X sprite with Fire and Water move icons and the badges "Flying Press" and "Levitate".
- `tab.reload()`, tap the slot → nickname "Blaze", types Fire, Dragon, Location "Route 4", Tera Grass, variant active, no ⬆; `aria/More details` shows Levitate and Air Balloon selected.

## Gotchas

- The species autocomplete opens on focus, but "Special move..." and "Search ability..." show options only after typing.
- `aria/Tera Type` does not exist until Tera types are enabled for the run.
- "Swap suggestion" (✦ in the panel header) appears only while editing a Pokemon whose other side (box for a team member, team for a box Pokemon) is not empty; it is covered in `gyms-and-suggestions.md`. With a box Pokemon open, the gyms header shows a second "Swap suggestion" (read from source), so drive that one from `tab.observe()`.
- Evolving and Mega evolving run a 1.2 s animation; wait for ⬆ to be enabled (or gone) before the next step.
- Female variants join the cycle only when `raw.githubusercontent.com` serves a female sprite for that species (read from source); the drive checks only the first step, default to shiny.
- The gyms title switches with a fade; read it after the fade ends.
