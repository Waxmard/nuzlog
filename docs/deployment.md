# Deployment

Nuzlog ships as an iPhone app: the Vue build in `dist/` is loaded by a
[Capacitor](https://capacitorjs.com/) iOS shell (`capacitor.config.json`,
bundle ID `com.maxwellward.nuzlog`). There is no web deployment.

## Local Install

Prerequisites:

- Xcode with an Apple Development team signed in (team `48TY2FP59S` is set in
  the Xcode project)
- An iPhone paired with the Mac and unlocked
- `.env.local` with the Supabase variables (see
  [Supabase Setup](#supabase-setup-soul-link-and-solo-sync))

Run:

```bash
make ios
```

This builds the web app, runs `npx cap sync ios`, builds a signed Release
build with `xcodebuild`, then installs and launches it on the device. The
device defaults to "Gengar Phone"; override it with
`make ios IOS_DEVICE="My iPhone"`.

## TestFlight

`.github/workflows/deploy-testflight.yml` archives the app with
`scripts/build-ios-testflight.sh` and uploads it to TestFlight. It runs when a
commit that changes `CHANGELOG.md` lands on `main` (a merged Release Please PR)
and can also be started manually with "Run workflow" from the Actions tab.

One-time setup:

1. Create the Nuzlog app in App Store Connect with bundle ID
   `com.maxwellward.nuzlog`.
2. Add a `preview` environment to the GitHub repository with these secrets:

| Secret | Purpose |
| ------ | ------- |
| `ASC_KEY_ID` | App Store Connect API key ID |
| `ASC_ISSUER_ID` | App Store Connect issuer ID |
| `ASC_PRIVATE_KEY` | App Store Connect API private key |
| `APPLE_CERTIFICATE_P12_BASE64` | Distribution certificate (base64 `.p12`) |
| `APPLE_CERTIFICATE_PASSWORD` | Password for the distribution certificate |
| `APPLE_DEVELOPMENT_CERTIFICATE_P12_BASE64` | Development certificate (base64 `.p12`) |
| `APPLE_DEVELOPMENT_CERTIFICATE_PASSWORD` | Password for the development certificate |
| `VITE_SUPABASE_URL` | Supabase project URL, baked into the build |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key, baked into the build |

The build number is `<run number>.<run attempt>` of the workflow run.

## Offline Strategy

The app works offline because the primary use case is checking team matchups
while playing Pokemon on a handheld device.

### Bundled Assets

The web build, the default Pokemon sprites, and the berry and item sprites
ship inside the app. HD, shiny, female, and Mega HD artwork still loads from
the PokeAPI sprites repository, so those images need a network the first time.
`scripts/download-sprites.mjs` (run by the `prebuild` npm
script) downloads Pokemon sprites from the PokeAPI sprites repository into
`public/sprites/` and berry and item sprites into `public/sprites/items/`.
Files already present are skipped. Vite copies them into `dist/`, and
`npx cap sync ios` copies `dist/` into the app.

### IndexedDB Persistence

User data is stored in IndexedDB (`pokemon-team-calculator` database) inside
the app's WKWebView:

- Team composition
- Box (reserve Pokemon)
- Dead (fainted Pokemon / death box)
- Defeated gyms
- Pinned gym
- Generation rules
- Soul Link snapshot (full state for Soul Link runs)

This data persists across launches. Deleting the app deletes it, so use cloud
backup (invite codes) for runs you want to keep.

## Supabase Setup (Soul Link and Solo Sync)

Soul Link mode and Solo cloud backup both require a Supabase project for
online sync.

### Environment Variables

Copy `.env.example` to `.env.local` for local builds. TestFlight builds read
the same values from the `preview` environment secrets.

```text
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Without these, the app runs in local-only mode with no sync features.

### Database Setup

Run this SQL in the Supabase Dashboard SQL Editor:

```sql
create table if not exists public.sessions (
  id uuid primary key,
  invite_code text not null unique,
  state jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

### Enable Realtime

In the Supabase Dashboard, go to Database > Replication and enable the
`sessions` table for the `supabase_realtime` publication. This enables
instant partner updates via WebSocket.
