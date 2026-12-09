import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SpaceArticle } from '../articles/types';

export interface FavouriteEntry {
  article: SpaceArticle;
  savedAt: string;
}

export interface FavouritesState {
  byUserId: Record<string, Record<string, FavouriteEntry>>;
}

const initialState: FavouritesState = {
  byUserId: {},
};

const favouritesSlice = createSlice({
  name: 'favourites',
  initialState,
  reducers: {
    addFavourite(
      state,
      action: PayloadAction<{ userId: number | string; article: SpaceArticle; savedAt?: string }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.article.id);
      if (!state.byUserId[userKey]) {
        state.byUserId[userKey] = {};
      }
      state.byUserId[userKey][articleKey] = {
        article: action.payload.article,
        savedAt: action.payload.savedAt ?? new Date().toISOString(),
      };
    },
    removeFavourite(
      state,
      action: PayloadAction<{ userId: number | string; articleId: number }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.articleId);
      if (state.byUserId[userKey]) {
        delete state.byUserId[userKey][articleKey];
      }
    },
    toggleFavourite(
      state,
      action: PayloadAction<{ userId: number | string; article: SpaceArticle; savedAt?: string }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.article.id);
      if (!state.byUserId[userKey]) {
        state.byUserId[userKey] = {};
      }
      if (state.byUserId[userKey][articleKey]) {
        delete state.byUserId[userKey][articleKey];
      } else {
        state.byUserId[userKey][articleKey] = {
          article: action.payload.article,
          savedAt: action.payload.savedAt ?? new Date().toISOString(),
        };
      }
    },
  },
});

export const { addFavourite, removeFavourite, toggleFavourite } = favouritesSlice.actions;
export default favouritesSlice.reducer;
