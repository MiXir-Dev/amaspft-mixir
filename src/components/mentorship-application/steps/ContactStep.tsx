import type { ReactNode, RefObject } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import type { MentorshipApplicationData } from "@/features/mentorship-application/application.schema";

import { StepHeading } from "./StepHeading";

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-surface-1 px-4 py-[clamp(0.55rem,1.5svh,0.75rem)] text-base text-foreground transition placeholder:text-foreground/35 focus:border-mint/60 focus:outline-none focus:ring-2 focus:ring-mint/20";

function ContactField({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-foreground/65"
      >
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

interface ContactStepProps {
  register: UseFormRegister<MentorshipApplicationData>;
  errors: FieldErrors<MentorshipApplicationData>;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function ContactStep({
  register,
  errors,
  headingRef,
}: ContactStepProps) {
  return (
    <div>
      <StepHeading
        eyebrow="Last step"
        headingRef={headingRef}
        title="Lock in your call with Amas."
      />

      <div className="mt-[clamp(0.75rem,2.4svh,1.75rem)] space-y-[clamp(0.6rem,1.8svh,1.25rem)]">
        <ContactField
          id="fullName"
          label="Full name"
          error={errors.fullName?.message}
        >
          <input
            id="fullName"
            {...register("fullName")}
            autoComplete="name"
            className={inputClassName}
          />
        </ContactField>

        <div className="grid gap-5 sm:grid-cols-2">
          <ContactField
            id="phone"
            label="Phone number"
            error={errors.phone?.message}
          >
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              {...register("phone")}
              autoComplete="tel"
              placeholder="+1 555 555 5555"
              className={inputClassName}
            />
          </ContactField>

          <ContactField
            id="email"
            label="Email address"
            error={errors.email?.message}
          >
            <input
              id="email"
              type="email"
              inputMode="email"
              {...register("email")}
              autoComplete="email"
              className={inputClassName}
            />
          </ContactField>
        </div>
      </div>

      <p className="mt-[clamp(0.45rem,1.2svh,1rem)] text-center text-[clamp(0.65rem,1.55svh,0.75rem)] leading-snug text-foreground/50">
        By submitting, you agree to be contacted about the mentorship. Trading
        involves risk and results are not guaranteed.
      </p>
    </div>
  );
}
