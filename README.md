# Orbit (Expo Edition)

**Orbit** is a React Native (Expo + TypeScript) mobile application for exploring spaceflight news, saving favourite articles for offline reading, and attaching personal mission notes and photos.

## Features

- **Authentication & Secure Token Storage (`expo-secure-store`)**
  - Sign in via [DummyJSON](https://dummyjson.com/docs/auth) (`POST /auth/login`) with a 1-tap **Fill Demo** helper (`emilys` / `emilyspass`).
  - Simulated registration via `POST /users/add` with `react-hook-form` + `zod` validation.
  - Session JSON (`{ accessToken, refreshToken, user }`) stored exclusively in `expo-secure-store` (iOS Keychain / Android Keystore), never in AsyncStorage.
  - Cold-start session hydration (`GET /auth/me`), automatic `401` token refresh (`POST /auth/refresh`), and offline session preservation.
- **Spaceflight News Feed (`spaceflightnewsapi.net/v4`)**
  - Live aerospace news feed with pull-to-refresh, loading, error+retry, and empty states.
  - Resilient `ArticleImage` with Feather `image` fallback for missing/broken image URLs.
- **Article Details & Offline Snapshot Fallback**
  - `DetailsScreen` accepts `{ articleId: number }` and fetches fresh details (`GET /articles/:id/`).
  - If offline and a saved favourite snapshot exists, renders the offline copy with a `"Showing saved offline copy · Tap to retry"` banner.
  - Opens full source articles in the device browser via `Linking.openURL`.
- **Per-User Favourites, Personal Notes & Photo Attachments**
  - Favourites and notes are keyed by `userId` (`byUserId[userId][articleId]`) in AsyncStorage via `redux-persist`.
  - **Personal Notes**: up to 280 characters with live counter, trimmed non-empty validation, edit/delete, and `Note` badge on Favourites.
  - **Photo Attachments**: `expo-image-picker` (Camera / Gallery modal) with on-demand permission handling (`granted`, `limited`, `denied`, `blocked` → **Open Settings** via `Linking.openSettings()`).
  - **Persistent Storage**: picked photos are copied into `Paths.document/orbit-photos/` via `expo-file-system` (copy-first-delete-later) and cleaned up when un-favouriting.
- **Persisted Dark Mode**
  - `System` / `Light` / `Dark` appearance switcher in `ProfileScreen`, synced with React Navigation theme and `StatusBar`, persisted across restarts.

## Key Decisions

1. **Expo Go Compatibility**: Chose `expo-secure-store` and `@react-native-async-storage/async-storage` over native-only modules (`react-native-mmkv`) so the app runs immediately on a physical phone via **Expo Go** without local Android Studio or Xcode setup.
2. **Split Auth Schemas**: `loginSchema` validates non-empty credentials (so DummyJSON's `emilyspass` works), while `registerSchema` enforces stronger password rules (≥ 8 chars, letter + number, confirmation match).
3. **Blacklisted Auth & API Caches**: `auth`, `authApi`, and `spaceApi` are blacklisted from `redux-persist` so sensitive tokens stay in `expo-secure-store` and API data stays fresh.
4. **Copy-First-Delete-Later for Photos**: When replacing an attached photo, the new file is copied into `Paths.document` before deleting the old file, preventing data loss if a copy fails.

## Getting Started

```bash
# Install dependencies
npm install

# Start Expo dev server (scan QR code with Expo Go)
npx expo start
```

## Verification Commands

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint (eslint-config-expo)
npm test            # Jest unit test suite (jest-expo)
```
