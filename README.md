# food-delivery-app
food delivery app

## Install and run

```sh
npm install
cp .env.example .env
npx expo start
```

Expo Go supports the JavaScript screens; SecureStore and native permissions may require a development build.

## EAS builds

Install and configure EAS CLI (`npm install -g eas-cli`, `eas login`, `eas build:configure`). Preview Android APK: `eas build --platform android --profile preview`. iOS TestFlight-ready build: `eas build --platform ios --profile production` followed by `eas submit --platform ios --profile production` (requires Apple credentials).

## Environment variables

- `EXPO_PUBLIC_API_BASE_URL`: backend API base URL.
- `EXPO_PUBLIC_WS_BASE_URL`: WebSocket base URL for tracking.
- `EXPO_PUBLIC_USE_MOCK`: enable bundled mock data for local development.
- `EAS_PROJECT_ID`: EAS project UUID.

Never commit secrets or production credentials.
