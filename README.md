# Orbit (Expo Edition)

**Orbit** is a React Native (Expo + TypeScript) mobile application for exploring spaceflight news, saving favourite articles for offline reading, and attaching personal mission notes and photos.

---

## Screenshots

> Add your 5 screenshots to `docs/screenshots/` with the filenames below and they will render automatically on GitHub.

| Login | Home (Explore) | Article Details |
| :---: | :---: | :---: |
| ![Login](docs/screenshots/01-login.jpg
) | ![Home](docs/screenshots/02-home.jpg) | ![Details](docs/screenshots/03-details.jpg) |

| Favourites | Twist: Notes & Photo Attachment |
| :---: | :---: |
| ![Favourites](docs/screenshots/04-favourites.jpg) | ![Twist](docs/screenshots/05-twist-notes-photo.jpg) |

---

## Features

- **Authentication & Secure Token Storage (`expo-secure-store`)**
  - Sign in via [DummyJSON](https://dummyjson.com/docs/auth) (`POST /auth/login`) with a 1-tap **Use demo account** helper (`emilys` / `emilyspass`).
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
- **Profile, Settings & Dark Mode**
  - **Profile**: User card with corner edit button, **Explorer Stats** (`Saved | Notes | Photos | Read`), **Settings** navigation, and **Log Out**.
  - **Settings**: **Edit Profile**, persisted **Appearance** (`System` / `Light` / `Dark`), **Reader Text Size** (`Compact` / `Default` / `Large`), and **Photo Storage** cleanup.

---

## Architecture Overview

```text
src/
  app/           # App entry, Redux store (redux-persist), typed hooks
  navigation/    # Typed ParamLists, RootNavigator, AuthStack, AppTabs, HomeStack, FavouritesStack, ProfileStack
  features/
    auth/        # DummyJSON authApi, authSlice, authThunks, tokenStorage (expo-secure-store), Zod schemas, Login/Register
    articles/    # spaceApi (RTK Query), ArticleCard, ArticleSkeleton, HomeScreen, DetailsScreen
    favourites/  # Per-user favouritesSlice, selectors, useFavouriteToggle, FavouritesScreen
    notes/       # Per-user notesSlice, noteValidation, permissionService, photoStorage, NoteEditor, PhotoAttachment
    preferences/ # Reader text size & per-user read tracking
    profile/     # ProfileScreen, SettingsScreen, EditProfileScreen
  components/    # Reusable themed UI primitives (48dp touch targets, Feather icons)
  theme/         # Lunar Paper (light) & Deep Orbit (dark) tokens, ThemeContext, themeSlice
  utils/         # formatDate, truncate, getApiErrorMessage, haptics
__tests__/       # 7 Jest unit test suites (24 tests)
```

---

## State Management Choice

Orbit uses **Redux Toolkit + RTK Query + Thunks + `redux-persist`**:
- **RTK Query (`spaceApi`, `authApi`)** handles network caching, loading/error states, search, and `offset` pagination merging without manual boilerplate.
- **Redux Slices + `redux-persist` (`AsyncStorage`)** persist user-scoped `favourites`, `notes`, `preferences`, and `theme` across restarts.
- **Async Thunks (`authThunks.ts`)** coordinate `expo-secure-store` read/write, cold-start `/auth/me` validation, and `401` token refresh.

---

## Key Decisions

1. **Expo Go & EAS Compatibility**: Chose `expo-secure-store` and `@react-native-async-storage/async-storage` over native-only modules (`react-native-mmkv`) so the app runs immediately via **Expo Go** and builds cleanly to an Android APK via **EAS Build**.
2. **Split Auth Schemas**: `loginSchema` validates non-empty credentials (so DummyJSON's `emilyspass` works), while `registerSchema` enforces stronger password rules (≥ 8 chars, letter + number, confirmation match).
3. **Blacklisted Auth & API Caches**: `auth`, `authApi`, and `spaceApi` are blacklisted from `redux-persist` so sensitive tokens stay solely in `expo-secure-store` and API data stays fresh.
4. **Per-User Scoping & Copy-First-Delete-Later**: Favourites, notes, tags, and read history are keyed by `byUserId[userId]` so switching accounts never leaks data; replacing a photo copies the new file into `Paths.document` before deleting the old one.

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start Expo dev server (scan QR code with Expo Go)
npx expo start --tunnel ngrok
```

**Demo Credentials:** `emilys` / `emilyspass` (or tap **Use demo account**).

---

## Verification Commands

```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint (eslint-config-expo)
npm test            # Jest unit test suite (7 suites, 24 tests)
```
