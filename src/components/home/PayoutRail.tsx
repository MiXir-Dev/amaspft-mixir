import { useEffect, useRef, useState } from "react";

import { Section } from "@/components/ui/Section";
import { InteractiveMediaRail } from "@/components/ui/InteractiveMediaRail";
import { ProofCard } from "@/components/ui/ProofCard";
import { LIFETIME_PAYOUTS } from "@/constants/app.const";
import { PAYOUTS } from "@/constants/payouts.const";

function initPayouts<T>(items: readonly T[]) {
  const randomized = [...items];

  for (let index = randomized.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [randomized[index], randomized[randomIndex]] = [
      randomized[randomIndex],
      randomized[index],
    ];
  }

  return randomized;
}

export function PayoutRail() {
  const [payouts, setPayouts] = useState(PAYOUTS);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    setPayouts(initPayouts(PAYOUTS));
  }, []);

  return (
    <Section
      id="payouts"
      eyebrow={`PAYOUTS (${LIFETIME_PAYOUTS})`}
      containerClassName="max-w-none"
    >
      <InteractiveMediaRail
        items={payouts}
        speed={1.2}
        itemClassName="w-[320px] sm:w-[420px] lg:w-[520px]"
        getImageSrc={(p) => p.imageSrc}
        getImageAlt={(p) => p.alt}
        renderItem={(p) => (
          <ProofCard
            imageSrc={p.imageSrc}
            alt={p.alt}
            bottomLeft={p.amount}
            topRight={p.live ? "Live" : "Prop Firm"}
            aspect="landscape"
          />
        )}
      />
    </Section>
  );
}
