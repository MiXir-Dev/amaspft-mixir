import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { ShineBorder } from "@/components/ui/shine-border";
import { AppRoute, PRIMARY_CTA } from "@/constants/app.const";

const BENEFITS = [
  { when: "5× a week", what: "Private live trading sessions" },
  { when: "Every day", what: "Charting classes" },
  { when: "Sundays", what: "Backtesting sessions" },
  { when: "100+ hours", what: "Trading education" },
  { when: "24/7", what: "Support whenever you need it" },
] as const;

export function MentorshipOfferSection() {
  return (
    <section
      id="mentorship"
      className="pb-20 sm:pb-28"
      aria-labelledby="mentorship-heading"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-surface-1">
          <ShineBorder
            borderWidth={1.5}
            duration={12}
            shineColor={[
              "var(--mint)",
              "color-mix(in oklab, var(--mint) 40%, transparent)",
            ]}
            className="z-10"
          />
          <div className="px-5 pb-8 pt-8 sm:px-10 sm:pb-10 sm:pt-10">
            <h2
              id="mentorship-heading"
              className="max-w-xl text-balance text-3xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-[2.75rem]"
            >
              Private 1-on-1 futures trading mentorship
            </h2>

            <dl className="mt-8 flex flex-col gap-5 sm:mt-10 sm:gap-5">
              {BENEFITS.map(({ when, what }) => (
                <div
                  key={what}
                  className="flex flex-col gap-0.5 sm:grid sm:grid-cols-[9rem_1fr] sm:items-baseline sm:gap-x-4"
                >
                  <dt className="text-xs font-semibold text-mint sm:text-base">
                    {when}
                  </dt>
                  <dd className="text-lg font-medium leading-snug text-foreground sm:text-xl">
                    {what}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <Link
            to={AppRoute.MENTORSHIP_APPLY}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-center gap-2 bg-mint px-5 py-6 text-center text-primary-foreground transition-colors duration-200 hover:bg-mint-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-foreground sm:px-10 sm:py-7"
          >
            <span className="text-lg font-semibold tracking-tight sm:text-xl">
              {PRIMARY_CTA}
            </span>
            <ArrowUpRight
              className="h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none sm:h-6 sm:w-6"
              strokeWidth={2.25}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
