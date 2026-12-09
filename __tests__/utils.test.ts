import { MAX_NOTE_LENGTH, validateNoteText } from '../src/features/notes/noteValidation';
import { formatDate, formatRelativeDate } from '../src/utils/formatDate';
import { getApiErrorMessage } from '../src/utils/getApiErrorMessage';
import { truncate } from '../src/utils/truncate';

describe('utils and noteValidation', () => {
  it('formats valid ISO dates and falls back on invalid input', () => {
    expect(formatDate('2026-12-09T10:00:00Z')).toContain('2026');
    expect(formatDate('not-a-date')).toBe('Unknown date');
    expect(formatDate(null)).toBe('Unknown date');
  });

  it('formats recent dates relatively and older dates cleanly', () => {
    const now = new Date('2026-12-09T12:00:00Z');
    expect(formatRelativeDate('2026-12-09T11:59:40Z', now)).toBe('Just now');
    expect(formatRelativeDate('2026-12-09T11:30:00Z', now)).toBe('30m ago');
    expect(formatRelativeDate('2026-12-09T09:00:00Z', now)).toBe('3h ago');
    expect(formatRelativeDate('2026-12-08T10:00:00Z', now)).toBe('Yesterday');
    expect(formatRelativeDate('2026-12-05T10:00:00Z', now)).toBe('4d ago');
    expect(formatRelativeDate('2026-11-20T10:00:00Z', now)).toContain('2026');
    expect(formatRelativeDate('invalid', now)).toBe('Unknown date');
  });

  it('truncates long strings cleanly', () => {
    expect(truncate('Short text', 20)).toBe('Short text');
    const result = truncate('A very long spaceflight headline that exceeds the limit', 25);
    expect(result.length).toBeLessThanOrEqual(25);
    expect(result.endsWith('...')).toBe(true);
  });

  it('extracts API error messages from RTK Query error shapes', () => {
    expect(getApiErrorMessage({ data: { message: 'Invalid credentials' } })).toBe(
      'Invalid credentials',
    );
    expect(getApiErrorMessage({ error: 'Network error' })).toBe('Network error');
    expect(getApiErrorMessage(undefined, 'Fallback')).toBe('Fallback');
  });

  it('validates personal notes (trimmed, non-empty, <= 280 chars)', () => {
    expect(validateNoteText('   ')).toEqual({
      valid: false,
      error: 'Note cannot be empty.',
    });
    expect(validateNoteText('a'.repeat(MAX_NOTE_LENGTH + 1)).valid).toBe(false);
    expect(validateNoteText('  Booster landing confirmed  ')).toEqual({
      valid: true,
      value: 'Booster landing confirmed',
    });
  });
});
