/**
 * Legacy post-application Whop/DM success state.
 *
 * Preserved temporarily while the final enrolment strategy
 * is being decided. It is intentionally not rendered.
 */
import { Check } from "lucide-react";
import { FaInstagram, FaXTwitter } from "react-icons/fa6";

import { PageShell } from "@/components/layout/PageShell";
import {
  MENTORSHIP_CHECKOUT_URL,
  MENTORSHIP_SUCCESS_CONTACTS,
  type MentorshipContactChannel,
} from "@/constants/app.const";

export function LegacyMentorshipSuccess({
  contact,
}: {
  contact: MentorshipContactChannel;
}) {
  const details = MENTORSHIP_SUCCESS_CONTACTS[contact];
  const ContactIcon = contact === "Instagram" ? FaInstagram : FaXTwitter;

  return (
    <PageShell>
      <section className="relative overflow-hidden px-4 pb-12 pt-20 sm:px-6 sm:pt-24 lg:px-8">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-mint/[0.05] blur-[120px]" />
        <div className="relative mx-auto flex max-w-sm flex-col items-center text-center">
          <a
            href={details.actionHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-center focus:outline-none"
            aria-label={details.ariaLabel}
          >
            <img
              src={details.imagePath}
              alt={details.imageAlt}
              width={112}
              height={112}
              decoding="async"
              className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
            />
            <div className="mt-4 flex items-center gap-1.5">
              <span className="text-base font-medium tracking-tight text-foreground sm:text-lg">
                {details.handle}
              </span>
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-mint text-background">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
            </div>
          </a>

          <h1 className="mt-7 text-2xl font-semibold tracking-tight sm:text-3xl">
            DM me <span className="text-mint">&quot;MENTORSHIP&quot;</span> on{" "}
            {details.label}.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            {details.message}
          </p>
          <a
            href={details.actionHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-mint px-6 py-3.5 text-sm font-medium text-primary-foreground transition hover:bg-mint-hover"
          >
            <ContactIcon
              className="h-4 w-4 shrink-0"
              style={{ color: details.iconColor }}
              aria-hidden="true"
            />
            {details.actionLabel}
          </a>

          <div className="relative mt-8 w-full overflow-hidden rounded-2xl border border-mint/25 bg-mint/[0.05] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_60px_-40px_rgba(193,225,194,0.7)]">
            <div
              className="pointer-events-none absolute -right-14 -top-16 h-44 w-44 rounded-full bg-mint/15 blur-[55px]"
              aria-hidden="true"
            />
            <span className="relative inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-mint">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-40 motion-reduce:animate-none" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-mint" />
              </span>
              Only 2 spots left
            </span>
            <h2 className="relative mt-3 text-xl font-semibold tracking-tight text-foreground">
              Secure your place directly
            </h2>
            <p className="relative mt-2 text-sm text-muted-foreground">
              Enroll instantly through Whop.
            </p>
            <a
              href={MENTORSHIP_CHECKOUT_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Secure one of the two remaining mentorship spots through Whop"
              className="group relative mt-4 inline-flex w-full overflow-hidden rounded-full bg-mint px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-[0_10px_30px_-16px_rgba(193,225,194,0.95)] transition duration-300 hover:-translate-y-0.5 hover:bg-mint-hover hover:shadow-[0_14px_38px_-16px_rgba(193,225,194,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span className="cta-shine" aria-hidden="true" />
              <span className="relative z-10 mx-auto">
                Secure Your Spot Now
              </span>
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
