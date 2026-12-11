export const WHATSAPP_DEFAULT_MESSAGE =
  "Hello Oluworld Photography! I visited your website and would like to make an enquiry about your photography services.";

export function normalizeWhatsAppPhoneNumber(
  raw: string | null | undefined,
): string | null {
  const value = raw?.trim() ?? "";
  if (!value) return null;
  const digits = value.replace(/[^\d]/g, "");
  // WhatsApp expects country code + number, no leading +/00/0 formatting artifacts.
  const normalized = digits.replace(/^00/, "");
  if (normalized.length < 8) return null;
  return normalized;
}

export function getWhatsAppPhoneNumber(): string | null {
  return normalizeWhatsAppPhoneNumber(
    process.env.NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER,
  );
}

export function getWhatsAppUrl(
  message: string = WHATSAPP_DEFAULT_MESSAGE,
  phoneNumber?: string | null,
): string | null {
  const phone = normalizeWhatsAppPhoneNumber(phoneNumber) ?? getWhatsAppPhoneNumber();
  if (!phone) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
