import "server-only";

import { getSiteSettings } from "@/lib/sanity/data";
import type { EnquiryPayload } from "@/lib/validation/enquiry";
import { stripHeaderValue } from "@/lib/validation/enquiry";

export async function sendEnquiryEmail(payload: EnquiryPayload) {
  const to =
    process.env.ENQUIRY_TO_EMAIL || (await getSiteSettings())?.contactEmail;

  if (!to) {
    throw new Error("Enquiry recipient is not configured.");
  }

  const safeName = stripHeaderValue(payload.fullName) || "Website visitor";
  const subject = `New enquiry from ${safeName}`.slice(0, 120);

  const lines: Array<[string, string | undefined]> = [
    ["Name", payload.fullName],
    ["Email", payload.email],
    ["Phone", payload.phone],
    ["Service", payload.service],
    ["Preferred date", payload.preferredDate],
    ["Location", payload.location],
    ["Budget", payload.budget],
    ["Message", payload.message],
  ];

  const message = lines
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");

  const res = await fetch(
    `https://formsubmit.co/ajax/${encodeURIComponent(to)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: payload.fullName,
        email: payload.email,
        _subject: subject,
        _template: "table",
        _captcha: "false",
        message,
      }),
      cache: "no-store",
    },
  );

  if (!res.ok) {
    throw new Error("Email provider error.");
  }

  const data = (await res.json()) as { success?: unknown; message?: string };
  if (String(data.success) !== "true") {
    throw new Error(data.message ?? "Email provider refused the submission.");
  }
}
