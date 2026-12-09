import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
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
import { useFavouriteToggle } from '../favourites/useFavouriteToggle';
import { ArticleCard } from './ArticleCard';
import { ArticleSkeleton } from './ArticleSkeleton';
import { useGetArticlesQuery } from './spaceApi';

const PAGE_SIZE = 20;

export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const user = useAppSelector((state) => state.auth.user);
  const { colors } = useTheme();
  const { isFavourite, handleToggleFavourite } = useFavouriteToggle();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchInput.trim();
      setDebouncedSearch(normalized);
      setOffset(0);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isFetching, isError, error, refetch } = useGetArticlesQuery({
    limit: PAGE_SIZE,
    offset,
    search: debouncedSearch,
  });

  const articles = data?.results ?? [];
  const hasMore = data?.hasMore ?? false;
  const isInitialLoad = isLoading || (isFetching && offset === 0 && articles.length === 0);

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

  if (isError && articles.length === 0 && !isInitialLoad) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Could not load articles"
          message={getApiErrorMessage(error, 'Check your connection and try again.')}
          onRetry={handleRefresh}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={isInitialLoad ? [] : articles}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[
          styles.listContent,
          !isInitialLoad && articles.length === 0 && styles.emptyListContent,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        keyboardShouldPersistTaps="handled"
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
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
                styles.searchBar,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <AppIcon name="search" size={18} color={colors.textMuted} />
              <TextInput
                value={searchInput}
                onChangeText={setSearchInput}
                placeholder="Search missions, rockets, agencies..."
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
          </View>
        }
        ListEmptyComponent={
          isInitialLoad ? (
            <ArticleSkeleton />
          ) : (
            <EmptyState
              icon="radio"
              title={debouncedSearch ? 'No matching articles' : 'No articles found'}
              subtitle={
                debouncedSearch
                  ? `No dispatches matched "${debouncedSearch}".`
                  : 'Pull down to refresh and check for new spaceflight stories.'
              }
              actionLabel={debouncedSearch ? 'Clear Search' : 'Refresh'}
              onAction={debouncedSearch ? () => setSearchInput('') : handleRefresh}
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
            onToggleFavourite={() => handleToggleFavourite(item)}
            onPress={() => navigation.navigate('Details', { articleId: item.id })}
          />
        )}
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
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.h1,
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
  separator: {
    height: spacing.md,
  },
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
});
