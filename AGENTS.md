# AGENTS.md

This file provides guidance to AI agents when working with code in this repository.

## Build Commands

- `npm run dev` - Start development server (Vite)
- `npm run build` - Production build
- `make ios` - Build, sync, and install a signed Release build on the paired iPhone
- `npm run preview` - Preview production build
- `make verify-up` / `make verify-down` - Start and stop the verification dev server on port 5198 (Supabase off)

## Linting

- `npm run lint` - Check for linting/formatting issues
- `npm run lint:fix` - Auto-fix linting and formatting issues
- `npm run format` - Format all source files
- `npx markdownlint-cli2 '**/*.md'` - Lint markdown files
- `npm run feature-map` - Check the verify feature files against `src`

## Release Process

Uses [Release Please](https://github.com/googleapis/release-please) with [conventional commits](https://www.conventionalcommits.org/) for automated versioning and changelog generation.

- Commit prefixes: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`, `perf:`, `test:`
- Release Please automatically creates a "Release PR" when releasable commits land on `main`
- Merging the Release PR bumps the version in `package.json`, updates `CHANGELOG.md`, and creates a `v*` tag
- Release commits on `main` (changes to `CHANGELOG.md`) upload a TestFlight build via `.github/workflows/deploy-testflight.yml`
- Configuration: `release-please-config.json` and `.release-please-manifest.json`

## Development Guidelines

- Delete unused code completely; don't comment it out or leave fallbacks
- Avoid backwards-compatibility hacks (no `_` prefixed unused vars, no `// removed` comments)
- Keep changes minimal and focused on what's requested
- Prefer editing existing files over creating new abstractions
- Do not run git add, commit, or push commands
- Do not run npm run dev (user will run it themselves); `make verify-up` is the exception: it starts its own server on port 5198 and `make verify-down` stops it
- When editing markdown files, run `npx markdownlint-cli2 <file>` to check for lint errors

## UI verification

- After a task that changed a file listed in the Source map of
  `.agents/skills/verify-nuzlog/features/README.md`, drive the matching
  feature files once: after the last edit, after the normal checks pass, at
  most two feature files, picked by the rule under that table. Follow
  `.agents/skills/verify-nuzlog/SKILL.md` and report the evidence paths and
  what was not driven.
- A task that changed no file in the Source map needs no drive.
- The full sweep runs only when the user asks, normally once at the end of a
  branch.
- When a change moves UI behavior or labels, update the matching feature file
  in the same change, before driving it.
- A new component needs a Source map row; `npm run feature-map` fails without
  one.

## Architecture

This is a Vue 3 app shipped as the Nuzlog iPhone app via Capacitor. It calculates Pokemon team weaknesses against gym types. It uses Vite as the build tool and Naive UI as the component library.

State, scoring, data files, component hierarchy, services, and utilities are
documented in [docs/developer-guide.md](docs/developer-guide.md#architecture-overview).

### iOS Shell

- `capacitor.config.json` - Capacitor config (`com.maxwellward.nuzlog`, web assets from `dist/`)
- `ios/` - Generated Xcode project (Swift Package Manager); run `npx cap sync ios` after a web build
- `make ios` - Local build and install on the paired iPhone (`IOS_DEVICE`, default "Gengar Phone")
- `.github/workflows/deploy-testflight.yml` and `scripts/build-ios-testflight.sh` - TestFlight upload
- Pokemon and item sprites are bundled into `public/sprites/` at build time by `scripts/download-sprites.mjs`
