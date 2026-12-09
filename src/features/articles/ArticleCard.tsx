import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArticleImage, IconButton } from '../../components';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { formatDate } from '../../utils/formatDate';
import { truncate } from '../../utils/truncate';
import type { SpaceArticle } from './types';

interface ArticleCardProps {
  article: SpaceArticle;
  onPress: () => void;
  isFavourite?: boolean;
  onToggleFavourite?: () => void;
  footerSlot?: React.ReactNode;
}

export function ArticleCard({
  article,
  onPress,
  isFavourite = false,
  onToggleFavourite,
  footerSlot,
}: ArticleCardProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Read article: ${article.title}`}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.92 : 1,
        },
      ]}
    >
      <ArticleImage uri={article.image_url} style={styles.image} />

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.badgeText, { color: colors.primary }]} numberOfLines={1}>
              {article.news_site || 'Space News'}
            </Text>
          </View>
          <Text style={[styles.date, { color: colors.textMuted }]}>
            {formatDate(article.published_at)}
          </Text>
        </View>

        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
            {article.title}
          </Text>
          {onToggleFavourite ? (
            <IconButton
              icon="heart"
              size={20}
              color={isFavourite ? colors.heart : colors.textMuted}
              onPress={onToggleFavourite}
              accessibilityLabel={
                isFavourite ? 'Remove from favourites' : 'Add to favourites'
              }
              style={styles.heartButton}
            />
          ) : null}
        </View>

        {article.summary ? (
          <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={3}>
            {truncate(article.summary, 130)}
          </Text>
        ) : null}

        {footerSlot ? <View style={styles.footerSlot}>{footerSlot}</View> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 176,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    maxWidth: '60%',
  },
  badgeText: {
    ...typography.label,
    fontSize: 12,
  },
  date: {
    ...typography.caption,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  title: {
    ...typography.title,
    flex: 1,
  },
  heartButton: {
    marginTop: -10,
    marginRight: -10,
  },
  summary: {
    ...typography.body,
    fontSize: 14,
    lineHeight: 20,
  },
  footerSlot: {
    marginTop: spacing.xs,
  },
});
