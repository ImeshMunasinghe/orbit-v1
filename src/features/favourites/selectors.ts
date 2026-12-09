import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { FavouriteEntry } from './favouritesSlice';

const EMPTY_MAP: Record<string, FavouriteEntry> = {};

export const selectUserFavouritesMap = (
  state: RootState,
  userId?: number | string | null,
): Record<string, FavouriteEntry> => {
  if (userId === undefined || userId === null) return EMPTY_MAP;
  return state.favourites.byUserId[String(userId)] ?? EMPTY_MAP;
};

export const selectUserFavouritesList = createSelector(
  [selectUserFavouritesMap],
  (map): FavouriteEntry[] =>
    Object.values(map).sort(
      (a, b) => new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
    ),
);

export const selectIsFavourite = (
  state: RootState,
  userId?: number | string | null,
  articleId?: number,
): boolean => {
  if (userId === undefined || userId === null || articleId === undefined) return false;
  return Boolean(state.favourites.byUserId[String(userId)]?.[String(articleId)]);
};

export const selectFavouriteSnapshot = (
  state: RootState,
  userId?: number | string | null,
  articleId?: number,
) => {
  if (userId === undefined || userId === null || articleId === undefined) return undefined;
  return state.favourites.byUserId[String(userId)]?.[String(articleId)]?.article;
};
