# Developer Guide

## Prerequisites

- Node.js 24+
- npm 11.10+

## Getting Started

```bash
npm install
npm run dev
```

The dev server runs at `http://localhost:4173`.

The npm configuration rejects incompatible package engines and delays new package
releases for seven days.

### Testing on iPhone

With a paired, unlocked iPhone and Xcode installed:

```bash
make ios
```

This builds the web app, syncs it into `ios/`, installs a signed Release build,
and launches it. Set `IOS_DEVICE` to use a different paired device. See
[Deployment](deployment.md) for details.

To try the app in the iOS Simulator without signing:

```bash
npm run build
npx cap sync ios
xcrun xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug \
  -destination 'generic/platform=iOS Simulator' -derivedDataPath ios/DerivedData build
```

Or open `ios/App/App.xcodeproj` in Xcode and run the `App` scheme.

## Project Structure

```text
src/
├── components/     # Vue components
├── composables/    # Shared state (useRunStore, useSoulLinkStore, etc.)
├── data/           # Pokemon, types, abilities data
├── services/       # Supabase client, repositories
├── utils/          # Scoring, Soul Link model/pairing
├── theme/          # Naive UI theming
└── styles/         # Global CSS

public/
├── sprites/        # Pokemon and item sprites (downloaded at build time)
└── types/          # Type icons

ios/                # Capacitor iOS project (Xcode)
capacitor.config.json
Makefile            # `make ios` local install

docs/               # Documentation
```

## Available Scripts

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Start development server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Check for linting issues (Biome) |
| `npm run lint:fix` | Auto-fix linting issues |
| `npm run format` | Format all source files |
| `npm run format:check` | Check source formatting |
| `npm run check` | Check lint, formatting, and imports |
| `npm run check:fix` | Fix lint, formatting, and imports |
| `npm run ci` | Run the same checks and coverage tests as CI |
| `npm run test` | Run unit tests (Vitest) |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage |

Upgrade `vitest` and `@vitest/coverage-v8` together to the same version; coverage
requires matching peers.

## Architecture Overview

### State Management

The app uses Vue composables with module-level refs (singleton pattern). State
is shared across all components that import the composable.

#### useRunStore.js (Solo Mode)

Handles solo run state and IndexedDB persistence:

- `team` - Active Pokemon team (up to 6)
- `box` - Reserve Pokemon storage
- `dead` - Death box (fainted Pokemon)
- `defeatedGyms` - List of defeated gym types
- `pinnedGym` - Currently pinned gym type
- `generationRules` - Active ruleset (Pre-Gen 6 or Post-Gen 6)

#### useSoulLinkStore.js (Soul Link Mode)

Full state management for two-player Soul Link runs:

- Player rosters (team + box + dead per player), gym progress, player names
- Supabase sync: `createSession`, `joinSession`, `pushState`, `pullState`
- Realtime subscription for instant partner updates
- Local persistence via IndexedDB snapshots

#### useRunModeStore.js

Persists the selected run mode (`solo` or `soul-link`) across sessions via
localStorage.

#### useDraftAction.js

Manages the draft/editing state for adding or modifying Pokemon:

- Tracks current edit operation (add to team, add to box, edit, swap)
- Holds temporary Pokemon configuration (pokemon, ability, berry, moves,
  specialMove)

#### Other Composables

- `useSoloRunManager.js` / `useSoulLinkRunManager.js` - Run index/registry
  (switch, create, delete, rename runs)
- `useSoloSync.js` / `useSessionSync.js` - Supabase sync for solo and Soul
  Link modes
- `useSoulLinkHandlers.js` - Event handlers for Soul Link operations
- `useRunOrchestration.js` - Run/session orchestration, dialogs and startup
- `useSoloDraftHandlers.js` - Solo draft, swap and gym scoring handlers
- `createRunIndexManager.js` - Shared factory for run index management

### Services

#### supabaseClient.js

Shared Supabase client. Exports `null` when env vars are missing (graceful
degradation for local-only mode).

#### supabaseRepository.js

Data access layer for the `sessions` table:

- `createSession` / `fetchSessionById` / `fetchSessionByInviteCode`
- `pushSessionState` (optimistic concurrency via version column)
- `deleteSession`
- `subscribeToSession` (Supabase Realtime)

#### localRunRepository.js

IndexedDB persistence for both solo and Soul Link data.

### Core Type Calculation

`src/utils/typeCalc.js` contains the scoring algorithm:

- `calculateScore(gymType, team)` - Main scoring function
- `getDefensiveMultiplier()` - Type effectiveness calculation
- `applyAbilityDefense()` - Ability modifier application
- `hasEffectiveMove()` - Offensive coverage check
- `calculateBerryTiebreaker()` - Tiebreaker for equal scores
- `findBestSwap()` - Best swap candidate from a pool (prioritizes pinned gym)
- `findGlobalBestSwap()` - Best single team/box swap (prioritizes pinned gym)
- `calculateTypeSuggestionScore()` - Per-type improvement score (prioritizes pinned gym)

See [How It Works](how-it-works.md) for algorithm details.

### Data Files

| File | Contents |
| ---- | -------- |
| `src/data/types.js` | Type chart, colors, and icons |
| `src/data/pokemon.js` | Pokemon definitions with types and evolution chains |
| `src/data/abilities.js` | Ability effects (immunities, resistances, etc.) |
| `src/data/berries.js` | Type-reducing berries |
| `src/data/specialMoves.js` | Moves with unique type mechanics |
| `src/data/megaEvolutions.js` | Mega evolution forms with types and sprite IDs |

### Key Utilities

| File | Contents |
| ---- | -------- |
| `src/utils/pokemon.js` | Pokemon data helpers (sprite URLs, member building) |
| `src/utils/generationRules.js` | Ruleset sanitization |
| `src/utils/runSnapshot.js` | Run state serialization/deserialization |
| `src/utils/soulLinkModel.js` | Soul Link state building and merging |
| `src/utils/soulLinkPairing.js` | Linked Pokemon pairing logic |

### Component Hierarchy

```text
App.vue
├── AppHeader.vue                # Header with title and action buttons
├── TeamSection.vue              # Team and box display with DraftPanel (solo mode)
│   ├── TeamSlot.vue             # Individual Pokemon slot
│   └── DraftPanel.vue           # Multi-step wizard for adding/editing
│       └── PokemonPreview.vue   # Pokemon preview with sprites and evolution animation
├── GymColumns.vue               # Gym type weakness columns (includes inline swap preview)
│   └── GymColumn.vue            # Individual gym type with score
│       └── GymRow.vue           # Single gym entry
├── SoulLinkPlayerView.vue       # Player view (TeamSection + GymColumns)
├── SessionDialog.vue            # Session management (used for both Solo and Soul Link)
├── DialogActionSection.vue      # Dialog section container
└── SpriteImg.vue                # Sprite image with caching
```

## Code Style

Biome enforces style (see `biome.json`); run `npm run lint:fix`.
