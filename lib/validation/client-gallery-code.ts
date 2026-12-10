export function normalizeAccessCode(value: unknown) {
  if (typeof value !== "string") return "";
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .trim();
}

export function isValidAccessCode(value: unknown) {
  const code = normalizeAccessCode(value);
  return code.length >= 6 && code.length <= 24;
}
