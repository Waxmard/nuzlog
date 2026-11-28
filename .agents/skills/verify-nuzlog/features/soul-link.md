# Soul Link

Two-player Soul Link runs on one device: starting one, naming and switching between the two players' boards, linking catches by location, and the linked kill, revive and delete rules.

## Sub-features

- New run: `aria/New Soul Link Run` in the "Soul Link" dialog starts a local Soul Link run with players "Player 1" and "Player 2", viewing Player 1. The solo run stays in "Switch Run" (see `runs.md`).
- Player name: in Soul Link mode the header field is `aria/Viewed Soul Link player name`; it saves on blur.
- Boards: each player has a team, box, death box and gyms. The "Soul Link" dialog lists "View Death Box", `View <other player>` and "New Soul Link Run"; `View <other player>` switches the board and the header.
- Catch location: in Soul Link mode the "Location" control is a button (`.preview-location-trigger`) that opens "Catch Location": an "Enter location..." autocomplete offering the other player's unlinked locations, and a preview of the partner caught there or a broken link with "Not Yet Linked".
- Linked pair: two Pokemon with the same location on the two boards are paired; each slot shows the partner's sprite in its corner (`.partner-sprite`).
- Kill: 💀 on one of a pair kills both. Revive: 💓 on one revives both into their boxes.
- Delete: 🗑 on a dead Pokemon that has a partner opens "Delete Linked Pair" ("This linked Pokemon and its partner will both be deleted."); `aria/Delete Both` deletes both.
- Reset Team & Box and Reset Gyms in Options act on the viewed player only (read from source).
- Reload restores Soul Link mode, both boards and the last viewed player. The Soul Link run shows in a solo run's "Switch Run" list as `<player> & <player>`.
- Invite code, joining a partner's run, "Leave This Run" and realtime sync with a partner's phone (needs Supabase).

## How to get to it (user POV)

- 🔗 Soul Link in the header, then "New Soul Link Run".
- The same 🔗 dialog switches between the two players.

## Driving it in the browser

Start from the baseline in `README.md`. Add Pokemon as in `team-and-box.md`. Click `View <player>` with `text/View <player>`.

- `aria/Soul Link`, `aria/New Soul Link Run` → the header field `aria/Viewed Soul Link player name` reads "Player 1". `aria/Soul Link` → the dialog lists "View Death Box", "View Player 2" and "New Soul Link Run"; close it.
- Fill the player name with "Ash" and press Tab.
- "+", pick Charmander. The location button reads "Location"; click it → "Catch Location" with "Enter location..." and "Not Yet Linked". Type "Route 1", `aria/Back` → the button reads "Route 1". Close → the team is Charmander with no partner sprite.
- `aria/Soul Link`, "View Player 2" → the header reads "Player 2" and the team shows "Empty Slot".
- "+", pick Squirtle, open the location button, type "Rou" and pick the "Route 1" option, `aria/Back`, close → the Squirtle slot shows a Charmander partner sprite. Reopen Squirtle and its location → the preview shows Charmander and "Route 1".
- `aria/Soul Link`, "View Ash" → the Charmander slot shows a Squirtle partner sprite.
- Tap Charmander, 💀 (`.delete-mode`) → Ash's death box is Charmander. "View Player 2" → the team is empty; `aria/View Death Box` → the death box is Squirtle.
- Tap Squirtle, 💓 (`.revive-mode`) → Player 2's box is Squirtle. "View Ash", `.mode-toggle` → Ash's box is Charmander.
- Tap Charmander, 💀, then tap Charmander in the death box → the button shows 🗑. Click it → the "Delete Linked Pair" dialog. `aria/Delete Both` → Ash's death box is empty; Player 2's box and death box are empty too.
- `tab.reload()` → still Soul Link mode, viewing the last viewed player; "View Ash" works, so the name persisted.
- `aria/Options` → "Switch Run" lists `aria/Weakness Calculator` (the solo run). Click it → solo mode (`aria/Solo run name`); `aria/Options` lists "Ash & Player 2" under "Switch Run". `tab.reload()` → still solo. Click "Ash & Player 2" (from `tab.observe()`) → Soul Link mode viewing Ash.

## Gotchas

- Right after picking a partner's location in "Catch Location", the preview still showed "Not Yet Linked"; the pair was made (both slots showed partner sprites) and reopening the location view showed the partner. The draft does not pick up the new pair until it is reopened (see `confirmSoulLinkMemberUpdate` in `useSoulLinkHandlers.js`), so prove pairing from the slot sprites.
- "Enter location..." shows options only after typing.
- `View <player>` and the Soul Link run's "Switch Run" label hold player names, so they are clicked by text or from `tab.observe()`, never by an `aria/` selector.
- The linked delete dialog appears only for dead Pokemon; 💀 on a live paired Pokemon kills both without asking.
- With Supabase off, a new Soul Link run creates no session, so the "Soul Link" dialog never shows an invite code.
