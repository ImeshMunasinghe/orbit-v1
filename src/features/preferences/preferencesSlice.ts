import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

export type ReaderTextSize = 'compact' | 'default' | 'large';

export interface PreferencesState {
  readerTextSize: ReaderTextSize;
  readByUserId: Record<string, Record<string, string>>;
}

const initialState: PreferencesState = {
  readerTextSize: 'default',
  readByUserId: {},
};

const preferencesSlice = createSlice({
  name: 'preferences',
  initialState,
  reducers: {
    setReaderTextSize(state, action: PayloadAction<ReaderTextSize>) {
      state.readerTextSize = action.payload;
    },
    markArticleRead(
      state,
      action: PayloadAction<{ userId: number | string; articleId: number; readAt?: string }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.articleId);
      if (!state.readByUserId[userKey]) {
        state.readByUserId[userKey] = {};
      }
      if (!state.readByUserId[userKey][articleKey]) {
        state.readByUserId[userKey][articleKey] = action.payload.readAt ?? new Date().toISOString();
      }
    },
    clearReadHistory(state, action: PayloadAction<{ userId: number | string }>) {
      const userKey = String(action.payload.userId);
      delete state.readByUserId[userKey];
    },
  },
});

export const { setReaderTextSize, markArticleRead, clearReadHistory } = preferencesSlice.actions;

const EMPTY_READ_MAP: Record<string, string> = {};

export const selectReadMap = (
  state: RootState,
  userId?: number | string | null,
): Record<string, string> => {
  if (userId === undefined || userId === null) return EMPTY_READ_MAP;
  return state.preferences.readByUserId[String(userId)] ?? EMPTY_READ_MAP;
};

export const selectReadCount = (state: RootState, userId?: number | string | null): number =>
  Object.keys(selectReadMap(state, userId)).length;

export default preferencesSlice.reducer;
