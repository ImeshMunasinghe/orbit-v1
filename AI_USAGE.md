# AI Usage Log

This document records how AI assistance was used while building **Orbit (Expo Edition)** and what was manually verified or corrected.

## How AI Was Used

- **Scaffolding & Architecture**: Structured the feature-based `src/` layout (`auth`, `articles`, `favourites`, `notes`, `profile`, `theme`, `components`, `navigation`) and incremental Git commit plan.
- **Implementation**: Generated TypeScript modules for RTK Query APIs (`authApi`, `spaceApi`), Redux slices (`authSlice`, `favouritesSlice`, `notesSlice`, `themeSlice`), Zod validation schemas, `expo-secure-store` session persistence, `expo-image-picker` permission handling, `expo-file-system` photo storage, and Jest unit tests.
- **Verification**: Ran `npx tsc --noEmit`, `npm run lint`, `npm run format`, and `npm test` after each phase.

## Real Issues Caught & Corrected

1. **`FavouritesScreen` `ListHeaderComponent` Type Error**: React 19 / React Native 0.88 `FlatList` types reject `null` for `ListHeaderComponent`; updated to return `undefined` when empty.
2. **ESLint `react-hooks/set-state-in-effect` in `NoteEditor`**: `eslint-config-expo` flagged synchronous `setState` inside `useEffect`; refactored to initialize draft state in the `startEditing` handler instead.
3. **TypeScript 6 Global Jest Types**: `tsc --noEmit` initially failed to resolve `describe`/`it`/`expect` in `__tests__/`; added `"types": ["jest"]` to `tsconfig.json` and cleaned up array type annotations (`T[]`) for 0 lint warnings.
4. **Expo SDK 58 `expo-file-system` API**: Verified `Directory`, `File`, and `Paths.document` signatures directly against `node_modules/expo-file-system/build/*.d.ts` before implementing `photoStorage.ts`.

## Manual Device Checks (Expo Go)

- Run `npx expo start` and scan the QR code in Expo Go on your phone to capture screenshots of:
  1. Login screen (with Fill Demo)
  2. Home Spaceflight News feed
  3. Article Details screen (with Personal Note & Photo Attachment)
  4. Favourites screen (with Note/Photo badges)
  5. Profile screen (with Dark Mode toggle)
