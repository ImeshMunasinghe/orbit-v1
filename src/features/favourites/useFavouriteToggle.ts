import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import type { SpaceArticle } from '../articles/types';
import { toggleFavourite } from './favouritesSlice';
import { selectUserFavouritesMap } from './selectors';

export function useFavouriteToggle() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const favouritesMap = useAppSelector((state) => selectUserFavouritesMap(state, userId));

  const isFavourite = useCallback(
    (articleId: number) => Boolean(favouritesMap[String(articleId)]),
    [favouritesMap],
  );

  const handleToggleFavourite = useCallback(
    (article: SpaceArticle) => {
      if (userId === undefined || userId === null) return;
      dispatch(toggleFavourite({ userId, article }));
    },
    [dispatch, userId],
  );

  return { isFavourite, handleToggleFavourite };
}
