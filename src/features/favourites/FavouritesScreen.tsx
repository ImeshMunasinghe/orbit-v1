import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../../app/hooks';
import { EmptyState, ScreenContainer } from '../../components';
import type { FavouritesStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, typography } from '../../theme/tokens';
import { ArticleCard } from '../articles/ArticleCard';
import { selectUserFavouritesList } from './selectors';
import { useFavouriteToggle } from './useFavouriteToggle';

export function FavouritesScreen({ navigation }: FavouritesStackScreenProps<'Favourites'>) {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const favourites = useAppSelector((state) => selectUserFavouritesList(state, userId));
  const { handleToggleFavourite } = useFavouriteToggle();
  const { colors } = useTheme();

  return (
    <ScreenContainer>
      <FlatList
        data={favourites}
        keyExtractor={(item) => String(item.article.id)}
        contentContainerStyle={[
          styles.listContent,
          favourites.length === 0 && styles.emptyListContent,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          favourites.length > 0 ? (
            <Text style={[styles.countText, { color: colors.textMuted }]}>
              {favourites.length} saved {favourites.length === 1 ? 'article' : 'articles'}
            </Text>
          ) : undefined
        }
        ListEmptyComponent={
          <EmptyState
            icon="heart"
            title="No favourites yet"
            subtitle="Tap the heart icon on any spaceflight article to save it for offline reading and mission notes."
          />
        }
        renderItem={({ item }) => (
          <ArticleCard
            article={item.article}
            isFavourite
            onToggleFavourite={() => handleToggleFavourite(item.article)}
            onPress={() => navigation.navigate('Details', { articleId: item.article.id })}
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
  countText: {
    ...typography.label,
    marginBottom: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
});
