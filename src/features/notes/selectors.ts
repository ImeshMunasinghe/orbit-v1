import type { RootState } from '../../app/store';
import type { ArticleNote } from './notesSlice';

const EMPTY_NOTES: Record<string, ArticleNote> = {};

export const selectUserNotesMap = (
  state: RootState,
  userId?: number | string | null,
): Record<string, ArticleNote> => {
  if (userId === undefined || userId === null) return EMPTY_NOTES;
  return state.notes.byUserId[String(userId)] ?? EMPTY_NOTES;
};

export const selectArticleNote = (
  state: RootState,
  userId?: number | string | null,
  articleId?: number,
): ArticleNote | undefined => {
  if (userId === undefined || userId === null || articleId === undefined) return undefined;
  return state.notes.byUserId[String(userId)]?.[String(articleId)];
};
