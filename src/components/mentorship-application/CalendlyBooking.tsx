import { useEffect, useMemo } from "react";

const HIGHLEVEL_BOOKING_URL =
  "https://api.leadconnectorhq.com/widget/bookings/1-1-call-1580";

const HIGHLEVEL_EMBED_SCRIPT_ID = "highlevel-booking-embed-script";

const HIGHLEVEL_EMBED_SCRIPT_URL =
  "https://link.msgsndr.com/js/form_embed.js";

function splitFullName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);

  return {
    firstName: parts[0] ?? "",
    lastName: parts.slice(1).join(" "),
  };
}

function buildBookingUrl({
  fullName,
  email,
}: {
  fullName: string;
  email: string;
}) {
  const url = new URL(HIGHLEVEL_BOOKING_URL);
  const { firstName, lastName } = splitFullName(fullName);

  /*
   * HighLevel can use these parameters when the matching
   * calendar fields and pre-population settings are enabled.
   */
  url.searchParams.set("name", fullName);
  url.searchParams.set("first_name", firstName);
  url.searchParams.set("email", email);

  if (lastName) {
    url.searchParams.set("last_name", lastName);
  }

  url.searchParams.set(
    "utm_source",
    "amaspft_mentorship_application",
  );
  url.searchParams.set("utm_medium", "website");
  url.searchParams.set("utm_campaign", "mentorship_call");

  return url.toString();
}

export function CalendlyBooking({
  fullName,
  email,
}: {
  fullName: string;
  email: string;
}) {
  const bookingUrl = useMemo(
    () =>
      buildBookingUrl({
        fullName,
        email,
      }),
    [email, fullName],
  );

  useEffect(() => {
    if (
      document.getElementById(
        HIGHLEVEL_EMBED_SCRIPT_ID,
      )
    ) {
      return;
    }

    const script = document.createElement("script");

    script.id = HIGHLEVEL_EMBED_SCRIPT_ID;
    script.src = HIGHLEVEL_EMBED_SCRIPT_URL;
    script.async = true;

    document.body.appendChild(script);
  }, []);

  return (
    <iframe
      key={bookingUrl}
      id="amas-highlevel-booking-calendar"
      src={bookingUrl}
      title="Schedule a 1-on-1 call with Amas"
      loading="eager"
      scrolling="yes"
      className="block h-[760px] w-full border-0 bg-white p-0 m-0 sm:h-[800px]"
      style={{
        width: "100%",
        border: "0",
        margin: "0",
        padding: "0",
        display: "block",
      }}
      data-height="800"
      allow="payment"
    />
  );
}