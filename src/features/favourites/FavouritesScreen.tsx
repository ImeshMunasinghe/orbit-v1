import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useAppSelector } from '../../app/hooks';
import { AppIcon, EmptyState, ScreenContainer } from '../../components';
import type { FavouritesStackScreenProps } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { ArticleCard } from '../articles/ArticleCard';
import { selectUserNotesMap } from '../notes/selectors';
import { selectUserFavouritesList } from './selectors';
import { useFavouriteToggle } from './useFavouriteToggle';

export function FavouritesScreen({ navigation }: FavouritesStackScreenProps<'Favourites'>) {
  const userId = useAppSelector((state) => state.auth.user?.id);
  const favourites = useAppSelector((state) => selectUserFavouritesList(state, userId));
  const notesMap = useAppSelector((state) => selectUserNotesMap(state, userId));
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
        renderItem={({ item }) => {
          const note = notesMap[String(item.article.id)];
          const hasNote = Boolean(note?.text);
          const hasPhoto = Boolean(note?.photoFilename);

          return (
            <ArticleCard
              article={item.article}
              isFavourite
              onToggleFavourite={() => handleToggleFavourite(item.article)}
              onPress={() => navigation.navigate('Details', { articleId: item.article.id })}
              footerSlot={
                hasNote || hasPhoto ? (
                  <View style={styles.badgesRow}>
                    {hasNote ? (
                      <View style={[styles.pill, { backgroundColor: colors.primarySoft }]}>
                        <AppIcon name="file-text" size={12} color={colors.primary} />
                        <Text style={[styles.pillText, { color: colors.primary }]}>Note</Text>
                      </View>
                    ) : null}
                    {hasPhoto ? (
                      <View style={[styles.pill, { backgroundColor: colors.successSoft }]}>
                        <AppIcon name="camera" size={12} color={colors.success} />
                        <Text style={[styles.pillText, { color: colors.success }]}>Photo</Text>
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
  countText: {
    ...typography.label,
    marginBottom: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
  badgesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  pillText: {
    ...typography.label,
    fontSize: 12,
  },
});
