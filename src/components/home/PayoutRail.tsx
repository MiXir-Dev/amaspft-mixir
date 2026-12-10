import { Section } from "@/components/ui/Section";
import { InteractiveMediaRail } from "@/components/ui/InteractiveMediaRail";
import { ProofCard } from "@/components/ui/ProofCard";
import {
  TiltFrame,
  tiltGlowCardClass,
  tiltRailItemClass,
} from "@/components/ui/TiltFrame";
import { LIFETIME_PAYOUTS } from "@/constants/app.const";
import { PAYOUTS } from "@/constants/payouts.const";
import { useInitializedShuffle } from "@/hooks/use-initialized-shuffle";

export function PayoutRail() {
  const payouts = useInitializedShuffle(PAYOUTS);

  return (
    <Section
      id="payouts"
      eyebrow={`PAYOUTS (${LIFETIME_PAYOUTS})`}
      containerClassName="max-w-none"
    >
      <InteractiveMediaRail
        items={payouts}
        speed={1.2}
        itemClassName={`w-[320px] sm:w-[420px] lg:w-[520px] ${tiltRailItemClass}`}
        getImageSrc={(p) => p.imageSrc}
        getImageAlt={(p) => p.alt}
        renderViewerFooter={(p) => (
          <p>
            <span className="font-medium text-white">{p.amount}</span>{" "}
            {p.live ? "live payout" : "prop firm payout"}
          </p>
        )}
        renderItem={(p, i) => (
          <TiltFrame index={i}>
            <ProofCard
              imageSrc={p.imageSrc}
              alt={p.alt}
              topRight={p.live ? "Live" : "Prop Firm"}
              aspect="landscape"
              shade="soft"
              className={tiltGlowCardClass}
            />
          </TiltFrame>
        )}
      />
    </Section>
  );
}
