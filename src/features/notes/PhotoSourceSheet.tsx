import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';

interface PhotoSourceSheetProps {
  visible: boolean;
  onClose: () => void;
  onTakePhoto: () => void;
  onChooseGallery: () => void;
}

export function PhotoSourceSheet({
  visible,
  onClose,
  onTakePhoto,
  onChooseGallery,
}: PhotoSourceSheetProps) {
  const { colors } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.title, { color: colors.text }]}>Attach Photo</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Choose a photo source for this saved article.
          </Text>

          <View style={styles.actions}>
            <Button
              title="Take Photo"
              icon="camera"
              onPress={() => {
                onClose();
                onTakePhoto();
              }}
            />
            <Button
              title="Choose from Gallery"
              icon="image"
              variant="secondary"
              onPress={() => {
                onClose();
                onChooseGallery();
              }}
            />
            <Button
              title="Cancel"
              variant="outline"
              onPress={onClose}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
    padding: spacing.lg,
  },
  sheet: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    ...typography.h2,
  },
  subtitle: {
    ...typography.caption,
    marginBottom: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
  },
});
