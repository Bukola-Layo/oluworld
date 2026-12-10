export const BOOKING_PAGE_PATH = "/book-a-session";

export const DEFAULT_BOOKING_URL =
  "https://calendar.google.com/calendar/appointments/schedules/AcZssZ2eciCJtF7P2EupqGOZygPUsDHBBkufZ7UXB5z61rcatyIRtjnAIFlEmdxMSH5qvyub8SMqvld3?gv=true";

export const DEFAULT_BOOKING_CONTENT = {
  heading: "Let's Create Something Beautiful Together",
  description:
    "Whether you're planning a wedding, celebrating a milestone or capturing a special moment, let's find a time to make it happen.",
  welcomeMessage:
    "Welcome. I look forward to hearing your story and creating photographs you will treasure.",
  bookingTitle: "Book a Session",
  instructions: [
    "Choose a date that works for you.",
    "Select an available time.",
    "Complete your details in Google Calendar to confirm.",
  ],
} as const;

export function getConfiguredBookingUrl(
  siteBookingUrl?: string | null,
): string | null {
  const candidate =
    siteBookingUrl?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_CALENDAR_BOOKING_URL?.trim() ||
    DEFAULT_BOOKING_URL;
  if (!candidate) return null;

  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase();
    const isGoogleAppointments =
      host === "calendar.app.google" ||
      (host === "calendar.google.com" &&
        url.pathname.includes("/appointments"));
    return isGoogleAppointments ? url.toString() : null;
  } catch {
    return null;
  }
}
