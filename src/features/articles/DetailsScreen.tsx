import React, { useCallback, useEffect, useLayoutEffect } from 'react';
import { Alert, Linking, Pressable, Share, StyleSheet, Text, View } from 'react-native';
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
import { triggerLightHaptic } from '../../utils/haptics';
import { selectFavouriteSnapshot } from '../favourites/selectors';
import { useFavouriteToggle } from '../favourites/useFavouriteToggle';
import { NoteEditor } from '../notes/NoteEditor';
import { PhotoAttachment } from '../notes/PhotoAttachment';
import { deleteNoteText, MISSION_TAGS, saveNoteText, toggleNoteTag } from '../notes/notesSlice';
import { selectArticleNote } from '../notes/selectors';
import { markArticleRead } from '../preferences/preferencesSlice';
import { useGetArticleByIdQuery } from './spaceApi';

type DetailsRoute = RouteProp<HomeStackParamList & FavouritesStackParamList, 'Details'>;

const READER_FONT_SIZES = {
  compact: { fontSize: 14, lineHeight: 21 },
  default: { fontSize: 15, lineHeight: 24 },
  large: { fontSize: 18, lineHeight: 28 },
} as const;

export function DetailsScreen() {
  const route = useRoute<DetailsRoute>();
  const navigation = useNavigation();
  const { articleId, feedType = 'articles' } = route.params;
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const userId = useAppSelector((state) => state.auth.user?.id);
  const readerTextSize = useAppSelector((state) => state.preferences.readerTextSize);
  const snapshot = useAppSelector((state) => selectFavouriteSnapshot(state, userId, articleId));
  const articleNote = useAppSelector((state) => selectArticleNote(state, userId, articleId));
  const { isFavourite, handleToggleFavourite } = useFavouriteToggle();

  const {
    data: liveArticle,
    isLoading,
    isError,
    error,
    refetch,
  } = useGetArticleByIdQuery({ id: articleId, feedType });

  const article = liveArticle ?? snapshot;
  const showingOfflineSnapshot = Boolean(!liveArticle && snapshot && isError);
  const favourited = isFavourite(articleId);

  useEffect(() => {
    if (article && userId !== undefined) {
      dispatch(markArticleRead({ userId, articleId: article.id }));
    }
  }, [article, dispatch, userId]);

  const handleShare = useCallback(async () => {
    if (!article) return;
    const noteLine = articleNote?.text ? `\n\nNote: ${articleNote.text}` : '';
    const urlLine = article.url ? `\n\n${article.url}` : '';
    try {
      await Share.share({
        title: article.title,
        message: `${article.title}${noteLine}${urlLine}`,
        url: article.url,
      });
    } catch {
      // Ignore user share cancellation or platform share error
    }
  }, [article, articleNote]);

  useLayoutEffect(() => {
    if (!article) return;
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <IconButton
            icon="share-2"
            color={colors.text}
            onPress={() => {
              void handleShare();
            }}
            accessibilityLabel="Share article"
          />
          <IconButton
            icon="heart"
            color={favourited ? colors.heart : colors.textMuted}
            pillBackgroundColor={favourited ? colors.dangerSoft : undefined}
            onPress={() => handleToggleFavourite(article)}
            accessibilityLabel={favourited ? 'Remove from favourites' : 'Add to favourites'}
          />
        </View>
      ),
    });
  }, [
    article,
    colors.dangerSoft,
    colors.heart,
    colors.text,
    colors.textMuted,
    favourited,
    handleShare,
    handleToggleFavourite,
    navigation,
  ]);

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

  const activeTags = articleNote?.tags ?? [];

  return (
    <ScreenContainer scroll keyboardAvoiding>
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
          <Text style={[styles.sourceLabel, { color: colors.primary }]}>
            {(article.news_site || 'Space News').toUpperCase()}
          </Text>
          <Text style={[styles.date, { color: colors.textMuted }]}>
            {formatDate(article.published_at)}
          </Text>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>{article.title}</Text>

        <Text
          style={[
            styles.summary,
            READER_FONT_SIZES[readerTextSize],
            { color: colors.textSecondary },
          ]}
        >
          {article.summary || 'No summary provided by the publisher.'}
        </Text>

        {article.launches?.length || article.events?.length ? (
          <View style={styles.missionTags}>
            {article.launches?.map((launch) => (
              <View
                key={launch.launch_id}
                style={[
                  styles.missionTag,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <AppIcon name="navigation" size={12} color={colors.primary} />
                <Text style={[styles.missionTagText, { color: colors.textSecondary }]}>
                  Launch · {launch.provider}
                </Text>
              </View>
            ))}
            {article.events?.map((ev) => (
              <View
                key={ev.event_id}
                style={[
                  styles.missionTag,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <AppIcon name="calendar" size={12} color={colors.primary} />
                <Text style={[styles.missionTagText, { color: colors.textSecondary }]}>
                  Event · {ev.provider}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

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
            <Card style={styles.tagsCard}>
              <View style={styles.tagsHeader}>
                <AppIcon name="tag" size={16} color={colors.primary} />
                <Text style={[styles.tagsTitle, { color: colors.text }]}>Mission Tags</Text>
              </View>
              <View style={styles.tagsRow}>
                {MISSION_TAGS.map((tag) => {
                  const selected = activeTags.includes(tag);
                  return (
                    <Pressable
                      key={tag}
                      onPress={() => {
                        triggerLightHaptic();
                        dispatch(toggleNoteTag({ userId, articleId, tag }));
                      }}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      style={[
                        styles.tagChip,
                        {
                          backgroundColor: selected ? colors.primarySoft : colors.background,
                          borderColor: selected ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.tagChipText,
                          { color: selected ? colors.primary : colors.textSecondary },
                        ]}
                      >
                        {tag}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </Card>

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
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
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
  sourceLabel: {
    ...typography.label,
    fontSize: 12,
    letterSpacing: 0.8,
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
  },
  missionTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  missionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  missionTagText: {
    ...typography.caption,
  },
  actions: {
    gap: spacing.sm,
  },
  tagsCard: {
    gap: spacing.sm,
  },
  tagsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  tagsTitle: {
    ...typography.title,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tagChip: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagChipText: {
    ...typography.label,
    fontSize: 12,
  },
});
