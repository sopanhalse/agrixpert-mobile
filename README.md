# agrixpert-mobile

AgriXpert Android app (React Native + Expo SDK 58) for farmers and experts, in English and Hindi.

## Run locally

Requires Node 24, pnpm 12, and Android Studio (emulator) or an Android phone. Start agrixpert-api
first (`docker compose up -d && ./gradlew bootRun` in that repo).

```sh
pnpm install
pnpm start        # press "a" for the emulator
```

Log in with any valid Indian mobile number; the OTP is printed in the API log (`[DEV SMS]`).

## Builds

EAS Build profiles in `eas.json`: `development`, `staging` (internal APK) and `production`
(Play Store app bundle). Set each profile's `EXPO_PUBLIC_API_URL` to the value of SSM parameter
`/agrixpert/<env>/api-url` once agrixpert-infra is deployed.

```sh
npx eas-cli@latest build --profile staging --platform android
```

## API contract

`API_VERSION` pins an agrixpert-api release. `pnpm api:sync` downloads its `openapi.yaml` (needs
`gh auth login` with access to agrixpert-api) and regenerates `src/api/schema.d.ts`.
