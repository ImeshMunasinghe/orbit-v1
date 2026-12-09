export function truncate(text?: string | null, maxLength = 120): string {
  if (!text) return '';
  const normalized = text.trim().replace(/\s+/g, ' ');
  if (normalized.length <= maxLength) return normalized;
  if (maxLength <= 3) return normalized.slice(0, maxLength);

  const sliced = normalized.slice(0, maxLength - 3);
  const lastSpace = sliced.lastIndexOf(' ');
  if (lastSpace > Math.floor((maxLength - 3) * 0.6)) {
    return `${sliced.slice(0, lastSpace)}...`;
  }
  return `${sliced}...`;
}
