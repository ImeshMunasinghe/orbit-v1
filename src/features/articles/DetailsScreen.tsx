import React, { useLayoutEffect } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  AppIcon,
  ArticleImage,
  Button,
  Card,
  ErrorState,
  IconButton,
  LoadingState,
  ScreenContainer,
} from '../../components';
import type { FavouritesStackParamList, HomeStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { formatDate } from '../../utils/formatDate';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';
import { selectFavouriteSnapshot } from '../favourites/selectors';
import { useFavouriteToggle } from '../favourites/useFavouriteToggle';
import { NoteEditor } from '../notes/NoteEditor';
import { PhotoAttachment } from '../notes/PhotoAttachment';
import { deleteNoteText, saveNoteText } from '../notes/notesSlice';
import { selectArticleNote } from '../notes/selectors';
import { useGetArticleByIdQuery } from './spaceApi';

type DetailsRoute = RouteProp<HomeStackParamList & FavouritesStackParamList, 'Details'>;

export function DetailsScreen() {
  const route = useRoute<DetailsRoute>();
  const navigation = useNavigation();
  const { articleId } = route.params;
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const snapshot = useAppSelector((state) => selectFavouriteSnapshot(state, userId, articleId));
  const articleNote = useAppSelector((state) => selectArticleNote(state, userId, articleId));
  const { isFavourite, handleToggleFavourite } = useFavouriteToggle();

  const {
    data: liveArticle,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetArticleByIdQuery(articleId);

  const article = liveArticle ?? snapshot;
  const showingOfflineSnapshot = Boolean(!liveArticle && snapshot && isError);
  const favourited = isFavourite(articleId);

  useLayoutEffect(() => {
    if (!article) return;
    navigation.setOptions({
      headerRight: () => (
        <IconButton
          icon="heart"
          color={favourited ? colors.heart : colors.textMuted}
          onPress={() => handleToggleFavourite(article)}
          accessibilityLabel={favourited ? 'Remove from favourites' : 'Add to favourites'}
        />
      ),
    });
  }, [article, colors.heart, colors.textMuted, favourited, handleToggleFavourite, navigation]);

  const handleOpenSource = async () => {
    if (!article?.url) return;
    try {
      const supported = await Linking.canOpenURL(article.url);
      if (supported) {
        await Linking.openURL(article.url);
      } else {
        Alert.alert('Cannot Open Link', 'Unable to open this article URL on your device.');
      }
    } catch {
      Alert.alert('Cannot Open Link', 'Something went wrong while opening the browser.');
    }
  };

  if (isLoading && !snapshot) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading article..." />
      </ScreenContainer>
    );
  }

  if (!article) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Article unavailable"
          message={getApiErrorMessage(error, 'Could not load this article.')}
          onRetry={() => {
            void refetch();
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll>
      <View style={styles.container}>
        {showingOfflineSnapshot ? (
          <Pressable
            onPress={() => {
              void refetch();
            }}
            accessibilityRole="button"
            accessibilityLabel="Showing saved offline copy. Tap to retry"
            style={[
              styles.offlineBanner,
              { backgroundColor: colors.warningSoft, borderColor: colors.warning },
            ]}
          >
            <AppIcon name="wifi-off" size={16} color={colors.warning} />
            <Text style={[styles.offlineText, { color: colors.text }]}>
              Showing saved offline copy · Tap to retry
            </Text>
          </Pressable>
        ) : null}

        <ArticleImage uri={article.image_url} style={styles.heroImage} />

        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              {article.news_site || 'Space News'}
            </Text>
          </View>
          <Text style={[styles.date, { color: colors.textMuted }]}>
            {formatDate(article.published_at)}
          </Text>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>{article.title}</Text>

        <Text style={[styles.summary, { color: colors.textSecondary }]}>
          {article.summary || 'No summary provided by the publisher.'}
        </Text>

        <View style={styles.actions}>
          <Button
            title="Read Full Article"
            icon="external-link"
            onPress={() => {
              void handleOpenSource();
            }}
          />
          <Button
            title={favourited ? 'Saved in Favourites' : 'Save to Favourites'}
            icon="heart"
            variant={favourited ? 'secondary' : 'outline'}
            onPress={() => handleToggleFavourite(article)}
          />
        </View>

        {favourited && userId !== undefined ? (
          <>
            <NoteEditor
              noteText={articleNote?.text}
              updatedAt={articleNote?.updatedAt}
              onSave={(text) => dispatch(saveNoteText({ userId, articleId, text }))}
              onDelete={() => dispatch(deleteNoteText({ userId, articleId }))}
            />
            <PhotoAttachment
              userId={userId}
              articleId={articleId}
              photoFilename={articleNote?.photoFilename}
            />
          </>
        ) : (
          <Card
            style={[
              styles.hintCard,
              { backgroundColor: colors.primarySoft, borderColor: colors.primary },
            ]}
          >
            <View style={styles.hintRow}>
              <AppIcon name="bookmark" size={18} color={colors.primary} />
              <View style={styles.hintTextWrap}>
                <Text style={[styles.hintTitle, { color: colors.text }]}>Save to Favourites</Text>
                <Text style={[styles.hintBody, { color: colors.textSecondary }]}>
                  Favourite this article to keep an offline snapshot and attach personal mission
                  notes or photos.
                </Text>
              </View>
            </View>
          </Card>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  offlineText: {
    ...typography.label,
    flex: 1,
  },
  heroImage: {
    width: '100%',
    height: 220,
    borderRadius: radius.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: {
    ...typography.label,
  },
  date: {
    ...typography.caption,
  },
  title: {
    ...typography.h1,
    fontSize: 24,
    lineHeight: 30,
  },
  summary: {
    ...typography.body,
    lineHeight: 24,
  },
  actions: {
    gap: spacing.sm,
  },
  hintCard: {
    padding: spacing.md,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  hintTextWrap: {
    flex: 1,
    gap: 2,
  },
  hintTitle: {
    ...typography.title,
    fontSize: 15,
  },
  hintBody: {
    ...typography.caption,
  },
});
