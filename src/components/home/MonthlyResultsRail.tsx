import { Section } from "@/components/ui/Section";
import { InteractiveMediaRail } from "@/components/ui/InteractiveMediaRail";
import { ProofCard } from "@/components/ui/ProofCard";
import {
  TiltFrame,
  tiltGlowCardClass,
  tiltRailItemClass,
} from "@/components/ui/TiltFrame";
import { MONTHLY_RESULTS } from "@/constants/monthly-results.const";

export function MonthlyResultsRail() {
  return (
    <Section
      id="results"
      eyebrow="MONTHLY RESULTS"
      containerClassName="max-w-none"
    >
      <InteractiveMediaRail
        items={MONTHLY_RESULTS}
        speed={1}
        itemClassName={`w-[280px] sm:w-[360px] lg:w-[420px] ${tiltRailItemClass}`}
        getImageSrc={(r) => r.imageSrc}
        getImageAlt={(r) => r.alt}
        renderViewerFooter={(r) => (
          <p>
            <span className="font-medium text-white">{r.netResult}</span> in{" "}
            {r.month}
          </p>
        )}
        renderItem={(r, i) => (
          <TiltFrame index={i}>
            <ProofCard
              imageSrc={r.imageSrc}
              alt={r.alt}
              bottomLeft={r.netResult}
              bottomRight={r.record}
              aspect="landscape"
              className={tiltGlowCardClass}
            />
          </TiltFrame>
        )}
      />
    </Section>
  );
}
