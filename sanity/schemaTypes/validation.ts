export function validateLink(value?: string | null): true | string {
  if (!value) return true;
  if (/^(https?:\/\/|mailto:|tel:|\/)/.test(value)) return true;
  return "Use a full https:// link, mailto:, tel:, or a path starting with /.";
}

export function validateExternalUrl(value?: string | null): true | string {
  if (!value) return true;
  if (/^https?:\/\//.test(value)) return true;
  return "Use a full https:// or http:// URL.";
}

export function validateEmail(value?: string | null): true | string {
  if (!value) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return true;
  return "Enter a valid email address.";
}
