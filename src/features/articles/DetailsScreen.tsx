import React from 'react';
import { Alert, Linking, StyleSheet, Text, View } from 'react-native';
import type { RouteProp } from '@react-navigation/native';
import { useRoute } from '@react-navigation/native';
import {
  AppIcon,
  ArticleImage,
  Button,
  Card,
  ErrorState,
  LoadingState,
  ScreenContainer,
} from '../../components';
import type { FavouritesStackParamList, HomeStackParamList } from '../../navigation/types';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { formatDate } from '../../utils/formatDate';
import { getApiErrorMessage } from '../../utils/getApiErrorMessage';
import { useGetArticleByIdQuery } from './spaceApi';

type DetailsRoute = RouteProp<HomeStackParamList & FavouritesStackParamList, 'Details'>;

export function DetailsScreen() {
  const route = useRoute<DetailsRoute>();
  const { articleId } = route.params;
  const { colors } = useTheme();

  const { data: article, isLoading, isError, error, refetch } =
    useGetArticleByIdQuery(articleId);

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

  if (isLoading) {
    return (
      <ScreenContainer>
        <LoadingState message="Loading article..." />
      </ScreenContainer>
    );
  }

  if (isError || !article) {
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

  return (
    <ScreenContainer scroll>
      <View style={styles.container}>
        <ArticleImage uri={article.image_url} style={styles.heroImage} />

        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.badgeText, { color: colors.primary }]}>
              {article.news_site || 'Space News'}
            </Text>
          </View>
          <Text style={[styles.date, { color: colors.textMuted }]}>
            {formatDate(article.published_at)}
          </Text>
        </View>

        <Text style={[styles.title, { color: colors.text }]}>{article.title}</Text>

        <Text style={[styles.summary, { color: colors.textSecondary }]}>
          {article.summary || 'No summary provided by the publisher.'}
        </Text>

        <Button
          title="Read Full Article"
          icon="external-link"
          onPress={() => {
            void handleOpenSource();
          }}
        />

        <Card style={[styles.hintCard, { backgroundColor: colors.primarySoft, borderColor: colors.primary }]}>
          <View style={styles.hintRow}>
            <AppIcon name="bookmark" size={18} color={colors.primary} />
            <View style={styles.hintTextWrap}>
              <Text style={[styles.hintTitle, { color: colors.text }]}>
                Save to Favourites
              </Text>
              <Text style={[styles.hintBody, { color: colors.textSecondary }]}>
                Favourite this article to keep an offline snapshot and attach personal mission notes or photos.
              </Text>
            </View>
          </View>
        </Card>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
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
  badge: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: {
    ...typography.label,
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
    lineHeight: 24,
  },
  hintCard: {
    padding: spacing.md,
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  hintTextWrap: {
    flex: 1,
    gap: 2,
  },
  hintTitle: {
    ...typography.title,
    fontSize: 15,
  },
  hintBody: {
    ...typography.caption,
  },
});
