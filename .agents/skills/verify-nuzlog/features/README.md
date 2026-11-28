# Nuzlog feature map

A user-facing sitemap of the app: what each feature is, how a user reaches it, how to drive it in the browser, and the end state that proves it works. `../SKILL.md` covers launching, evidence and cleanup; this directory says what to drive.

## Baseline

Every feature file starts from this state unless it says otherwise:

- `make verify-up` has run and the tab from `../SKILL.md` is open.
- Storage is empty. Reset it from a page that does not load the app, then load the app:

  ```js
  await tab.goto(`${url}/favicon.png`);
  await tab.evaluate(async () => {
    localStorage.clear();
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('pokemon-team-calculator');
      request.onsuccess = resolve;
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('database is still open'));
    });
  });
  await tab.goto(`${url}/`);
  ```

- The page shows one "Empty Slot" card and the "Gyms" column, in solo mode.

The reset runs only before a file's first journey, never in the middle of one. A journey that needs more than this (a team member, a boxed Pokemon, a second run) says how to create it through the UI.

## Proof and skip reporting

- Evidence goes in `.verify/evidence/<YYYYMMDD-HHMMSS>-<feature>/`.
- Take numbered screenshots `NN-<step>.png` of both the action and the resulting state.
- Run a `tab.reload()` round-trip for anything that must persist, and screenshot the state after it.
- "It opens" is not proof: reach the end state the bullet names.
- Report the sub-features driven, the evidence paths, and what was not driven, each unreached path by name with its prerequisite. Never weaken a journey to make it pass.

## Selector convention

- `` `aria/<label>` `` is written only for a label that appears verbatim in `src` as a whole string literal or element text. `` `#<id>` `` is written only for an `id="…"` that appears verbatim in `src`. `npm run feature-map` fails otherwise.
- Icon-only buttons, labels that hold a name or a score (`View <player>`, "Prepared: 2"), and labels that appear more than once on one screen are never written in those two forms. Describe them in words (icon and CSS class) and drive them from `tab.observe()`.
- Wait on text or a selector appearing. No fixed sleeps.

## Full sweep order

Only on request ("verify everything", "audit the verify skill"), normally once at the end of a branch. Run the index top to bottom. Each file resets to the baseline first.

## Index

- [shell-and-options](shell-and-options.md): header buttons, run name, Options dialog, ruleset and Tera toggles, resets, what the browser cannot reach
- [team-and-box](team-and-box.md): adding to team and box, the team/box toggle, editing, deleting, swapping between team and box
- [draft-panel](draft-panel.md): Pokemon search, nickname, ability, item, moves, special move, Tera type, sprite variant, evolution, catch location
- [gyms-and-suggestions](gyms-and-suggestions.md): gym scores, defeating and restoring a gym, pinning, swap suggestions
- [death-box](death-box.md): killing a Pokemon, the death box view, reviving, deleting
- [runs](runs.md): new solo run, switching runs, deleting a run, run mode restored on reload
- [soul-link](soul-link.md): local Soul Link run, viewing the other player, player names, paired catches, linked delete

## Source map

Which feature files to drive when a source file changes. A changed file with no row needs no drive. `npm run feature-map` fails when `src/App.vue` or a file in `src/components/` has no row, when a row's path does not exist, or when a row names a feature file that does not exist.

| Source | Feature files |
|---|---|
| `src/App.vue` | `shell-and-options.md`, `runs.md`, `soul-link.md` |
| `src/components/AppHeader.vue` | `shell-and-options.md` |
| `src/components/DialogActionSection.vue` | `shell-and-options.md` |
| `src/components/DialogShell.vue` | `shell-and-options.md` |
| `src/components/DraftPanel.vue` | `draft-panel.md` |
| `src/components/GymColumn.vue` | `gyms-and-suggestions.md` |
| `src/components/GymColumns.vue` | `gyms-and-suggestions.md` |
| `src/components/GymRow.vue` | `gyms-and-suggestions.md` |
| `src/components/PokemonPreview.vue` | `draft-panel.md` |
| `src/components/SessionDialog.vue` | `death-box.md`, `runs.md`, `soul-link.md` |
| `src/components/SoulLinkPlayerView.vue` | `soul-link.md` |
| `src/components/SpriteImg.vue` | `team-and-box.md` |
| `src/components/SuggestionPill.vue` | `gyms-and-suggestions.md` |
| `src/components/TeamSection.vue` | `team-and-box.md`, `death-box.md` |
| `src/components/TeamSlot.vue` | `team-and-box.md` |
| `src/composables/useDraftAction.js` | `draft-panel.md` |
| `src/composables/useRunModeStore.js` | `runs.md` |
| `src/composables/useRunOrchestration.js` | `runs.md` |
| `src/composables/useSoloDraftHandlers.js` | `team-and-box.md` |
| `src/composables/useSoloRunManager.js` | `runs.md` |
| `src/composables/useSoulLinkHandlers.js` | `soul-link.md` |

Picking what to drive after a change:

1. List the files the task changed that have a row.
2. Count, per feature file, how many of those rows name it.
3. Drive the two feature files with the highest count; break ties by their order in the Index. Report every other matching feature file as not driven.

## Entry contract

Every feature file has:

- an H1 and a one-line summary;
- exactly four H2s in this order: `## Sub-features`, `## How to get to it (user POV)`, `## Driving it in the browser`, `## Gotchas`;
- drive bullets of the form `action → observable end state`;
- behavior-level wording short enough to run without reading source, with quoted wording copied from the source;
- every sub-feature that needs Supabase marked "(needs Supabase)" in `## Sub-features` and left out of the drive bullets.

`## Gotchas` holds only known limits and facts read from source or seen while driving, never guesses.
