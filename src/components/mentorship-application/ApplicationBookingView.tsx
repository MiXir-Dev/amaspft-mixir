import { BrandLogo } from "@/components/BrandLogo";
import { HighLevelBooking } from "@/components/mentorship-application/HighLevelBooking";
import { cn } from "@/lib/utils";

export function ApplicationBookingView({
  active,
  fullName,
  email,
  phone,
}: {
  active: boolean;
  fullName: string;
  email: string;
  phone: string;
}) {
  return (
    <main
      className={cn(
        "relative min-h-[100svh] overflow-y-auto bg-background px-4 text-foreground sm:px-6",
        !active && "pointer-events-none fixed inset-0 -z-10 w-full opacity-0",
      )}
      aria-hidden={!active}
      inert={!active}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px]"
        style={{
          background:
            "radial-gradient(ellipse at top, color-mix(in oklab, var(--mint) 8%, transparent), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl pb-12 pt-[max(0.875rem,env(safe-area-inset-top))]">
        <BrandLogo />

        <div className="mx-auto mt-10 text-center sm:mt-14">
          <h1 className="text-pretty text-[clamp(1.75rem,6vw,2.75rem)] font-semibold leading-[1.08] tracking-tight">
            Choose your{" "}
            <span
              className="text-mint"
              style={{
                textShadow:
                  "0 0 24px color-mix(in oklab, var(--mint) 20%, transparent)",
              }}
            >
              call time.
            </span>
          </h1>

          <p className="mt-3 text-sm leading-6 text-foreground/65 sm:text-base">
            Pick the time that works best for you.
          </p>

          <div className="relative mt-7">
            <div className="rounded-2xl bg-background">
              {active && (
                <HighLevelBooking
                  fullName={fullName}
                  email={email}
                  phone={phone}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
