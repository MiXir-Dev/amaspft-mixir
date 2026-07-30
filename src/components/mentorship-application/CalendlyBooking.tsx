import { useCallback, useEffect, useState } from "react";
import { ExternalLink, LoaderCircle, RefreshCw } from "lucide-react";

import { cn } from "@/lib/utils";

export const HIGHLEVEL_BOOKING_URL =
  "https://api.leadconnectorhq.com/widget/bookings/1-1-call-1580";

const HIGHLEVEL_EMBED_SCRIPT_ID = "highlevel-booking-embed-script";
const HIGHLEVEL_EMBED_SCRIPT_URL = "https://link.msgsndr.com/js/form_embed.js";
const LOAD_TIMEOUT_MS = 20_000;
const PREFILL_DELAY_MS = 500;

function getBookingUrl(fullName = "", email = "") {
  const url = new URL(HIGHLEVEL_BOOKING_URL);

  if (fullName && email) {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    const firstName = parts[0] ?? "";
    const lastName = parts.slice(1).join(" ");

    url.searchParams.set("name", fullName);
    url.searchParams.set("first_name", firstName);
    url.searchParams.set("email", email);

    if (lastName) url.searchParams.set("last_name", lastName);
  }

  url.searchParams.set("utm_source", "amaspft_mentorship_application");
  url.searchParams.set("utm_medium", "website");
  url.searchParams.set("utm_campaign", "mentorship_call");

  return url.toString();
}

export function CalendlyBooking({
  active,
  fullName,
  email,
}: {
  active: boolean;
  fullName: string;
  email: string;
}) {
  const [bookingUrl, setBookingUrl] = useState(() => getBookingUrl());
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  useEffect(() => {
    if (document.getElementById(HIGHLEVEL_EMBED_SCRIPT_ID)) return;

    const script = document.createElement("script");

    script.id = HIGHLEVEL_EMBED_SCRIPT_ID;
    script.src = HIGHLEVEL_EMBED_SCRIPT_URL;
    script.async = true;

    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim();

    if (
      active ||
      normalizedName.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return;
    }

    const nextBookingUrl = getBookingUrl(normalizedName, normalizedEmail);

    if (nextBookingUrl === bookingUrl) return;
    const timeout = window.setTimeout(() => {
      setStatus("loading");
      setBookingUrl(nextBookingUrl);
    }, PREFILL_DELAY_MS);

    return () => window.clearTimeout(timeout);
  }, [active, bookingUrl, email, fullName]);

  useEffect(() => {
    if (status !== "loading") return;

    const timeout = window.setTimeout(() => {
      setStatus("error");
    }, LOAD_TIMEOUT_MS);

    return () => window.clearTimeout(timeout);
  }, [loadAttempt, status]);

  const retry = useCallback(() => {
    setStatus("loading");
    setLoadAttempt((attempt) => attempt + 1);
  }, []);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-white",
        status !== "ready" && "min-h-[clamp(28rem,70svh,44rem)]",
      )}
    >
      {status === "loading" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-white text-sm text-black/60">
          <LoaderCircle
            className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Loading available times…
        </div>
      )}

      {status === "error" && (
        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-white px-6 text-center text-black"
          role="alert"
        >
          <p className="text-base font-medium">The calendar didn’t load.</p>
          <p className="mt-2 max-w-sm text-sm text-black/60">
            Check your connection and try again, or open the booking page
            directly.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-background px-5 text-sm font-medium text-foreground"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <a
              href={HIGHLEVEL_BOOKING_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/15 px-5 text-sm font-medium"
            >
              Open calendar
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      <iframe
        key={`${bookingUrl}-${loadAttempt}`}
        id="amas-highlevel-booking-calendar"
        src={bookingUrl}
        title="Schedule a 1-on-1 call with Amas"
        loading="eager"
        scrolling="no"
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("error")}
        className="m-0 block h-[clamp(700px,90svh,780px)] w-full border-0 bg-white p-0 sm:h-[clamp(720px,85svh,850px)] lg:h-[700px]"
        style={{
          width: "100%",
          border: "0",
          margin: "0",
          padding: "0",
          display: "block",
        }}
        allow="payment"
      />
    </div>
  );
}
