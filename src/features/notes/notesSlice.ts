import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export const MISSION_TAGS = ['Artemis', 'Starship', 'Mars', 'ISS', 'Read Later'] as const;

export interface ArticleNote {
  text?: string;
  photoFilename?: string;
  tags?: string[];
  updatedAt: string;
}

export interface NotesState {
  byUserId: Record<string, Record<string, ArticleNote>>;
}

const initialState: NotesState = {
  byUserId: {},
};

function hasNoteContent(note: Partial<ArticleNote>): boolean {
  return Boolean(note.text || note.photoFilename || (note.tags && note.tags.length > 0));
}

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

      const next: ArticleNote = {
        ...(existing.photoFilename ? { photoFilename: existing.photoFilename } : {}),
        ...(existing.tags?.length ? { tags: existing.tags } : {}),
        updatedAt: action.payload.updatedAt ?? new Date().toISOString(),
      };

      if (hasNoteContent(next)) {
        state.byUserId[userKey][articleKey] = next;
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

      const next: ArticleNote = {
        ...(existing.text ? { text: existing.text } : {}),
        ...(existing.tags?.length ? { tags: existing.tags } : {}),
        updatedAt: action.payload.updatedAt ?? new Date().toISOString(),
      };

      if (hasNoteContent(next)) {
        state.byUserId[userKey][articleKey] = next;
      } else {
        delete state.byUserId[userKey][articleKey];
      }
    },
    toggleNoteTag(
      state,
      action: PayloadAction<{
        userId: number | string;
        articleId: number;
        tag: string;
        updatedAt?: string;
      }>,
    ) {
      const userKey = String(action.payload.userId);
      const articleKey = String(action.payload.articleId);
      if (!state.byUserId[userKey]) {
        state.byUserId[userKey] = {};
      }
      const existing = state.byUserId[userKey][articleKey];
      const currentTags = existing?.tags ?? [];
      const exists = currentTags.includes(action.payload.tag);
      const nextTags = exists
        ? currentTags.filter((t) => t !== action.payload.tag)
        : [...currentTags, action.payload.tag];

      const next: ArticleNote = {
        ...(existing?.text ? { text: existing.text } : {}),
        ...(existing?.photoFilename ? { photoFilename: existing.photoFilename } : {}),
        ...(nextTags.length > 0 ? { tags: nextTags } : {}),
        updatedAt: action.payload.updatedAt ?? new Date().toISOString(),
      };

      if (hasNoteContent(next)) {
        state.byUserId[userKey][articleKey] = next;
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
  toggleNoteTag,
  clearArticleNotes,
} = notesSlice.actions;

export default notesSlice.reducer;
