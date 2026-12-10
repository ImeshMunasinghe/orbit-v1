import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArticleImage, IconButton } from '../../components';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { formatRelativeDate } from '../../utils/formatDate';
import { truncate } from '../../utils/truncate';
import type { SpaceArticle } from './types';

interface ArticleCardProps {
  article: SpaceArticle;
  onPress: () => void;
  variant?: 'hero' | 'compact';
  isFavourite?: boolean;
  isRead?: boolean;
  onToggleFavourite?: () => void;
  footerSlot?: React.ReactNode;
}

export function ArticleCard({
  article,
  onPress,
  variant = 'hero',
  isFavourite = false,
  isRead = false,
  onToggleFavourite,
  footerSlot,
}: ArticleCardProps) {
  const { colors } = useTheme();

  if (variant === 'compact') {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`Read article: ${article.title}`}
        style={({ pressed }) => [
          styles.compactCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        <ArticleImage uri={article.image_url} style={styles.compactImage} />

        <View style={styles.compactContent}>
          <View style={styles.metaRow}>
            <Text style={[styles.source, { color: colors.primary }]} numberOfLines={1}>
              {(article.news_site || 'Space News').toUpperCase()}
            </Text>
            <Text style={[styles.date, { color: colors.textMuted }]}>
              {formatRelativeDate(article.published_at)}
            </Text>
          </View>

          <View style={styles.titleRow}>
            <Text
              style={[styles.compactTitle, { color: colors.text, opacity: isRead ? 0.65 : 1 }]}
              numberOfLines={2}
            >
              {article.title}
            </Text>
            {onToggleFavourite ? (
              <IconButton
                icon="heart"
                size={18}
                color={isFavourite ? colors.heart : colors.textMuted}
                pillBackgroundColor={isFavourite ? colors.dangerSoft : undefined}
                onPress={onToggleFavourite}
                accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
                style={styles.compactHeart}
              />
            ) : null}
          </View>

          {footerSlot ? <View style={styles.footerSlot}>{footerSlot}</View> : null}
        </View>
      </Pressable>
    );
  }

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
          <Text style={[styles.source, { color: colors.primary }]} numberOfLines={1}>
            {(article.news_site || 'Space News').toUpperCase()}
          </Text>
          <Text style={[styles.date, { color: colors.textMuted }]}>
            {formatRelativeDate(article.published_at)}
          </Text>
        </View>

        <View style={styles.titleRow}>
          <Text
            style={[styles.title, { color: colors.text, opacity: isRead ? 0.65 : 1 }]}
            numberOfLines={2}
          >
            {article.title}
          </Text>
          {onToggleFavourite ? (
            <IconButton
              icon="heart"
              size={20}
              color={isFavourite ? colors.heart : colors.textMuted}
              pillBackgroundColor={isFavourite ? colors.dangerSoft : undefined}
              onPress={onToggleFavourite}
              accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Add to favourites'}
              style={styles.heartButton}
            />
          ) : null}
        </View>

        {article.summary ? (
          <Text style={[styles.summary, { color: colors.textSecondary }]} numberOfLines={2}>
            {truncate(article.summary, 115)}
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
    height: 184,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  compactCard: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
    alignItems: 'center',
  },
  compactImage: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
  },
  compactContent: {
    flex: 1,
    gap: spacing.xs,
  },
  compactTitle: {
    ...typography.title,
    fontSize: 15,
    lineHeight: 21,
    flex: 1,
  },
  compactHeart: {
    marginTop: -12,
    marginRight: -12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  source: {
    ...typography.label,
    fontSize: 11,
    letterSpacing: 0.8,
    flex: 1,
  },
  date: {
    ...typography.caption,
    fontSize: 12,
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
