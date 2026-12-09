import "server-only";

import type { EnquiryPayload } from "@/lib/validation/enquiry";
import { stripHeaderValue } from "@/lib/validation/enquiry";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendEnquiryEmail(payload: EnquiryPayload) {
  const apiKey = process.env.EMAIL_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  const from = process.env.ENQUIRY_FROM_EMAIL;

  if (!apiKey || !to || !from) {
    throw new Error("Email delivery is not configured.");
  }

  const safeName = stripHeaderValue(payload.fullName) || "Website visitor";
  const subject = `New enquiry from ${safeName}`.slice(0, 120);
  const replyTo = stripHeaderValue(payload.email);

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

  const text = lines
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n");

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.5;color:#111">
      <h2 style="margin:0 0 16px">New website enquiry</h2>
      <table cellpadding="0" cellspacing="0" style="border-collapse:collapse">
        ${lines
          .filter(([, value]) => value)
          .map(
            ([label, value]) => `
          <tr>
            <td style="padding:6px 16px 6px 0;vertical-align:top;font-weight:600">${escapeHtml(label)}</td>
            <td style="padding:6px 0;vertical-align:top;white-space:pre-wrap">${escapeHtml(value ?? "")}</td>
          </tr>`,
          )
          .join("")}
      </table>
    </div>
  `;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, reply_to: replyTo, text, html }),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Email provider error.");
  }
}
