import type { RefObject } from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

import { StepHeading } from "./StepHeading";

interface ChoiceOption<TValue extends string> {
  value: TValue;
  label: string;
  description?: string;
}

interface ChoiceStepProps<TValue extends string> {
  name: string;
  question: string;
  options: readonly ChoiceOption<TValue>[];
  value?: TValue;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onSelect: (value: TValue) => void;
}

export function ChoiceStep<TValue extends string>({
  name,
  question,
  options,
  value,
  headingRef,
  onSelect,
}: ChoiceStepProps<TValue>) {
  return (
    <div>
      <StepHeading title={question} headingRef={headingRef} />

      <fieldset className="mt-[clamp(0.75rem,2.6svh,1.75rem)] space-y-[clamp(0.3rem,1svh,0.75rem)]">
        <legend className="sr-only">{question}</legend>

        {options.map((option) => {
          const selected = option.value === value;

          return (
            <label
              key={option.value}
              className={cn(
                "flex min-h-[clamp(2.75rem,8.5svh,4rem)] cursor-pointer items-center gap-[clamp(0.65rem,2.5vw,1rem)] rounded-[clamp(0.75rem,2.5vw,1rem)] border px-[clamp(0.75rem,3vw,1.25rem)] py-[clamp(0.45rem,1.4svh,0.875rem)] text-left transition duration-200",
                "focus-within:ring-2 focus-within:ring-mint/50 focus-within:ring-offset-2 focus-within:ring-offset-background",
                selected
                  ? "border-mint/60 bg-mint/[0.09]"
                  : "border-white/10 bg-surface-1 hover:border-white/20 hover:bg-white/[0.025]",
              )}
            >
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onClick={() => {
                  if (selected) {
                    onSelect(option.value);
                  }
                }}
                onChange={() => {
                  if (!selected) {
                    onSelect(option.value);
                  }
                }}
                className="sr-only"
              />

              <span
                className={cn(
                  "flex h-[clamp(1.25rem,3.5svh,1.5rem)] w-[clamp(1.25rem,3.5svh,1.5rem)] shrink-0 items-center justify-center rounded-full border transition",
                  selected
                    ? "border-mint bg-mint text-background"
                    : "border-white/25",
                )}
                aria-hidden="true"
              >
                {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>

              <span className="min-w-0">
                <span className="block text-[clamp(0.8rem,2.1svh,1rem)] font-medium leading-tight text-foreground">
                  {option.label}
                </span>
                {option.description && (
                  <span className="mt-[clamp(0.1rem,0.4svh,0.25rem)] block text-[clamp(0.7rem,1.8svh,0.875rem)] leading-tight text-foreground/65">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
