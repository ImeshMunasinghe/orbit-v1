import { useCallback } from 'react';
import { Alert } from 'react-native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { triggerLightHaptic } from '../../utils/haptics';
import type { SpaceArticle } from '../articles/types';
import { clearArticleNotes } from '../notes/notesSlice';
import { deletePhotoFile } from '../notes/photoStorage';
import { selectUserNotesMap } from '../notes/selectors';
import { addFavourite, removeFavourite } from './favouritesSlice';
import { selectUserFavouritesMap } from './selectors';

export function useFavouriteToggle() {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const favouritesMap = useAppSelector((state) => selectUserFavouritesMap(state, userId));
  const notesMap = useAppSelector((state) => selectUserNotesMap(state, userId));

  const isFavourite = useCallback(
    (articleId: number) => Boolean(favouritesMap[String(articleId)]),
    [favouritesMap],
  );

  const handleToggleFavourite = useCallback(
    (article: SpaceArticle) => {
      if (userId === undefined || userId === null) return;

      const currentlyFavourite = Boolean(favouritesMap[String(article.id)]);
      if (!currentlyFavourite) {
        triggerLightHaptic();
        dispatch(addFavourite({ userId, article }));
        return;
      }

      const existingNote = notesMap[String(article.id)];
      const hasAttachment = Boolean(
        existingNote?.text || existingNote?.photoFilename || existingNote?.tags?.length,
      );

      if (!hasAttachment) {
        triggerLightHaptic();
        dispatch(removeFavourite({ userId, articleId: article.id }));
        return;
      }

      Alert.alert(
        'Remove Favourite?',
        'Removing this article from favourites will also delete your saved personal note and attached photo.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => {
              if (existingNote?.photoFilename) {
                void deletePhotoFile(existingNote.photoFilename);
              }
              dispatch(removeFavourite({ userId, articleId: article.id }));
              dispatch(clearArticleNotes({ userId, articleId: article.id }));
            },
          },
        ],
      );
    },
    [dispatch, favouritesMap, notesMap, userId],
  );

  return { isFavourite, handleToggleFavourite };
}
