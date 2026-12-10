# Orbit (Expo Edition)

**Orbit** is a React Native (Expo + TypeScript) mobile application for exploring spaceflight news, saving favourite articles for offline reading, and attaching personal mission notes and photos.

## Features

- **Authentication & Secure Token Storage (`expo-secure-store`)**
  - Sign in via [DummyJSON](https://dummyjson.com/docs/auth) (`POST /auth/login`) with a 1-tap **Fill Demo** helper (`emilys` / `emilyspass`).
  - Simulated registration via `POST /users/add` with `react-hook-form` + `zod` validation.
  - Session JSON (`{ accessToken, refreshToken, user }`) stored exclusively in `expo-secure-store` (iOS Keychain / Android Keystore), never in AsyncStorage.
  - Cold-start session hydration (`GET /auth/me`), automatic `401` token refresh (`POST /auth/refresh`), and offline session preservation.
- **Spaceflight Discovery (`spaceflightnewsapi.net/v4`)**
  - Segmented feed switcher for **Articles**, **Blogs**, and **Reports** (`/v4/articles/`, `/v4/blogs/`, `/v4/reports/`).
  - Debounced search, publisher filter chips (`SpaceNews`, `NASA`, `NASASpaceflight`, `ESA`, `Spaceflight Now`), infinite scroll pagination, skeleton loading, and floating scroll-to-top button.
  - Relative timestamps (`3h ago`, `Yesterday`) and read tracking that subtly dims read headlines.
  - Resilient `ArticleImage` with Feather `image` fallback for missing/broken image URLs.
- **Article Details, Share & Offline Snapshot Fallback**
  - `DetailsScreen` accepts `{ articleId, feedType }` and fetches fresh details, showing linked `launches` and `events` mission tags.
  - If offline and a saved favourite snapshot exists, renders the offline copy with a `"Showing saved offline copy · Tap to retry"` banner.
  - Native `Share.share` action (including your personal note when saved) and `Linking.openURL` to read the full source article.
- **Per-User Mission Logbook (Favourites, Notes, Tags & Photos)**
  - Favourites, notes, mission tags (`Artemis`, `Starship`, `Mars`, `ISS`, `Read Later`), and read history are keyed by `userId` in AsyncStorage via `redux-persist`.
  - Search saved headlines/notes, sort (`Recently Saved`, `Published Date`, `Title A–Z`), and filter (`All`, `With Notes`, `With Photos`, `Unread`, or by tag).
  - **Personal Notes**: up to 280 characters with live counter, trimmed non-empty validation, edit/delete, and inline preview on Favourites.
  - **Photo Attachments**: `expo-image-picker` (Camera / Gallery modal) with on-demand permission handling (`granted`, `limited`, `denied`, `blocked` → **Open Settings** via `Linking.openSettings()`), full-screen lightbox preview, and persistent storage in `Paths.document/orbit-photos/` (copy-first-delete-later).
- **Profile, Theme & Storage**
  - **Explorer Stats** (Saved, Notes, Photos, Read), **Appearance** (`System` / `Light` / `Dark`), **Reader Text Size** (`Compact` / `Default` / `Large`), **Photo Storage** manager with orphaned-file cleanup, and subtle `expo-haptics` feedback.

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
