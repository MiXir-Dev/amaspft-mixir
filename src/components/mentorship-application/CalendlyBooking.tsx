import { useCallback, useEffect, useState } from "react";
import { ExternalLink, LoaderCircle, RefreshCw } from "lucide-react";

import { cn } from "@/lib/utils";

export const HIGHLEVEL_BOOKING_URL =
  "https://api.leadconnectorhq.com/widget/bookings/1-1-call-1580";

const HIGHLEVEL_EMBED_SCRIPT_ID = "highlevel-booking-embed-script";
const HIGHLEVEL_EMBED_SCRIPT_URL = "https://link.msgsndr.com/js/form_embed.js";
const LOAD_TIMEOUT_MS = 20_000;
const PREFILL_DELAY_MS = 500;

function getBookingUrl(fullName = "", email = "", phone = "") {
  const url = new URL(HIGHLEVEL_BOOKING_URL);

  if (fullName && email) {
    const parts = fullName.trim().split(/\s+/).filter(Boolean);
    const firstName = parts[0] ?? "";
    const lastName = parts.slice(1).join(" ");

    url.searchParams.set("name", fullName);
    url.searchParams.set("full_name", fullName);
    url.searchParams.set("first_name", firstName);
    url.searchParams.set("email", email);

    if (lastName) url.searchParams.set("last_name", lastName);
  }

  if (phone) url.searchParams.set("phone", phone);

  url.searchParams.set("utm_source", "amaspft_mentorship_application");
  url.searchParams.set("utm_medium", "website");
  url.searchParams.set("utm_campaign", "mentorship_call");

  return url.toString();
}

export function CalendlyBooking({
  active,
  fullName,
  email,
  phone,
}: {
  active: boolean;
  fullName: string;
  email: string;
  phone: string;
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
    const normalizedPhone = phone.trim();

    if (
      normalizedName.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) ||
      normalizedPhone.replace(/\D/g, "").length < 7
    ) {
      return;
    }

    const nextBookingUrl = getBookingUrl(
      normalizedName,
      normalizedEmail,
      normalizedPhone,
    );

    if (nextBookingUrl === bookingUrl) return;

    if (active) {
      setStatus("loading");
      setBookingUrl(nextBookingUrl);
      return;
    }

    const timeout = window.setTimeout(() => {
      setStatus("loading");
      setBookingUrl(nextBookingUrl);
    }, PREFILL_DELAY_MS);

    return () => window.clearTimeout(timeout);
  }, [active, bookingUrl, email, fullName, phone]);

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
        "relative rounded-2xl bg-background",
        status !== "ready" && "min-h-[clamp(28rem,70svh,44rem)]",
      )}
    >
      {status === "loading" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-background text-sm text-foreground/60">
          <LoaderCircle
            className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Loading available times…
        </div>
      )}

      {status === "error" && (
        <div
          className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-background px-6 text-center text-foreground"
          role="alert"
        >
          <p className="text-base font-medium">The calendar didn’t load.</p>
          <p className="mt-2 max-w-sm text-sm text-foreground/60">
            Check your connection and try again, or open the booking page
            directly.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={retry}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mint px-5 text-sm font-medium text-primary-foreground transition hover:bg-mint-hover"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </button>
            <a
              href={bookingUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-2 px-5 text-sm font-medium transition hover:bg-surface-3"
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
        className="block min-h-[900px] w-full rounded-2xl border-0 bg-background sm:min-h-[800px]"
        allow="payment"
      />
    </div>
  );
}
