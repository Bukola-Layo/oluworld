"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics/track";
import { cn } from "@/lib/utils/cn";

type Status = "idle" | "submitting" | "success" | "error";

type Props = {
  contactEmail?: string | null;
  whatsappUrl?: string | null;
  botChallengeSiteKey?: string | null;
};

type FormValues = {
  firstName: string;
  lastName: string;
  email: string;
  instagram: string;
  phone: string;
  weddingDate: string;
  weddingLocation: string;
  receptionDate: string;
  receptionLocation: string;
  weddingDetails: string;
  aboutYou: string;
  drawsYou: string;
  website: string;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const initialValues: FormValues = {
  firstName: "",
  lastName: "",
  email: "",
  instagram: "",
  phone: "",
  weddingDate: "",
  weddingLocation: "",
  receptionDate: "",
  receptionLocation: "",
  weddingDetails: "",
  aboutYou: "",
  drawsYou: "",
  website: "",
};

function validateClient(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  if (values.firstName.trim().length < 1) {
    errors.firstName = "Please enter your first name.";
  }
  if (values.lastName.trim().length < 1) {
    errors.lastName = "Please enter your last name.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Please enter a valid email address.";
  }
  if (!values.phone.trim()) {
    errors.phone = "Please enter your phone number.";
  } else if (!/^[+\d\s().-]+$/.test(values.phone.trim())) {
    errors.phone = "Please enter a valid phone number.";
  }
  if (!values.weddingDate.trim()) {
    errors.weddingDate = "Please select your wedding date.";
  } else if (Number.isNaN(Date.parse(values.weddingDate))) {
    errors.weddingDate = "Please enter a valid date.";
  }
  if (
    values.receptionDate.trim() &&
    Number.isNaN(Date.parse(values.receptionDate))
  ) {
    errors.receptionDate = "Please enter a valid date.";
  }
  if (values.weddingLocation.trim().length < 1) {
    errors.weddingLocation = "Please enter your wedding location.";
  }
  return errors;
}

function mapServerErrors(serverErrors?: Record<string, string>): FieldErrors {
  if (!serverErrors) return {};
  const mapped: FieldErrors = {};
  if (serverErrors.fullName) mapped.firstName = serverErrors.fullName;
  if (serverErrors.email) mapped.email = serverErrors.email;
  if (serverErrors.phone) mapped.phone = serverErrors.phone;
  if (serverErrors.preferredDate) mapped.weddingDate = serverErrors.preferredDate;
  if (serverErrors.location) mapped.weddingLocation = serverErrors.location;
  return mapped;
}

function composeMessage(values: FormValues) {
  const sections = [
    `Wedding enquiry from ${values.firstName.trim()} ${values.lastName.trim()}`,
    values.instagram.trim() ? `Instagram: ${values.instagram.trim()}` : "",
    values.receptionDate.trim()
      ? `Reception date: ${values.receptionDate.trim()}`
      : "",
    values.receptionLocation.trim()
      ? `Reception location: ${values.receptionLocation.trim()}`
      : "",
    values.weddingDetails.trim()
      ? `Tell us about your wedding: ${values.weddingDetails.trim()}`
      : "",
    values.aboutYou.trim()
      ? `Tell us all about you two!: ${values.aboutYou.trim()}`
      : "",
    values.drawsYou.trim()
      ? `What draws you to our work?: ${values.drawsYou.trim()}`
      : "",
  ].filter(Boolean);

  return sections.join("\n").slice(0, 3000);
}

export function EnquiryForm({
  contactEmail,
  whatsappUrl,
  botChallengeSiteKey,
}: Props) {
  const startedAt = useRef<number | null>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [values, setValues] = useState<FormValues>(initialValues);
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
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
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

  const update = (field: keyof FormValues, value: string) => {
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
          fullName: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          service: "Wedding",
          preferredDate: values.weddingDate,
          location: values.weddingLocation.trim(),
          message: composeMessage(values),
          website: values.website,
          formStartedAt: startedAt.current ?? Date.now(),
          botToken,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (!res.ok || !data.ok) {
        setErrors(mapServerErrors(data.fieldErrors));
        setServerError(data.error ?? "Something went wrong. Please try again.");
        setStatus("error");
        track("enquiry_error", { reason: "submission", stage: "server" });
        statusRef.current?.focus();
        return;
      }

      setStatus("success");
      setValues(initialValues);
      startedAt.current = Date.now();
      track("enquiry_submit", { source: "contact-form" });
      statusRef.current?.focus();
    } catch {
      setServerError(
        "We could not send your enquiry. Please try again or use a direct contact option.",
      );
      setStatus("error");
      track("enquiry_error", { reason: "network", stage: "client" });
      statusRef.current?.focus();
    }
  };

  const labelClass = "block font-sans text-sm font-medium text-fg";
  const required = (
    <span className="text-accent" aria-hidden="true">
      *
    </span>
  );
  const fieldClass =
    "border-ash/70 bg-transparent text-fg placeholder:text-stone/60 focus:border-accent focus-visible:outline-2 focus-visible:outline-accent mt-1.5 w-full rounded border p-2 font-sans text-sm outline-none";

  const renderError = (field: keyof FormValues) =>
    errors[field] ? (
      <p className="text-accent mt-1 font-sans text-xs">{errors[field]}</p>
    ) : null;

  return (
    <form onSubmit={onSubmit} className="space-y-4 font-sans" noValidate>
      <div className="flex gap-4">
        <div className="w-full">
          <label htmlFor="firstName" className={labelClass}>
            First Name{required}
          </label>
          <input
            id="firstName"
            name="firstName"
            required
            autoComplete="given-name"
            placeholder="John"
            value={values.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            className={fieldClass}
            aria-invalid={Boolean(errors.firstName)}
            aria-describedby={errors.firstName ? "firstName-error" : undefined}
          />
          {renderError("firstName")}
        </div>
        <div className="w-full">
          <label htmlFor="lastName" className={labelClass}>
            Last Name{required}
          </label>
          <input
            id="lastName"
            name="lastName"
            required
            autoComplete="family-name"
            placeholder="Doe"
            value={values.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            className={fieldClass}
            aria-invalid={Boolean(errors.lastName)}
            aria-describedby={errors.lastName ? "lastName-error" : undefined}
          />
          {renderError("lastName")}
        </div>
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          Email{required}
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="example@gmail.com"
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          className={fieldClass}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {renderError("email")}
      </div>

      <div>
        <label htmlFor="instagram" className={labelClass}>
          Instagram Handle
        </label>
        <input
          id="instagram"
          name="instagram"
          placeholder="@yourhandle"
          value={values.instagram}
          onChange={(e) => update("instagram", e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="phone" className={labelClass}>
          Phone Number{required}
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="(123) 456-7890"
          value={values.phone}
          onChange={(e) => update("phone", e.target.value)}
          className={fieldClass}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "phone-error" : undefined}
        />
        {renderError("phone")}
      </div>

      <div>
        <label htmlFor="weddingDate" className={labelClass}>
          Wedding Date{required}
        </label>
        <input
          id="weddingDate"
          name="weddingDate"
          type="date"
          required
          value={values.weddingDate}
          onChange={(e) => update("weddingDate", e.target.value)}
          className={fieldClass}
          aria-invalid={Boolean(errors.weddingDate)}
          aria-describedby={errors.weddingDate ? "weddingDate-error" : undefined}
        />
        {renderError("weddingDate")}
      </div>

      <div>
        <label htmlFor="weddingLocation" className={labelClass}>
          Wedding Location{required}
        </label>
        <input
          id="weddingLocation"
          name="weddingLocation"
          required
          autoComplete="address-level2"
          placeholder="City, State"
          value={values.weddingLocation}
          onChange={(e) => update("weddingLocation", e.target.value)}
          className={fieldClass}
          aria-invalid={Boolean(errors.weddingLocation)}
          aria-describedby={
            errors.weddingLocation ? "weddingLocation-error" : undefined
          }
        />
        {renderError("weddingLocation")}
      </div>

      <div>
        <label htmlFor="receptionDate" className={labelClass}>
          Reception Date
        </label>
        <input
          id="receptionDate"
          name="receptionDate"
          type="date"
          value={values.receptionDate}
          onChange={(e) => update("receptionDate", e.target.value)}
          className={fieldClass}
          aria-invalid={Boolean(errors.receptionDate)}
          aria-describedby={
            errors.receptionDate ? "receptionDate-error" : undefined
          }
        />
        {renderError("receptionDate")}
      </div>

      <div>
        <label htmlFor="receptionLocation" className={labelClass}>
          Reception Location
        </label>
        <input
          id="receptionLocation"
          name="receptionLocation"
          autoComplete="address-level2"
          placeholder="City, State"
          value={values.receptionLocation}
          onChange={(e) => update("receptionLocation", e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="weddingDetails" className={labelClass}>
          Tell us about your wedding
        </label>
        <textarea
          id="weddingDetails"
          name="weddingDetails"
          rows={3}
          placeholder="What coverage do you require? What's your vision? What does it look like?"
          value={values.weddingDetails}
          onChange={(e) => update("weddingDetails", e.target.value)}
          className={cn(fieldClass, "resize-y")}
        />
      </div>

      <div>
        <label htmlFor="aboutYou" className={labelClass}>
          Tell us all about you two!
        </label>
        <textarea
          id="aboutYou"
          name="aboutYou"
          rows={3}
          placeholder="Your proposal, best dates, favourite memory, interest/hobbies, etc."
          value={values.aboutYou}
          onChange={(e) => update("aboutYou", e.target.value)}
          className={cn(fieldClass, "resize-y")}
        />
      </div>

      <div>
        <label htmlFor="drawsYou" className={labelClass}>
          What draws you to our work?
        </label>
        <textarea
          id="drawsYou"
          name="drawsYou"
          rows={3}
          value={values.drawsYou}
          onChange={(e) => update("drawsYou", e.target.value)}
          className={cn(fieldClass, "resize-y")}
        />
      </div>

      <div className="absolute left-[-9999px]" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => update("website", e.target.value)}
        />
      </div>

      {botChallengeSiteKey ? (
        <div ref={turnstileContainer} className="min-h-[65px]" />
      ) : null}

      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="sr-only">
        {status === "success"
          ? "Your enquiry has been sent."
          : status === "error"
            ? serverError ?? "Submission failed."
            : ""}
      </div>

      {status === "success" ? (
        <p className="border-accent/40 bg-accent/10 text-fg border px-4 py-3 text-sm">
          Thank you. Your enquiry has been sent. I&apos;ll be in touch soon.
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="ml-2 underline"
            >
              Message on WhatsApp instead
            </a>
          ) : null}
        </p>
      ) : null}
      {status === "error" && serverError ? (
        <p className="border-accent/40 bg-accent/10 text-fg border px-4 py-3 text-sm">
          {serverError}
        </p>
      ) : null}

      <div>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="bg-ink text-bone hover:bg-accent dark:bg-bone dark:text-ink dark:hover:bg-accent dark:hover:text-bone inline-flex items-center gap-2 rounded-sm px-6 py-4 text-base font-semibold transition disabled:opacity-60"
        >
          <span className="relative z-10 flex items-center gap-2">
            {status === "submitting" ? "Sending…" : "Send Message"}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 7h10v10" />
              <path d="M7 17 17 7" />
            </svg>
          </span>
        </button>
      </div>

      <p className="text-stone text-sm">
        Fields marked with * are required. Your details are only used to respond
        to this enquiry.
        {contactEmail ? (
          <>
            {" "}
            For anything else, email us at{" "}
            <a
              href={`mailto:${contactEmail}`}
              className="text-fg underline underline-offset-2"
            >
              {contactEmail}
            </a>
            .
          </>
        ) : null}
      </p>
    </form>
  );
}
