import React, { useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../../app/hooks';
import { AppIcon, EmptyState, ScreenContainer } from '../../components';
import type { FavouritesStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { ArticleCard } from '../articles/ArticleCard';
import { getPhotoUri } from '../notes/photoStorage';
import { selectUserNotesMap } from '../notes/selectors';
import { selectUserFavouritesList } from './selectors';
import { useFavouriteToggle } from './useFavouriteToggle';

type FavouritesFilter = 'all' | 'notes' | 'photos';

const FILTER_OPTIONS: { key: FavouritesFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'notes', label: 'With Notes' },
  { key: 'photos', label: 'With Photos' },
];

export function FavouritesScreen({ navigation }: FavouritesStackScreenProps<'Favourites'>) {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const favourites = useAppSelector((state) => selectUserFavouritesList(state, userId));
  const notesMap = useAppSelector((state) => selectUserNotesMap(state, userId));
  const { handleToggleFavourite } = useFavouriteToggle();
  const { colors } = useTheme();
  const [filter, setFilter] = useState<FavouritesFilter>('all');

  const filteredFavourites = useMemo(() => {
    if (filter === 'all') return favourites;
    return favourites.filter((item) => {
      const note = notesMap[String(item.article.id)];
      if (filter === 'notes') return Boolean(note?.text);
      return Boolean(note?.photoFilename);
    });
  }, [favourites, filter, notesMap]);

  return (
    <ScreenContainer>
      <FlatList
        data={filteredFavourites}
        keyExtractor={(item) => String(item.article.id)}
        contentContainerStyle={[
          styles.listContent,
          filteredFavourites.length === 0 && styles.emptyListContent,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          favourites.length > 0 ? (
            <View style={styles.header}>
              <Text style={[styles.countText, { color: colors.textMuted }]}>
                {favourites.length} saved {favourites.length === 1 ? 'article' : 'articles'}
              </Text>
              <View style={styles.filterRow}>
                {FILTER_OPTIONS.map((option) => {
                  const active = filter === option.key;
                  return (
                    <Pressable
                      key={option.key}
                      onPress={() => setFilter(option.key)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor: active ? colors.primarySoft : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterLabel,
                          { color: active ? colors.primary : colors.textSecondary },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          favourites.length > 0 ? (
            <EmptyState
              icon="filter"
              title="Nothing in this filter"
              subtitle={`No saved articles have ${filter === 'notes' ? 'personal notes' : 'attached photos'} yet.`}
              actionLabel="Show All"
              onAction={() => setFilter('all')}
            />
          ) : (
            <EmptyState
              icon="heart"
              title="No favourites yet"
              subtitle="Tap the heart icon on any spaceflight article to save it for offline reading and mission notes."
            />
          )
        }
        renderItem={({ item }) => {
          const note = notesMap[String(item.article.id)];
          const noteText = note?.text;
          const photoUri = getPhotoUri(note?.photoFilename);
          const hasAttachment = Boolean(noteText || photoUri);

          return (
            <ArticleCard
              article={item.article}
              variant="compact"
              isFavourite
              onToggleFavourite={() => handleToggleFavourite(item.article)}
              onPress={() => navigation.navigate('Details', { articleId: item.article.id })}
              footerSlot={
                hasAttachment ? (
                  <View
                    style={[
                      styles.logPreview,
                      { backgroundColor: colors.background, borderColor: colors.border },
                    ]}
                  >
                    {photoUri ? (
                      <Image
                        source={{ uri: photoUri }}
                        style={[styles.logThumb, { backgroundColor: colors.imagePlaceholder }]}
                        resizeMode="cover"
                      />
                    ) : null}
                    <View style={styles.logTextWrap}>
                      {noteText ? (
                        <Text
                          style={[styles.logText, { color: colors.textSecondary }]}
                          numberOfLines={2}
                        >
                          {noteText}
                        </Text>
                      ) : (
                        <View style={styles.photoLabelRow}>
                          <AppIcon name="camera" size={12} color={colors.success} />
                          <Text style={[styles.photoOnlyLabel, { color: colors.success }]}>
                            Photo attached
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                ) : undefined
              }
            />
          );
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: spacing.lg,
  },
  emptyListContent: {
    flexGrow: 1,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  countText: {
    ...typography.label,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterChip: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterLabel: {
    ...typography.label,
    fontSize: 12,
  },
  separator: {
    height: spacing.md,
  },
  logPreview: {
    marginTop: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  logThumb: {
    width: 40,
    height: 40,
    borderRadius: 6,
  },
  logTextWrap: {
    flex: 1,
  },
  logText: {
    ...typography.caption,
    lineHeight: 17,
  },
  photoLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  photoOnlyLabel: {
    ...typography.label,
    fontSize: 12,
  },
});
