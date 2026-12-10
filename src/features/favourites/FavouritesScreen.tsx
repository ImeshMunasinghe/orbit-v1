import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppSelector } from '../../app/hooks';
import { AppIcon, EmptyState, IconButton, ScreenContainer } from '../../components';
import type { FavouritesStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { ArticleCard } from '../articles/ArticleCard';
import { MISSION_TAGS } from '../notes/notesSlice';
import { getPhotoUri } from '../notes/photoStorage';
import { selectUserNotesMap } from '../notes/selectors';
import { selectReadMap } from '../preferences/preferencesSlice';
import { selectUserFavouritesList } from './selectors';
import { useFavouriteToggle } from './useFavouriteToggle';

type FavouritesFilter = 'all' | 'notes' | 'photos' | 'unread' | string;
type SortMode = 'saved' | 'published' | 'title';

const SORT_LABELS: Record<SortMode, string> = {
  saved: 'Recently Saved',
  published: 'Published Date',
  title: 'Title A–Z',
};

const NEXT_SORT: Record<SortMode, SortMode> = {
  saved: 'published',
  published: 'title',
  title: 'saved',
};

export function FavouritesScreen({ navigation }: FavouritesStackScreenProps<'Favourites'>) {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const favourites = useAppSelector((state) => selectUserFavouritesList(state, userId));
  const notesMap = useAppSelector((state) => selectUserNotesMap(state, userId));
  const readMap = useAppSelector((state) => selectReadMap(state, userId));
  const { handleToggleFavourite } = useFavouriteToggle();
  const { colors } = useTheme();

  const [filter, setFilter] = useState<FavouritesFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('saved');
  const [searchQuery, setSearchQuery] = useState('');

  const availableTags = useMemo(() => {
    const used = new Set<string>();
    for (const item of favourites) {
      const tags = notesMap[String(item.article.id)]?.tags ?? [];
      for (const tag of tags) used.add(tag);
    }
    return MISSION_TAGS.filter((t) => used.has(t));
  }, [favourites, notesMap]);

  const filterChips = useMemo(
    () => [
      { key: 'all', label: 'All' },
      { key: 'notes', label: 'With Notes' },
      { key: 'photos', label: 'With Photos' },
      { key: 'unread', label: 'Unread' },
      ...availableTags.map((tag) => ({ key: tag, label: tag })),
    ],
    [availableTags],
  );

  const filteredFavourites = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = favourites.filter((item) => {
      const note = notesMap[String(item.article.id)];
      if (filter === 'notes' && !note?.text) return false;
      if (filter === 'photos' && !note?.photoFilename) return false;
      if (filter === 'unread' && readMap[String(item.article.id)]) return false;
      if (
        filter !== 'all' &&
        filter !== 'notes' &&
        filter !== 'photos' &&
        filter !== 'unread' &&
        !note?.tags?.includes(filter)
      ) {
        return false;
      }

      if (query) {
        const inTitle = item.article.title.toLowerCase().includes(query);
        const inSite = item.article.news_site.toLowerCase().includes(query);
        const inNote = note?.text?.toLowerCase().includes(query) ?? false;
        return inTitle || inSite || inNote;
      }
      return true;
    });

    if (sortMode === 'saved') return filtered;

    return [...filtered].sort((a, b) => {
      if (sortMode === 'published') {
        return (
          new Date(b.article.published_at).getTime() - new Date(a.article.published_at).getTime()
        );
      }
      return a.article.title.localeCompare(b.article.title);
    });
  }, [favourites, filter, notesMap, readMap, searchQuery, sortMode]);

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
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          favourites.length > 0 ? (
            <View style={styles.header}>
              <View style={styles.topRow}>
                <Text style={[styles.countText, { color: colors.textMuted }]}>
                  {favourites.length} saved {favourites.length === 1 ? 'article' : 'articles'}
                </Text>
                <Pressable
                  onPress={() => setSortMode((prev) => NEXT_SORT[prev])}
                  accessibilityRole="button"
                  accessibilityLabel={`Sort by: ${SORT_LABELS[sortMode]}`}
                  style={[
                    styles.sortButton,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <AppIcon name="sliders" size={13} color={colors.primary} />
                  <Text style={[styles.sortLabel, { color: colors.textSecondary }]}>
                    {SORT_LABELS[sortMode]}
                  </Text>
                </Pressable>
              </View>

              <View
                style={[
                  styles.searchBar,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <AppIcon name="search" size={16} color={colors.textMuted} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search saved headlines or notes..."
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.searchInput, { color: colors.text }]}
                />
                {searchQuery.length > 0 ? (
                  <IconButton
                    icon="x"
                    size={16}
                    color={colors.textMuted}
                    onPress={() => setSearchQuery('')}
                    accessibilityLabel="Clear search"
                    style={styles.clearBtn}
                  />
                ) : null}
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
              >
                {filterChips.map((option) => {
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
              </ScrollView>
            </View>
          ) : undefined
        }
        ListEmptyComponent={
          favourites.length > 0 ? (
            <EmptyState
              icon="filter"
              title="Nothing matched"
              subtitle="Try clearing your search or switching filters."
              actionLabel="Reset"
              onAction={() => {
                setFilter('all');
                setSearchQuery('');
              }}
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
          const tags = note?.tags ?? [];
          const hasAttachment = Boolean(noteText || photoUri || tags.length > 0);

          return (
            <ArticleCard
              article={item.article}
              variant="compact"
              isFavourite
              isRead={Boolean(readMap[String(item.article.id)])}
              onToggleFavourite={() => handleToggleFavourite(item.article)}
              onPress={() => navigation.navigate('Details', { articleId: item.article.id })}
              footerSlot={
                hasAttachment ? (
                  <View style={styles.footerWrap}>
                    {tags.length > 0 ? (
                      <View style={styles.tagsList}>
                        {tags.map((tag) => (
                          <View
                            key={tag}
                            style={[styles.tagPill, { backgroundColor: colors.primarySoft }]}
                          >
                            <Text style={[styles.tagPillText, { color: colors.primary }]}>
                              {tag}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : null}

                    {noteText || photoUri ? (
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
                    ) : null}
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  countText: {
    ...typography.label,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    minHeight: 32,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  sortLabel: {
    ...typography.caption,
  },
  searchBar: {
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    ...typography.body,
    paddingVertical: spacing.xs,
  },
  clearBtn: {
    minWidth: 36,
    minHeight: 36,
  },
  filterRow: {
    gap: spacing.sm,
    paddingRight: spacing.sm,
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
  footerWrap: {
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  tagPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  tagPillText: {
    ...typography.label,
    fontSize: 11,
  },
  logPreview: {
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
