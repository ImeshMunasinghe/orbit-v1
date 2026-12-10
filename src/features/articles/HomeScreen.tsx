import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useAppSelector } from '../../app/hooks';
import { AppIcon, EmptyState, ErrorState, IconButton, ScreenContainer } from '../../components';
import type { HomeStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';
import { triggerLightHaptic } from '../../utils/haptics';
import { useFavouriteToggle } from '../favourites/useFavouriteToggle';
import { selectReadMap } from '../preferences/preferencesSlice';
import { ArticleCard } from './ArticleCard';
import { ArticleSkeleton } from './ArticleSkeleton';
import { useGetArticlesQuery } from './spaceApi';
import type { FeedKind, SpaceArticle } from './types';

const PAGE_SIZE = 20;

const FEED_TABS: { key: FeedKind; label: string }[] = [
  { key: 'articles', label: 'Articles' },
  { key: 'blogs', label: 'Blogs' },
  { key: 'reports', label: 'Reports' },
];

const PUBLISHERS = ['All', 'SpaceNews', 'NASA', 'NASASpaceflight', 'ESA', 'Spaceflight Now'];

export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const user = useAppSelector((state) => state.auth.user);
  const readMap = useAppSelector((state) => selectReadMap(state, user?.id));
  const { colors } = useTheme();
  const { isFavourite, handleToggleFavourite } = useFavouriteToggle();
  const listRef = useRef<FlatList<SpaceArticle>>(null);

  const [feedType, setFeedType] = useState<FeedKind>('articles');
  const [newsSite, setNewsSite] = useState<string>('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [offset, setOffset] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchInput.trim();
      setDebouncedSearch(normalized);
      setOffset(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetArticlesQuery({
    feedType,
    newsSite: feedType === 'reports' ? 'All' : newsSite,
    limit: PAGE_SIZE,
    offset,
    search: debouncedSearch,
  });

  const articles = data?.results ?? [];
  const hasMore = data?.hasMore ?? false;
  const isInitialLoad = isLoading || (isFetching && offset === 0 && articles.length === 0);

  const handleSelectFeed = (nextFeed: FeedKind) => {
    if (nextFeed === feedType) return;
    triggerLightHaptic();
    setFeedType(nextFeed);
    setOffset(0);
  };

  const handleSelectPublisher = (site: string) => {
    if (site === newsSite) return;
    triggerLightHaptic();
    setNewsSite(site);
    setOffset(0);
  };

  const handleRefresh = () => {
    if (offset !== 0) {
      setOffset(0);
    } else {
      void refetch();
    }
  };

  const handleLoadMore = () => {
    if (hasMore && !isFetching) {
      setOffset((prev) => prev + PAGE_SIZE);
    }
  };

  const scrollToTop = () => {
    triggerLightHaptic();
    listRef.current?.scrollToOffset({ offset: 0, animated: true });
  };

  if (isError && articles.length === 0 && !isInitialLoad) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Could not load feed"
          message={getApiErrorMessage(error, 'Check your connection and try again.')}
          onRetry={handleRefresh}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        ref={listRef}
        data={isInitialLoad ? [] : articles}
        keyExtractor={(item) => `${feedType}-${item.id}`}
        contentContainerStyle={[
          styles.listContent,
          !isInitialLoad && articles.length === 0 && styles.emptyListContent,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyboardShouldPersistTaps="handled"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        onScroll={(e) => {
          const y = e.nativeEvent.contentOffset.y;
          if (y > 420 && !showScrollTop) setShowScrollTop(true);
          else if (y <= 420 && showScrollTop) setShowScrollTop(false);
        }}
        scrollEventThrottle={100}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && offset === 0 && articles.length > 0}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.greeting, { color: colors.text }]}>
              Hello, {user?.firstName ?? 'Explorer'}
            </Text>

            <View
              style={[
                styles.feedTabs,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {FEED_TABS.map((tab) => {
                const active = feedType === tab.key;
                return (
                  <Pressable
                    key={tab.key}
                    onPress={() => handleSelectFeed(tab.key)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.feedTab,
                      active ? { backgroundColor: colors.primarySoft } : undefined,
                    ]}
                  >
                    <Text
                      style={[
                        styles.feedTabText,
                        { color: active ? colors.primary : colors.textSecondary },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View
              style={[
                styles.searchBar,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <AppIcon name="search" size={18} color={colors.textMuted} />
              <TextInput
                value={searchInput}
                onChangeText={setSearchInput}
                placeholder={`Search ${feedType}...`}
                placeholderTextColor={colors.textMuted}
                returnKeyType="search"
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.searchInput, { color: colors.text }]}
              />
              {searchInput.length > 0 ? (
                <IconButton
                  icon="x"
                  size={18}
                  color={colors.textMuted}
                  onPress={() => setSearchInput('')}
                  accessibilityLabel="Clear search"
                  style={styles.clearButton}
                />
              ) : null}
            </View>

            {feedType !== 'reports' ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.publisherRow}
              >
                {PUBLISHERS.map((site) => {
                  const active = newsSite === site;
                  return (
                    <Pressable
                      key={site}
                      onPress={() => handleSelectPublisher(site)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      style={[
                        styles.publisherChip,
                        {
                          backgroundColor: active ? colors.primary : colors.surface,
                          borderColor: active ? colors.primary : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.publisherLabel,
                          { color: active ? colors.primaryText : colors.textSecondary },
                        ]}
                      >
                        {site}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          isInitialLoad ? (
            <ArticleSkeleton />
          ) : (
            <EmptyState
              icon="radio"
              title={debouncedSearch ? 'No matching stories' : 'Nothing found'}
              subtitle={
                debouncedSearch
                  ? `No ${feedType} matched "${debouncedSearch}".`
                  : 'Try another publisher filter or pull down to refresh.'
              }
              actionLabel={debouncedSearch ? 'Clear Search' : 'Reset Filters'}
              onAction={() => {
                setSearchInput('');
                setNewsSite('All');
              }}
            />
          )
        }
        ListFooterComponent={
          isFetching && offset > 0 ? (
            <View style={styles.footerLoader}>
              <ActivityIndicator size="small" color={colors.primary} />
            </View>
          ) : undefined
        }
        renderItem={({ item, index }) => (
          <ArticleCard
            article={item}
            variant={index === 0 && !debouncedSearch ? 'hero' : 'compact'}
            isFavourite={isFavourite(item.id)}
            isRead={Boolean(readMap[String(item.id)])}
            onToggleFavourite={() => handleToggleFavourite(item)}
            onPress={() => navigation.navigate('Details', { articleId: item.id, feedType })}
          />
        )}
      />

      {showScrollTop ? (
        <Pressable
          onPress={scrollToTop}
          accessibilityRole="button"
          accessibilityLabel="Scroll to top"
          style={[styles.scrollTopBtn, { backgroundColor: colors.primary, shadowColor: '#000' }]}
        >
          <AppIcon name="arrow-up" size={20} color={colors.primaryText} />
        </Pressable>
      ) : null}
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
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.h1,
  },
  feedTabs: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  feedTab: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedTabText: {
    ...typography.label,
  },
  searchBar: {
    minHeight: 48,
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
    paddingVertical: spacing.sm,
  },
  clearButton: {
    minWidth: 40,
    minHeight: 40,
  },
  publisherRow: {
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  publisherChip: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  publisherLabel: {
    ...typography.label,
    fontSize: 12,
  },
  separator: {
    height: spacing.md,
  },
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  scrollTopBtn: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
