# agrixpert-mobile — working rules

Expo app for AgriXpert (Farmer and Expert roles; English, Hindi and Marathi). Spec and decisions:
agrixpert-docs. Backend: agrixpert-api. Read [AGENTS.md](AGENTS.md) for Expo specifics.

## Expo SDK 58

Expo changes every SDK. Before using an Expo/React Native API, check the SDK 58 docs
(https://docs.expo.dev/versions/v58.0.0/). Install native packages with `npx expo install`.
Routes live in `src/app/`.

## API contract

- The app talks to the API version pinned in `API_VERSION` (a release tag of agrixpert-api).
  `openapi/openapi.yaml` is that release's contract; `src/api/schema.d.ts` is generated from it.
- To use a new endpoint: release it in agrixpert-api (`api-vX.Y.Z`), update `API_VERSION`, run
  `pnpm api:sync`, and commit all three files together. Never edit `schema.d.ts` by hand.
- Call the API through `call()` in `src/lib/api.ts` (adds the token, refreshes it once on 401).

## Rules

- Every user-facing string goes through i18n: `src/i18n/locales/` (`en.json`, `hi.json`, `mr.json`).
  `pnpm test` fails if a key is missing in any language. API error codes map to `errors.<CODE>`.
- Usability for low-literacy users (spec section 6): large tap targets (`BigButton`), icons,
  minimal typing, simple words.
- Target devices: Android 7.0+, performance baseline a 2 GB RAM Android 10–11 phone.
- Never show expert contact details; never generate pesticide or chemical recommendations.
- Before calling work done: `pnpm typecheck && pnpm test && pnpm doctor`.
- Work one module at a time. When finished, summarize what exists, what is mocked and what questions remain.

## Commands

```sh
pnpm install
pnpm start                 # Expo dev server; press "a" for the Android emulator
pnpm api:sync              # fetch the contract for API_VERSION and regenerate the client
```

Local API: run agrixpert-api on :8080. The emulator reaches it at 10.0.2.2; on a phone set
`EXPO_PUBLIC_API_URL=http://<PC-LAN-IP>:8080`.
