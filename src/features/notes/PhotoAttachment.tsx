import React, { useState } from 'react';
import { Alert, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppDispatch } from '../../app/hooks';
import { AppIcon, Button, Card, IconButton } from '../../components';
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

export function PhotoAttachment({ userId, articleId, photoFilename }: PhotoAttachmentProps) {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const [sheetVisible, setSheetVisible] = useState(false);
  const [lightboxVisible, setLightboxVisible] = useState(false);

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
          <Pressable
            onPress={() => setLightboxVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="View full screen photo"
          >
            <Image
              source={{ uri: photoUri }}
              style={[styles.preview, { backgroundColor: colors.imagePlaceholder }]}
              resizeMode="cover"
            />
          </Pressable>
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
        <Button
          title="Attach Photo"
          icon="plus"
          variant="secondary"
          loading={isPicking}
          onPress={() => setSheetVisible(true)}
        />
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

      {photoUri ? (
        <Modal
          visible={lightboxVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setLightboxVisible(false)}
        >
          <View style={styles.lightboxBackdrop}>
            <View style={styles.lightboxHeader}>
              <IconButton
                icon="x"
                size={24}
                color="#FFFFFF"
                onPress={() => setLightboxVisible(false)}
                accessibilityLabel="Close full screen photo"
              />
            </View>
            <Image source={{ uri: photoUri }} style={styles.lightboxImage} resizeMode="contain" />
          </View>
        </Modal>
      ) : null}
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
  lightboxBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    justifyContent: 'center',
  },
  lightboxHeader: {
    position: 'absolute',
    top: 44,
    right: spacing.md,
    zIndex: 10,
  },
  lightboxImage: {
    width: '100%',
    height: '80%',
  },
});
