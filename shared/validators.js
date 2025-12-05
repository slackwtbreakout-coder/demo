const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(rawEmail = "") {
  return String(rawEmail).trim().toLowerCase();
}

export function isEmail(value) {
  return EMAIL_REGEX.test(String(value).trim());
}
