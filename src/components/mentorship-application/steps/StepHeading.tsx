import type { RefObject } from "react";

import { cn } from "@/lib/utils";

interface StepHeadingProps {
  eyebrow?: string;
  title: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function StepHeading({ eyebrow, title, headingRef }: StepHeadingProps) {
  return (
    <header>
      {eyebrow && (
        <span className="text-xs font-medium uppercase tracking-[0.2em] text-mint">
          {eyebrow}
        </span>
      )}

      <h1
        ref={headingRef}
        tabIndex={-1}
        className={cn(
          "max-w-2xl text-pretty text-[clamp(1.45rem,4.8svh,2.5rem)] font-semibold leading-[1.08] tracking-tight outline-none",
          eyebrow && "mt-3",
        )}
      >
        {title}
      </h1>
    </header>
  );
}
