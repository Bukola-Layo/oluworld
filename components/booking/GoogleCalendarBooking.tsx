"use client";

import { useState } from "react";
import { CtaLink } from "@/components/ui/CtaLink";

type GoogleCalendarBookingProps = {
  bookingUrl?: string | null;
  title?: string;
};

function CalendarPlaceholderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6 text-stone" aria-hidden="true">
      <path d="M8 2v4M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}

export function GoogleCalendarBooking({ bookingUrl, title = "Schedule a session" }: GoogleCalendarBookingProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (!bookingUrl) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center px-6 py-12 text-center">
        <div className="bg-ash/30 flex h-14 w-14 items-center justify-center rounded-full">
          <CalendarPlaceholderIcon />
        </div>
        <h3 className="font-display mt-6 text-2xl leading-tight tracking-tight">Booking calendar coming soon</h3>
        <p className="text-stone mt-3 max-w-md text-sm leading-relaxed">
          The online booking schedule is being connected. In the meantime, please send an enquiry and we’ll confirm a time with you.
        </p>
        <div className="mt-8">
          <CtaLink href="/contact" variant="primary">Send an enquiry</CtaLink>
        </div>
      </div>
    );
  }

  if (failed) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center px-6 py-12 text-center">
        <div className="bg-ash/30 flex h-14 w-14 items-center justify-center rounded-full">
          <CalendarPlaceholderIcon />
        </div>
        <h3 className="font-display mt-6 text-2xl leading-tight tracking-tight">Open the booking calendar</h3>
        <p className="text-stone mt-3 max-w-md text-sm leading-relaxed">
          The booking schedule couldn’t be displayed here. You can open it directly in Google Calendar to choose a time.
        </p>
        <div className="mt-8">
          <CtaLink href={bookingUrl} variant="primary">Open booking page</CtaLink>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-[640px] w-full bg-bone/40 sm:min-h-[720px]">
      {!loaded ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center" aria-hidden="true">
          <div className="bg-ash/30 h-10 w-10 animate-pulse rounded-full" />
          <p className="text-stone text-sm">Loading available times…</p>
        </div>
      ) : null}
      <iframe
        src={bookingUrl}
        title={title}
        className="relative z-10 h-[640px] w-full border-0 sm:h-[720px]"
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
      />
      <div className="border-ash/50 flex items-center justify-between gap-4 border-t px-4 py-3">
        <p className="text-stone text-xs">Powered by Google Calendar</p>
        <a href={bookingUrl} target="_blank" rel="noreferrer" className="text-fg hover:text-accent text-xs underline underline-offset-4 transition-colors">
          Open in Google Calendar
        </a>
      </div>
    </div>
  );
}
