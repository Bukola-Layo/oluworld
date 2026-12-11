"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils/cn";

type State =
  { status: "idle" | "loading" } | { status: "error"; message: string };

export function AccessForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const expired = searchParams.get("expired") === "1";
  const [code, setCode] = useState("");
  const [state, setState] = useState<State>(
    expired
      ? {
          status: "error",
          message:
            "This gallery has expired. Please contact us for assistance.",
        }
      : { status: "idle" },
  );

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setState({
        status: "error",
        message: "Enter the gallery code we sent you.",
      });
      return;
    }

    setState({ status: "loading" });
    try {
      const res = await fetch("/api/client-gallery/access", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: trimmed }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        redirectTo?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok || !data.redirectTo) {
        setState({
          status: "error",
          message:
            data?.error ||
            "We couldn't find a gallery with that code. Please check and try again.",
        });
        return;
      }

      router.push(data.redirectTo);
      router.refresh();
    } catch {
      setState({
        status: "error",
        message: "Something went wrong. Please try again.",
      });
    }
  }

  const isLoading = state.status === "loading";

  return (
    <form onSubmit={onSubmit} className="mt-10 space-y-6" noValidate>
      <div>
        <label
          htmlFor="gallery-code"
          className="block text-[0.72rem] font-medium tracking-[0.16em] text-[#f6f5f3]/72 uppercase"
        >
          Enter your gallery code
        </label>
        <input
          id="gallery-code"
          name="code"
          type="text"
          inputMode="text"
          autoComplete="one-time-code"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="Enter your unique gallery code"
          value={code}
          onChange={(event) => {
            setCode(event.target.value.toUpperCase());
            if (state.status === "error") setState({ status: "idle" });
          }}
          disabled={isLoading}
          className={cn(
            "mt-3 w-full border bg-transparent px-4 py-4 text-base text-[#f6f5f3] placeholder:text-[#f6f5f3]/28",
            "border-[#f6f5f3]/18 transition-colors outline-none",
            "focus:border-[#d86c2c] focus:ring-1 focus:ring-[#d86c2c]/40",
            "disabled:cursor-not-allowed disabled:opacity-60",
          )}
          aria-describedby={
            state.status === "error" ? "gallery-code-error" : undefined
          }
          aria-invalid={state.status === "error"}
        />
      </div>

      {state.status === "error" ? (
        <p
          id="gallery-code-error"
          role="alert"
          className="border border-[#d86c2c]/30 bg-[#d86c2c]/8 px-4 py-3 text-sm leading-relaxed text-[#f2c4a8]"
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isLoading}
        className={cn(
          "inline-flex min-h-12 w-full items-center justify-center rounded-full px-6 py-3",
          "bg-[#f6f5f3] text-sm font-medium tracking-[0.08em] text-[#0d0d0d]",
          "transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-70",
        )}
      >
        {isLoading ? "Checking code..." : "View My Gallery"}
      </button>

      <p className="text-center text-sm leading-relaxed text-[#f6f5f3]/45">
        Your gallery code was sent to you by Oluworld Photography.
      </p>
    </form>
  );
}
