export const MAX_NOTE_LENGTH = 280;

export interface NoteValidationResult {
  valid: boolean;
  value?: string;
  error?: string;
}

export function validateNoteText(rawText: string): NoteValidationResult {
  const trimmed = rawText.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Note cannot be empty.' };
  }
  if (trimmed.length > MAX_NOTE_LENGTH) {
    return {
      valid: false,
      error: `Note must be ${MAX_NOTE_LENGTH} characters or fewer.`,
    };
  }
  return { valid: true, value: trimmed };
}
