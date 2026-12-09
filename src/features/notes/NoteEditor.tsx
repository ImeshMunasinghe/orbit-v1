import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppIcon, Button, Card } from '../../components';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, typography } from '../../theme/tokens';
import { formatDate } from '../../utils/formatDate';
import { MAX_NOTE_LENGTH, validateNoteText } from './noteValidation';

interface NoteEditorProps {
  noteText?: string;
  updatedAt?: string;
  onSave: (text: string) => void;
  onDelete: () => void;
}

export function NoteEditor({ noteText, updatedAt, onSave, onDelete }: NoteEditorProps) {
  const { colors } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(noteText ?? '');
  const [error, setError] = useState<string | null>(null);

  const startEditing = () => {
    setDraft(noteText ?? '');
    setError(null);
    setIsEditing(true);
  };

  const handleSave = () => {
    const result = validateNoteText(draft);
    if (!result.valid || !result.value) {
      setError(result.error ?? 'Invalid note.');
      return;
    }
    onSave(result.value);
    setIsEditing(false);
    setError(null);
  };

  const handleDelete = () => {
    Alert.alert('Delete Note', 'Remove your personal note from this article?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          onDelete();
          setIsEditing(false);
          setDraft('');
        },
      },
    ]);
  };

  const remaining = MAX_NOTE_LENGTH - draft.length;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <AppIcon name="file-text" size={18} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Personal Note</Text>
        </View>
        {updatedAt && noteText && !isEditing ? (
          <Text style={[styles.timestamp, { color: colors.textMuted }]}>
            {formatDate(updatedAt)}
          </Text>
        ) : null}
      </View>

      {isEditing ? (
        <View style={styles.editor}>
          <TextInput
            value={draft}
            onChangeText={(value) => {
              setDraft(value);
              if (error) setError(null);
            }}
            placeholder="Write a personal note or launch takeaway..."
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={MAX_NOTE_LENGTH}
            textAlignVertical="top"
            style={[
              styles.input,
              {
                color: colors.text,
                backgroundColor: colors.background,
                borderColor: error ? colors.danger : colors.border,
              },
            ]}
          />
          <View style={styles.counterRow}>
            <Text style={[styles.errorText, { color: colors.danger }]}>{error ?? ''}</Text>
            <Text
              style={[
                styles.counter,
                { color: remaining <= 20 ? colors.warning : colors.textMuted },
              ]}
            >
              {draft.length}/{MAX_NOTE_LENGTH}
            </Text>
          </View>
          <View style={styles.buttonRow}>
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => {
                setIsEditing(false);
                setDraft(noteText ?? '');
                setError(null);
              }}
              style={styles.flexButton}
            />
            <Button
              title="Save Note"
              icon="check"
              onPress={handleSave}
              style={styles.flexButton}
            />
          </View>
        </View>
      ) : noteText ? (
        <View style={styles.viewMode}>
          <Text style={[styles.noteBody, { color: colors.textSecondary }]}>{noteText}</Text>
          <View style={styles.buttonRow}>
            <Button
              title="Edit"
              icon="edit-2"
              variant="secondary"
              onPress={startEditing}
              style={styles.flexButton}
            />
            <Button
              title="Delete"
              icon="trash-2"
              variant="outline"
              onPress={handleDelete}
              style={styles.flexButton}
            />
          </View>
        </View>
      ) : (
        <View style={styles.emptyMode}>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            No personal note yet. Capture your thoughts or mission takeaways here.
          </Text>
          <Button
            title="Add Note"
            icon="plus"
            variant="secondary"
            onPress={startEditing}
          />
        </View>
      )}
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
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.title,
  },
  timestamp: {
    ...typography.caption,
  },
  editor: {
    gap: spacing.sm,
  },
  input: {
    minHeight: 110,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    ...typography.body,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  errorText: {
    ...typography.caption,
    flex: 1,
  },
  counter: {
    ...typography.caption,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flexButton: {
    flex: 1,
  },
  viewMode: {
    gap: spacing.md,
  },
  noteBody: {
    ...typography.body,
    lineHeight: 22,
  },
  emptyMode: {
    gap: spacing.md,
  },
  emptyText: {
    ...typography.caption,
  },
});
