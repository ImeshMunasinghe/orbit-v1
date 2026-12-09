import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/tokens';

export function ArticleSkeleton() {
  const { colors } = useTheme();
  const blockBg = colors.imagePlaceholder;

  return (
    <View style={styles.container}>
      <View
        style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={[styles.heroImage, { backgroundColor: blockBg }]} />
        <View style={styles.heroBody}>
          <View style={[styles.lineShort, { backgroundColor: blockBg }]} />
          <View style={[styles.lineFull, { backgroundColor: blockBg }]} />
          <View style={[styles.lineMedium, { backgroundColor: blockBg }]} />
        </View>
      </View>

      {[0, 1, 2].map((key) => (
        <View
          key={key}
          style={[
            styles.compactCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.thumb, { backgroundColor: blockBg }]} />
          <View style={styles.compactBody}>
            <View style={[styles.lineShort, { backgroundColor: blockBg }]} />
            <View style={[styles.lineFull, { backgroundColor: blockBg }]} />
            <View style={[styles.lineMedium, { backgroundColor: blockBg }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  heroCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: 180,
  },
  heroBody: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  compactCard: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.md,
    alignItems: 'center',
  },
  thumb: {
    width: 92,
    height: 92,
    borderRadius: radius.md,
  },
  compactBody: {
    flex: 1,
    gap: spacing.sm,
  },
  lineShort: {
    height: 10,
    width: '40%',
    borderRadius: 5,
  },
  lineFull: {
    height: 14,
    width: '95%',
    borderRadius: 6,
  },
  lineMedium: {
    height: 14,
    width: '70%',
    borderRadius: 6,
  },
});
