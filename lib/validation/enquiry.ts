export const SERVICE_OPTIONS = [
  "Wedding",
  "Engagement",
  "Portrait",
  "Fashion",
  "Corporate",
  "Event",
  "Cinematography",
  "360 Booth Experience",
  "Content Creation",
  "Retouching",
  "Other",
] as const;

export type ServiceOption = (typeof SERVICE_OPTIONS)[number];

export type EnquiryPayload = {
  fullName: string;
  email: string;
  phone?: string;
  service?: ServiceOption;
  preferredDate?: string;
  location?: string;
  budget?: string;
  message: string;
};

export type EnquiryInput = EnquiryPayload & {
  website?: string;
  botToken?: string;
  formStartedAt?: number;
};

export type EnquiryFieldErrors = Partial<Record<keyof EnquiryInput, string>>;

type ParseResult =
  | { success: true; data: EnquiryInput }
  | { success: false; errors: EnquiryFieldErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d\s().-]+$/;

function clean(value: unknown) {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim();
}

function optional(value: unknown, max: number) {
  const v = clean(value);
  if (!v) return undefined;
  return v.length > max ? v.slice(0, max) : v;
}

export function parseEnquiry(input: unknown): ParseResult {
  const raw =
    input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const errors: EnquiryFieldErrors = {};

  const fullName = clean(raw.fullName);
  const email = clean(raw.email).toLowerCase();
  const phone = optional(raw.phone, 30);
  const serviceRaw = optional(raw.service, 40);
  const preferredDate = optional(raw.preferredDate, 40);
  const location = optional(raw.location, 100);
  const budget = optional(raw.budget, 50);
  const message = clean(raw.message);
  const website = optional(raw.website, 120);
  const botToken = optional(raw.botToken, 4000);
  const formStartedAt =
    typeof raw.formStartedAt === "number" && Number.isFinite(raw.formStartedAt)
      ? Math.trunc(raw.formStartedAt)
      : undefined;

  if (fullName.length < 2 || fullName.length > 100) {
    errors.fullName = "Please enter your full name.";
  }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    errors.email = "Please enter a valid email address.";
  }
  if (phone && !PHONE_RE.test(phone)) {
    errors.phone = "Please enter a valid phone number.";
  }
  let service: ServiceOption | undefined;
  if (serviceRaw) {
    if ((SERVICE_OPTIONS as readonly string[]).includes(serviceRaw)) {
      service = serviceRaw as ServiceOption;
    } else {
      errors.service = "Please select a valid service.";
    }
  }
  if (preferredDate && Number.isNaN(Date.parse(preferredDate))) {
    errors.preferredDate = "Please enter a valid date.";
  }
  if (message.length < 10 || message.length > 3000) {
    errors.message = "Please enter a message (10–3000 characters).";
  }

  if (Object.keys(errors).length > 0) {
    return { success: false, errors };
  }

  return {
    success: true,
    data: {
      fullName,
      email,
      phone,
      service,
      preferredDate,
      location,
      budget,
      message,
      website,
      botToken,
      formStartedAt,
    },
  };
}

export function stripHeaderValue(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim();
}
