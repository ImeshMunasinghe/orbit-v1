import React, { useState } from 'react';
import { Image, StyleSheet, View, type ImageStyle, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AppIcon } from './AppIcon';

interface ArticleImageProps {
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
}

export function ArticleImage({
  uri,
  style,
  imageStyle,
  accessibilityLabel = 'Article cover image',
}: ArticleImageProps) {
  const { colors } = useTheme();
  const [hasError, setHasError] = useState(false);

  const showFallback = !uri || uri.trim().length === 0 || hasError;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.imagePlaceholder },
        style,
      ]}
      accessibilityLabel={accessibilityLabel}
    >
      {showFallback ? (
        <AppIcon name="image" size={28} color={colors.textMuted} />
      ) : (
        <Image
          source={{ uri }}
          style={[styles.image, imageStyle]}
          resizeMode="cover"
          onError={() => setHasError(true)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
