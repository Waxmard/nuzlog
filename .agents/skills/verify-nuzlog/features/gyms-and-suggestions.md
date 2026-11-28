# Gyms and suggestions

The gyms column under the team: one card per type scored against the team, defeating and restoring gyms, pinning a gym to the top, and swap suggestions between team and box.

## Sub-features

- Scores: one card per type (18 with Post-Gen 6 rules, 17 with Pre-Gen 6) with a corner symbol 👍 (prepared), 👎 (vulnerable) or 🫳 (even), labelled `Prepared: <n>` or `Vulnerable: <n>`. Cards sort worst first, then by fewer held berries. An empty team scores every type 0.
- Berries: a team member holding a type-resist berry adds that berry's sprite to the matching card (`.berry-corner`, title `<n> <berry>`).
- Defeat: tapping a card marks it defeated (`.gym-card.defeated`, moved after the undefeated cards of the same score); tapping it again restores it. Persists.
- Pin: dragging a card's "⋮⋮" handle up shows a "📌 Pin to top" strip; dropping there pins the card first (`.gym-card.pinned`). Dragging the pinned card again unpins it; tapping a pinned card defeats it and unpins it. Persists.
- Gyms suggestions: with at least one team member and no panel open, `aria/Swap suggestion` (✦) in the gyms header switches the title to "Suggestions" and each card shows ▲/▼ for how much a Pokemon of that type would help. With a non-empty box and a swap that does not make things worse, a pill `<team sprite> ⇄ <box sprite> <indicator>` appears; tapping it swaps the two and opens swap mode with the team member in hand (✓ keeps, ✕ undoes).
- Panel suggestion: the ✦ button in the draft panel header (`.draft-panel .suggestion-btn`, see `draft-panel.md`) shows a pill for the best swap for that Pokemon, even a worse one (▼); tapping it swaps the same way.
- Title: "Gyms", "Gyms Preview" while a team Pokemon is in the panel, "Suggestions" in suggestion mode.

## How to get to it (user POV)

- The gyms column fills the screen under the team card; scroll down for all types.

## Driving it in the browser

Start from the baseline in `README.md`. Read each card from its type icon `alt` and the `aria-label` of its `.score-corner`.

- On the baseline every card reads "Vulnerable: 0" and the header has no "Swap suggestion".
- Add Charmander to the team (as in `team-and-box.md`) → water, ground and rock read "Vulnerable: 1"; fire and fairy "Prepared: 1"; grass, ice, bug and steel "Prepared: 2".
- Open Charmander, `aria/More details`, select "Passho Berry", `aria/Back`, close → the water card shows one berry (title "1 Passho Berry") and moves after ground and rock.
- Tap the water card (`.gym-card:has(img[alt="water"])`) → it gains `defeated`; `tab.reload()` → still defeated. Tap it again → restored; `tab.reload()` → still restored.
- Touch-drag the normal card's handle (`.gym-card:has(img[alt="normal"]) .drag-handle`) to the top of the viewport (see Gotchas) → normal is first and has the `pinned` class; `tab.reload()` → still pinned. Drag it again → no card is pinned.
- Pin electric the same way, then tap the electric card → it is defeated and no longer pinned. Tap it again to restore it.
- `.mode-toggle`, add Squirtle to the box, `.mode-toggle` back. `aria/Swap suggestion` → the title reads "Suggestions", the cards show ▲/▼ (water, dragon and grass ▲ first when driven) and the header pill reads Charmander ⇄ Squirtle ▲.
- Tap the pill (`.gyms-header .suggestion-inline`) → swap mode with ✓ and ✕; the grid shows Squirtle and "Empty Slot". ✓ → the team is Squirtle and the box is Charmander.
- Tap Squirtle, then ✦ in the panel (`.draft-panel .suggestion-btn`) → the panel pill reads Squirtle ⇄ Charmander ▼. Tap it, wait for the panel to close, ✓ → the team is Charmander; `tab.reload()` → the team is Charmander and the box is Squirtle.

## Gotchas

- Pinning works by touch drag only in the browser. HTML5 `tab.drag` does not start the drag, and Puppeteer's `mouse.dragAndDrop` hung until the cell timed out. Drive it with `tab.run` and `page.touchscreen`: `touchStart` on the handle centre, `touchMove` upward in steps to `y = 20`, `touchEnd`. The drop counts when the touch ends less than 60 px from the top of the viewport.
- Scroll so the gyms column starts near the top before a touch drag, and use a card in the first two rows; a handle below the viewport takes no touch.
- For 400 ms after a touch drag the app ignores taps on cards, so a tap straight after a drag does nothing. Wait for `.gym-card.pinned` and then half a second before tapping.
- An even score shows 🫳 but its label reads "Vulnerable: 0" (read from `GymRow.vue`).
- The gyms header pill only shows when the best swap does not lower the score; the panel pill shows any swap, including ▼.
- The titles fade between "Gyms", "Gyms Preview" and "Suggestions"; wait for the text instead of reading it straight after a click.
