import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, LoaderCircle, RefreshCw } from "lucide-react";

import { cn } from "@/lib/utils";

export const HIGHLEVEL_BOOKING_URL =
  "https://api.leadconnectorhq.com/widget/bookings/1-1-call-1580";

const HIGHLEVEL_EMBED_SCRIPT_ID = "highlevel-booking-embed-script";
const HIGHLEVEL_EMBED_SCRIPT_URL = "https://link.msgsndr.com/js/form_embed.js";
const LOAD_TIMEOUT_MS = 20_000;
// After the iframe loads, how long to wait for HighLevel to reveal it.
const REVEAL_FALLBACK_MS = 8_000;
// After the iframe loads, how long to wait for the resize script to attach.
const RESIZER_FALLBACK_MS = 10_000;

type HighLevelIframe = HTMLIFrameElement & {
  iFrameResizer?: {
    resize: () => void;
  };
};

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

export function HighLevelBooking({
  fullName,
  email,
  phone,
}: {
  fullName: string;
  email: string;
  phone: string;
}) {
  const [bookingUrl] = useState(() =>
    getBookingUrl(fullName.trim(), email.trim(), phone.trim()),
  );
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const iframeRef = useRef<HighLevelIframe>(null);
  // Set once the iframe's own document has loaded.
  const loadedRef = useRef(false);
  // When HighLevel's resize script is missing or broken, let the iframe scroll
  // internally so no part of the calendar is ever out of reach.
  const fallbackRef = useRef(false);
  const syncRef = useRef<() => void>(() => {});

  const requestIframeResize = useCallback(() => {
    iframeRef.current?.iFrameResizer?.resize();
  }, []);

  const enableFallback = useCallback(() => {
    fallbackRef.current = true;
    syncRef.current();
  }, []);

  useEffect(() => {
    const existingScript = document.getElementById(HIGHLEVEL_EMBED_SCRIPT_ID);

    if (existingScript) {
      requestIframeResize();
      return;
    }

    const script = document.createElement("script");

    script.id = HIGHLEVEL_EMBED_SCRIPT_ID;
    script.src = HIGHLEVEL_EMBED_SCRIPT_URL;
    script.async = true;

    const onError = () => {
      // Remove it so a retry can try loading it again.
      script.remove();
      enableFallback();
    };

    script.addEventListener("load", requestIframeResize);
    script.addEventListener("error", onError);

    document.body.appendChild(script);

    return () => {
      script.removeEventListener("load", requestIframeResize);
      script.removeEventListener("error", onError);
    };
  }, [enableFallback, requestIframeResize]);

  // HighLevel's script hides the iframe off-screen (absolute, left -9999px)
  // until the widget reports ready, and doesn't restore its position when it
  // reveals it. Keep the iframe in the page flow once visible, control
  // scrolling, and only drop the loading screen when it can really be seen.
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    loadedRef.current = false;
    fallbackRef.current = false;

    const sync = () => {
      const { style } = iframe;
      const visible = style.visibility !== "hidden" && style.opacity !== "0";

      if (visible && style.position === "absolute") style.position = "";
      if (visible && style.left === "-9999px") style.left = "";

      const scrolling = fallbackRef.current ? "auto" : "no";
      const overflow = fallbackRef.current ? "auto" : "hidden";
      if (iframe.getAttribute("scrolling") !== scrolling) {
        iframe.setAttribute("scrolling", scrolling);
      }
      if (style.overflow !== overflow) style.overflow = overflow;

      if (loadedRef.current && visible) setStatus("ready");
    };

    syncRef.current = sync;

    const observer = new MutationObserver(sync);
    observer.observe(iframe, {
      attributes: true,
      attributeFilter: ["scrolling", "style"],
    });
    sync();

    return () => {
      observer.disconnect();
      syncRef.current = () => {};
    };
  }, [loadAttempt]);

  const fallbackTimersRef = useRef<number[]>([]);

  const clearFallbackTimers = useCallback(() => {
    fallbackTimersRef.current.forEach((t) => window.clearTimeout(t));
    fallbackTimersRef.current = [];
  }, []);

  // Clear pending fallbacks on retry and unmount.
  useEffect(() => clearFallbackTimers, [clearFallbackTimers, loadAttempt]);

  const handleLoad = useCallback(() => {
    loadedRef.current = true;
    syncRef.current();
    window.requestAnimationFrame(requestIframeResize);

    clearFallbackTimers();
    fallbackTimersRef.current = [
      // If the widget never reveals itself, show it anyway with internal
      // scrolling.
      window.setTimeout(() => {
        const style = iframeRef.current?.style;
        if (style && (style.visibility === "hidden" || style.opacity === "0")) {
          style.opacity = "1";
          style.visibility = "visible";
          style.pointerEvents = "auto";
          enableFallback();
        }
      }, REVEAL_FALLBACK_MS),
      // If it's visible but the resize script never attached, switch to
      // internal scrolling so the bottom can't be cut off.
      window.setTimeout(() => {
        if (!iframeRef.current?.iFrameResizer) enableFallback();
      }, RESIZER_FALLBACK_MS),
    ];
  }, [clearFallbackTimers, enableFallback, requestIframeResize]);

  useEffect(() => {
    if (status !== "loading") return;

    // Only fail if the iframe itself never loaded; once it has, the reveal
    // fallback above guarantees it becomes visible.
    const timeout = window.setTimeout(() => {
      if (!loadedRef.current) setStatus("error");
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
        ref={iframeRef}
        key={`${bookingUrl}-${loadAttempt}`}
        id="amas-highlevel-booking-calendar"
        src={bookingUrl}
        title="Schedule a 1-on-1 call with Amas"
        loading="eager"
        scrolling="no"
        onLoad={handleLoad}
        onError={() => setStatus("error")}
        className="block h-[900px] w-full overflow-hidden rounded-2xl border-0 bg-background sm:h-[720px]"
        allow="payment"
      />
    </div>
  );
}
