import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export interface ArticleNote {
  text?: string;
  photoFilename?: string;
  updatedAt: string;
}

export interface NotesState {
  byUserId: Record<string, Record<string, ArticleNote>>;
}

const initialState: NotesState = {
  byUserId: {},
};

const notesSlice = createSlice({
  name: 'notes',
  initialState,
  reducers: {
    saveNoteText(
      state,
      action: PayloadAction<{
        userId: number | string;
        articleId: number;
        text: string;
        updatedAt?: string;
      }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.articleId);
      if (!state.byUserId[userKey]) {
        state.byUserId[userKey] = {};
      }
      const existing = state.byUserId[userKey][articleKey];
      state.byUserId[userKey][articleKey] = {
        ...existing,
        text: action.payload.text.trim(),
        updatedAt: action.payload.updatedAt ?? new Date().toISOString(),
      };
    },
    deleteNoteText(
      state,
      action: PayloadAction<{ userId: number | string; articleId: number; updatedAt?: string }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.articleId);
      const existing = state.byUserId[userKey]?.[articleKey];
      if (!existing) return;

      if (existing.photoFilename) {
        state.byUserId[userKey][articleKey] = {
          photoFilename: existing.photoFilename,
          updatedAt: action.payload.updatedAt ?? new Date().toISOString(),
        };
      } else {
        delete state.byUserId[userKey][articleKey];
      }
    },
    saveNotePhoto(
      state,
      action: PayloadAction<{
        userId: number | string;
        articleId: number;
        photoFilename: string;
        updatedAt?: string;
      }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.articleId);
      if (!state.byUserId[userKey]) {
        state.byUserId[userKey] = {};
      }
      const existing = state.byUserId[userKey][articleKey];
      state.byUserId[userKey][articleKey] = {
        ...existing,
        photoFilename: action.payload.photoFilename,
        updatedAt: action.payload.updatedAt ?? new Date().toISOString(),
      };
    },
    deleteNotePhoto(
      state,
      action: PayloadAction<{ userId: number | string; articleId: number; updatedAt?: string }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.articleId);
      const existing = state.byUserId[userKey]?.[articleKey];
      if (!existing) return;

      if (existing.text) {
        state.byUserId[userKey][articleKey] = {
          text: existing.text,
          updatedAt: action.payload.updatedAt ?? new Date().toISOString(),
        };
      } else {
        delete state.byUserId[userKey][articleKey];
      }
    },
    clearArticleNotes(
      state,
      action: PayloadAction<{ userId: number | string; articleId: number }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.articleId);
      if (state.byUserId[userKey]) {
        delete state.byUserId[userKey][articleKey];
      }
    },
  },
});

export const {
  saveNoteText,
  deleteNoteText,
  saveNotePhoto,
  deleteNotePhoto,
  clearArticleNotes,
} = notesSlice.actions;

export default notesSlice.reducer;
