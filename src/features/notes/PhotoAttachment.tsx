import React, { useState } from 'react';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch } from '../../app/hooks';
import { AppIcon, Button, Card } from '../../components';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { deleteNotePhoto } from './notesSlice';
import { PhotoSourceSheet } from './PhotoSourceSheet';
import { deletePhotoFile, getPhotoUri } from './photoStorage';
import { usePhotoPicker } from './usePhotoPicker';

interface PhotoAttachmentProps {
  userId: number | string;
  articleId: number;
  photoFilename?: string;
}

export function PhotoAttachment({
  userId,
  articleId,
  photoFilename,
}: PhotoAttachmentProps) {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const [sheetVisible, setSheetVisible] = useState(false);

  const { isPicking, pickFromCamera, pickFromGallery } = usePhotoPicker({
    userId,
    articleId,
    currentFilename: photoFilename,
  });

  const photoUri = getPhotoUri(photoFilename);

  const handleRemove = () => {
    Alert.alert('Remove Photo', 'Delete this attached photo from your device?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          void deletePhotoFile(photoFilename);
          dispatch(deleteNotePhoto({ userId, articleId }));
        },
      },
    ]);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppIcon name="camera" size={18} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>Photo Attachment</Text>
      </View>

      {photoUri ? (
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: photoUri }}
            style={[styles.preview, { backgroundColor: colors.imagePlaceholder }]}
            resizeMode="cover"
          />
          <View style={styles.buttonRow}>
            <Button
              title="Replace"
              icon="refresh-cw"
              variant="secondary"
              loading={isPicking}
              onPress={() => setSheetVisible(true)}
              style={styles.flexButton}
            />
            <Button
              title="Remove"
              icon="trash-2"
              variant="outline"
              disabled={isPicking}
              onPress={handleRemove}
              style={styles.flexButton}
            />
          </View>
        </View>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Attach a launch photo, diagram, or personal snapshot to this saved article.
          </Text>
          <Button
            title="Attach Photo"
            icon="plus"
            variant="secondary"
            loading={isPicking}
            onPress={() => setSheetVisible(true)}
          />
        </View>
      )}

      <PhotoSourceSheet
        visible={sheetVisible}
        onClose={() => setSheetVisible(false)}
        onTakePhoto={() => {
          void pickFromCamera();
        }}
        onChooseGallery={() => {
          void pickFromGallery();
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
  },
  previewContainer: {
    gap: spacing.md,
  },
  preview: {
    width: '100%',
    height: 200,
    borderRadius: radius.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexButton: {
    flex: 1,
  },
  emptyContainer: {
    gap: spacing.md,
  },
  emptyText: {
    ...typography.caption,
  },
});
