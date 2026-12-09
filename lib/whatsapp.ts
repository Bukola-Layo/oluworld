export const WHATSAPP_DEFAULT_MESSAGE =
  "Hello Oluworld Photography! I visited your website and would like to make an enquiry about your photography services.";

export function getWhatsAppPhoneNumber(): string | null {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_PHONE_NUMBER?.trim() ?? "";
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, "");
  // WhatsApp expects country code + number, no leading +/00/0 formatting artifacts.
  const normalized = digits.replace(/^00/, "");
  if (normalized.length < 8) return null;
  return normalized;
}

export function getWhatsAppUrl(message: string = WHATSAPP_DEFAULT_MESSAGE): string | null {
  const phone = getWhatsAppPhoneNumber();
  if (!phone) return null;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
