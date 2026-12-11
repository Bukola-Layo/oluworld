"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics/track";
import {
  SERVICE_OPTIONS,
  type EnquiryFieldErrors,
  type ServiceOption,
} from "@/lib/validation/enquiry";
import { cn } from "@/lib/utils/cn";

type Status = "idle" | "submitting" | "success" | "error";

type Props = {
  services?: Array<{ title?: string | null }> | null;
  whatsappUrl?: string | null;
  botChallengeSiteKey?: string | null;
};

const initialErrors: EnquiryFieldErrors = {};

function validateClient(values: {
  fullName: string;
  email: string;
  phone: string;
  service: string;
  preferredDate: string;
  location: string;
  budget: string;
  message: string;
}) {
  const errors: EnquiryFieldErrors = {};
  if (values.fullName.trim().length < 2) errors.fullName = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (values.phone && !/^[+\d\s().-]+$/.test(values.phone.trim())) {
    errors.phone = "Please enter a valid phone number.";
  }
  if (values.message.trim().length < 10) {
    errors.message = "Please enter at least 10 characters.";
  }
  return errors;
}

export function EnquiryForm({ services, whatsappUrl, botChallengeSiteKey }: Props) {
  const startedAt = useRef<number | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<EnquiryFieldErrors>(initialErrors);
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    phone: "",
    service: "",
    preferredDate: "",
    location: "",
    budget: "",
    message: "",
    website: "",
  });
  const [botToken, setBotToken] = useState("");
  const turnstileContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (!botChallengeSiteKey || !turnstileContainer.current) return;
    const w = window as Window & {
      turnstile?: {
        render: (
          element: HTMLElement,
          options: {
            sitekey: string;
            callback: (token: string) => void;
            "expired-callback"?: () => void;
            "error-callback"?: () => void;
          },
        ) => number | string;
        reset?: (widgetId: number | string) => void;
      };
    };
    let widget: number | string | undefined;
    let script: HTMLScriptElement | undefined;

    const render = () => {
      if (!w.turnstile || !turnstileContainer.current) return;
      widget = w.turnstile.render(turnstileContainer.current, {
        sitekey: botChallengeSiteKey,
        callback: (token) => setBotToken(token),
        "expired-callback": () => setBotToken(""),
        "error-callback": () => setBotToken(""),
      });
    };

    if (w.turnstile) {
      render();
    } else {
      script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.onload = render;
      document.head.appendChild(script);
    }

    return () => {
      if (w.turnstile && widget !== undefined) w.turnstile.reset?.(widget);
      script?.remove();
    };
  }, [botChallengeSiteKey]);

  const update = (field: keyof typeof values, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clientErrors = validateClient(values);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      track("enquiry_error", { reason: "validation", stage: "client" });
      statusRef.current?.focus();
      return;
    }

    setStatus("submitting");
    setServerError(null);
    track("enquiry_start", { source: "contact-form" });

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...values,
          formStartedAt: startedAt.current ?? Date.now(),
          botToken,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: EnquiryFieldErrors;
      };
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerError(data.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        track("enquiry_error", { reason: "submission", stage: "server" });
        statusRef.current?.focus();
        return;
      }

      setStatus("success");
      setValues({
        fullName: "",
        email: "",
        phone: "",
        service: "",
        preferredDate: "",
        location: "",
        budget: "",
        message: "",
        website: "",
      });
      startedAt.current = Date.now();
      track("enquiry_submit", { source: "contact-form" });
      statusRef.current?.focus();
    } catch {
      setServerError("We could not send your enquiry. Please try again or use a direct contact option.");
      setStatus("error");
      track("enquiry_error", { reason: "network", stage: "client" });
      statusRef.current?.focus();
    }
  };

  const serviceOptions: ServiceOption[] = [...SERVICE_OPTIONS];
  for (const item of services ?? []) {
    if (item.title && !(serviceOptions as readonly string[]).includes(item.title)) {
      serviceOptions.push(item.title as ServiceOption);
    }
  }

  const fieldClass =
    "border-ash/60 bg-transparent text-fg placeholder:text-stone/70 focus:border-accent focus:ring-accent/30 mt-2 w-full border px-4 py-3 text-sm outline-none focus:ring-2";
  const labelClass = "text-fg/80 block text-xs font-medium tracking-[0.12em] uppercase";

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className={labelClass}>Full name *</label>
          <input id="fullName" name="fullName" autoComplete="name" required value={values.fullName} onChange={(e) => update("fullName", e.target.value)} className={fieldClass} aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? "fullName-error" : undefined} />
          {errors.fullName ? <p id="fullName-error" className="text-accent mt-1 text-xs">{errors.fullName}</p> : null}
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email *</label>
          <input id="email" name="email" type="email" autoComplete="email" required value={values.email} onChange={(e) => update("email", e.target.value)} className={fieldClass} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} />
          {errors.email ? <p id="email-error" className="text-accent mt-1 text-xs">{errors.email}</p> : null}
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>Phone</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" value={values.phone} onChange={(e) => update("phone", e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="service" className={labelClass}>Service</label>
          <select id="service" name="service" value={values.service} onChange={(e) => update("service", e.target.value)} className={fieldClass}>
            <option value="">Select a service</option>
            {serviceOptions.map((service) => (
              <option key={service} value={service}>{service}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="preferredDate" className={labelClass}>Preferred date</label>
          <input id="preferredDate" name="preferredDate" type="date" value={values.preferredDate} onChange={(e) => update("preferredDate", e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="location" className={labelClass}>Location</label>
          <input id="location" name="location" autoComplete="address-level2" value={values.location} onChange={(e) => update("location", e.target.value)} className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="budget" className={labelClass}>Budget</label>
          <input id="budget" name="budget" value={values.budget} onChange={(e) => update("budget", e.target.value)} className={fieldClass} />
        </div>
      </div>

      <div>
        <label htmlFor="message" className={labelClass}>Message *</label>
        <textarea id="message" name="message" rows={6} required value={values.message} onChange={(e) => update("message", e.target.value)} className={cn(fieldClass, "resize-y")} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "message-error" : undefined} />
        {errors.message ? <p id="message-error" className="text-accent mt-1 text-xs">{errors.message}</p> : null}
      </div>

      <div className="absolute left-[-9999px]" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => update("website", e.target.value)} />
      </div>

      {botChallengeSiteKey ? <div ref={turnstileContainer} className="min-h-[65px]" /> : null}

      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="sr-only">
        {status === "success" ? "Your enquiry has been sent." : status === "error" ? (serverError ?? "Submission failed.") : ""}
      </div>

      {status === "success" ? (
        <p className="border-accent/40 bg-accent/10 text-fg border px-4 py-3 text-sm">
          Thank you. Your enquiry has been sent. I&apos;ll be in touch soon.
          {whatsappUrl ? (
            <a href={whatsappUrl} target="_blank" rel="noreferrer" className="ml-2 underline">
              Message on WhatsApp instead
            </a>
          ) : null}
        </p>
      ) : null}
      {status === "error" && serverError ? (
        <p className="border-accent/40 bg-accent/10 text-fg border px-4 py-3 text-sm">{serverError}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="bg-ink text-bone hover:bg-accent focus-visible:bg-accent dark:bg-bone dark:text-ink dark:hover:bg-accent dark:hover:text-bone dark:focus-visible:bg-accent dark:focus-visible:text-bone inline-flex min-h-11 items-center justify-center rounded-full px-6 py-3 text-sm font-medium transition-colors disabled:opacity-60"
        >
          {status === "submitting" ? "Sending…" : "Send enquiry"}
        </button>
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => track("whatsapp_click", { location: "contact-form" })}
            className="text-fg/80 hover:text-fg text-sm underline"
          >
            Prefer WhatsApp?
          </a>
        ) : null}
      </div>
    </form>
  );
}

