const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:'"]+@[^\s@<>()[\]\\,;:'"]+\.[^\s@<>()[\]\\,;:'"]{2,}$/;

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 5 || trimmed.length > 254) return false;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return false;
  return EMAIL_PATTERN.test(trimmed);
}
