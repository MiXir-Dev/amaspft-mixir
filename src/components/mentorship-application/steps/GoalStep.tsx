import type { RefObject } from "react";
import type { UseFormRegister } from "react-hook-form";

import type { MentorshipApplicationData } from "@/features/mentorship-application/application.schema";

import { StepHeading } from "./StepHeading";

interface GoalStepProps {
  value: string;
  register: UseFormRegister<MentorshipApplicationData>;
  headingRef: RefObject<HTMLHeadingElement | null>;
  requirementRef: RefObject<HTMLSpanElement | null>;
  onGoForward: () => void;
}

export function GoalStep({
  value,
  register,
  headingRef,
  requirementRef,
  onGoForward,
}: GoalStepProps) {
  return (
    <div>
      <StepHeading
        headingRef={headingRef}
        title="What is your main goal for the next 90 days?"
      />

      <div className="mt-[clamp(0.75rem,2.6svh,1.75rem)]">
        <textarea
          {...register("goal90Days")}
          rows={4}
          maxLength={240}
          enterKeyHint="next"
          placeholder="For example: become consistently profitable while following my plan."
          aria-describedby="goal-requirements"
          className="h-[clamp(6.5rem,21svh,9rem)] w-full resize-none rounded-2xl border border-white/10 bg-surface-1 px-4 py-[clamp(0.65rem,1.8svh,1rem)] text-base leading-6 text-foreground placeholder:text-foreground/35 transition focus:border-mint/60 focus:outline-none focus:ring-2 focus:ring-mint/20"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              onGoForward();
            }
          }}
        />

        <div
          id="goal-requirements"
          className="mt-2 flex min-h-5 items-center justify-between gap-4"
        >
          <span className="shrink-0 text-xs text-foreground/50">
            {value.length}/240
          </span>

          {value.trim().length < 20 ? (
            <span
              ref={requirementRef}
              className="inline-block text-xs text-foreground/55"
              role="status"
            >
              Minimum 20 characters
            </span>
          ) : (
            <button
              type="button"
              onClick={onGoForward}
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-mint px-5 text-sm font-medium text-primary-foreground transition hover:bg-mint-hover"
            >
              Enter
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
