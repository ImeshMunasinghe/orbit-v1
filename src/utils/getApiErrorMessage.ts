export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (!error) return fallback;

  if (typeof error === 'string') return error;

  if (typeof error === 'object') {
    const err = error as Record<string, unknown>;
    if (typeof err.data === 'object' && err.data !== null) {
      const data = err.data as Record<string, unknown>;
      if (typeof data.message === 'string' && data.message.trim().length > 0) {
        return data.message;
      }
      if (typeof data.detail === 'string' && data.detail.trim().length > 0) {
        return data.detail;
      }
    }
    if (typeof err.error === 'string' && err.error.trim().length > 0) {
      return err.error;
    }
    if (typeof err.message === 'string' && err.message.trim().length > 0) {
      return err.message;
    }
  }

  return fallback;
}
