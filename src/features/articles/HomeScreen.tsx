import React from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../../app/hooks';
import { EmptyState, ErrorState, LoadingState, ScreenContainer } from '../../components';
import type { HomeStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography } from '../../theme/tokens';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';
import { ArticleCard } from './ArticleCard';
import { useGetArticlesQuery } from './spaceApi';
import { useFavouriteToggle } from '../favourites/useFavouriteToggle';

export function HomeScreen({ navigation }: HomeStackScreenProps<'Home'>) {
  const user = useAppSelector((state) => state.auth.user);
  const { colors } = useTheme();
  const { isFavourite, handleToggleFavourite } = useFavouriteToggle();
  const {
    data: articles = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetArticlesQuery(20);

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingState message="Fetching latest spaceflight news..." />
      </ScreenContainer>
    );
  }

  if (isError && articles.length === 0) {
    return (
      <ScreenContainer>
        <ErrorState
          title="Could not load articles"
          message={getApiErrorMessage(error, 'Check your connection and try again.')}
          onRetry={() => {
            void refetch();
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={articles}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[
          styles.listContent,
          articles.length === 0 && styles.emptyListContent,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={isFetching && !isLoading}
            onRefresh={() => {
              void refetch();
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={[styles.greeting, { color: colors.text }]}>
              Hello, {user?.firstName ?? 'Explorer'}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              Latest dispatches from across the aerospace industry
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="radio"
            title="No articles found"
            subtitle="Pull down to refresh and check for new spaceflight stories."
            actionLabel="Refresh"
            onAction={() => {
              void refetch();
            }}
          />
        }
        renderItem={({ item }) => (
          <ArticleCard
            article={item}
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
    marginBottom: spacing.lg,
    gap: 2,
  },
  greeting: {
    ...typography.h1,
  },
  subtitle: {
    ...typography.body,
  },
  separator: {
    height: spacing.md,
  },
});
