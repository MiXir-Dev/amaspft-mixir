import lifetimeImg from "@/assets/payouts/lifetime.webp";
import { CTAButton } from "@/components/ui/CTAButton";
import { ShineBorder } from "@/components/ui/shine-border";
import {
  AppRoute,
  TRADEIFY_LIFETIME_PAYOUTS,
  PRIMARY_CTA,
} from "@/constants/app.const";

export function FinalCtaSection() {
  return (
    <section className="relative py-20 sm:py-28 md:py-36">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,color-mix(in_oklab,var(--mint)_8%,transparent),transparent_60%)]" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <span className="text-xs font-medium uppercase tracking-[0.22em] text-mint sm:text-sm">
            1-ON-1 MENTORSHIP
          </span>

          <h2 className="mt-4 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            Join the <span className="text-mint">1%</span>.{" "}
          </h2>

          <div className="group relative mt-10 w-full">
            <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-mint/[0.06] blur-2xl transition-all duration-500 ease-out group-hover:-inset-8 group-hover:bg-mint/25 motion-reduce:transition-none" />

            <div className="mint-glow relative aspect-[1048/717] overflow-hidden rounded-2xl border border-white/10 bg-surface-1 transition-[box-shadow,border-color] duration-500 ease-out group-hover:border-mint/40 group-hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--mint)_55%,transparent),0_20px_80px_-10px_color-mix(in_oklab,var(--mint)_55%,transparent)] motion-reduce:transition-none">
              <img
                src={lifetimeImg}
                alt={`AmasPFT Tradeify lifetime payout certificate showing more than ${TRADEIFY_LIFETIME_PAYOUTS} in withdrawals`}
                width={1048}
                height={717}
                loading="lazy"
                decoding="async"
                fetchPriority="low"
                className="absolute inset-0 h-full w-full object-contain"
              />
              <ShineBorder
                borderWidth={1.5}
                duration={12}
                shineColor={[
                  "var(--mint)",
                  "color-mix(in oklab, var(--mint) 40%, transparent)",
                ]}
                className="z-10"
              />
            </div>
          </div>

          <div className="mt-8 flex justify-center">
            <CTAButton
              to={AppRoute.MENTORSHIP_APPLY}
              className="w-full sm:w-auto"
              aria-label="Apply for 1-on-1 Mentorship"
            >
              {PRIMARY_CTA}
            </CTAButton>
          </div>
        </div>
      </div>
    </section>
  );
}
