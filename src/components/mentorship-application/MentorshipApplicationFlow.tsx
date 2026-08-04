import { useCallback, useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, CircleAlert, LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";

import { BrandLogo } from "@/components/BrandLogo";
import { ApplicationBookingView } from "@/components/mentorship-application/ApplicationBookingView";
import { ApplicationStepContent } from "@/components/mentorship-application/ApplicationStepContent";
import {
  APPLICATION_STEPS,
  AUTO_ADVANCE_DELAY,
  prefersReducedMotion,
  readAttribution,
  STEP_FIELDS,
  type TransitionDirection,
} from "@/components/mentorship-application/application-flow.config";
import { useBoundaryGestureNavigation } from "@/components/mentorship-application/useBoundaryGestureNavigation";
import {
  mentorshipApplicationSchema,
  type MentorshipApplicationData,
} from "@/features/mentorship-application/application.schema";
import { submitMentorshipApplication } from "@/server/submit-mentorship-application";

export function MentorshipApplicationFlow() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [transitionDirection, setTransitionDirection] =
    useState<TransitionDirection>(1);
  const [applicationSubmitted, setApplicationSubmitted] = useState(false);
  const [submissionError, setSubmissionError] = useState("");
  const currentStepIndexRef = useRef(currentStepIndex);
  const transitioningRef = useRef(false);
  const autoAdvanceTimerRef = useRef(0);
  const submissionPendingRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const goalRequirementRef = useRef<HTMLSpanElement>(null);
  const goalRejectionAnimationRef = useRef<Animation | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    trigger,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<MentorshipApplicationData>({
    resolver: zodResolver(mentorshipApplicationSchema),
    shouldUnregister: false,
    defaultValues: {
      traderStage: undefined,
      tradingChallenge: undefined,
      goal90Days: "",
      investmentBudget: undefined,
      fullName: "",
      phone: "",
      email: "",
    },
  });

  const currentStep = APPLICATION_STEPS[currentStepIndex];
  const traderStage = watch("traderStage");
  const tradingChallenge = watch("tradingChallenge");
  const goal90Days = watch("goal90Days");
  const investmentBudget = watch("investmentBudget");
  const fullName = watch("fullName");
  const phone = watch("phone");
  const email = watch("email");

  const currentStepComplete =
    currentStep === "traderStage"
      ? Boolean(traderStage)
      : currentStep === "tradingChallenge"
        ? Boolean(tradingChallenge)
        : currentStep === "goal90Days"
          ? goal90Days.trim().length >= 20
          : currentStep === "investmentBudget"
            ? Boolean(investmentBudget)
            : false;

  useEffect(() => {
    currentStepIndexRef.current = currentStepIndex;
    scrollRef.current?.scrollTo({ top: 0, behavior: "auto" });

    const frame = window.requestAnimationFrame(() => {
      headingRef.current?.focus();
      const panel = panelRef.current;

      if (!panel || prefersReducedMotion()) {
        transitioningRef.current = false;
        return;
      }

      const startY = transitionDirection > 0 ? 24 : -24;
      const animation = panel.animate(
        [
          { opacity: 0, transform: `translateY(${startY}px)` },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 260,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        },
      );

      void animation.finished
        .catch(() => undefined)
        .finally(() => {
          transitioningRef.current = false;
        });
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [currentStepIndex, transitionDirection]);

  useEffect(() => {
    return () => {
      window.clearTimeout(autoAdvanceTimerRef.current);
      goalRejectionAnimationRef.current?.cancel();
    };
  }, []);

  const navigateTo = useCallback(async (nextIndex: number) => {
    const boundedIndex = Math.max(
      0,
      Math.min(APPLICATION_STEPS.length - 1, nextIndex),
    );
    const previousIndex = currentStepIndexRef.current;
    if (boundedIndex === previousIndex || transitioningRef.current) return;

    window.clearTimeout(autoAdvanceTimerRef.current);
    transitioningRef.current = true;
    const direction: TransitionDirection =
      boundedIndex > previousIndex ? 1 : -1;
    const panel = panelRef.current;

    if (panel && !prefersReducedMotion()) {
      const endY = direction > 0 ? -20 : 20;
      const animation = panel.animate(
        [
          { opacity: 1, transform: "translateY(0)" },
          { opacity: 0, transform: `translateY(${endY}px)` },
        ],
        {
          duration: 150,
          easing: "ease-in",
          fill: "forwards",
        },
      );

      await animation.finished.catch(() => undefined);
    }

    setTransitionDirection(direction);
    currentStepIndexRef.current = boundedIndex;
    setCurrentStepIndex(boundedIndex);
  }, []);

  const goBack = useCallback(() => {
    void navigateTo(currentStepIndexRef.current - 1);
  }, [navigateTo]);

  const playGoalRejection = useCallback(() => {
    const requirement = goalRequirementRef.current;
    if (!requirement) return;

    goalRejectionAnimationRef.current?.cancel();

    const baseColor = window.getComputedStyle(requirement).color;
    const reducedMotion = prefersReducedMotion();

    goalRejectionAnimationRef.current = requirement.animate(
      reducedMotion
        ? [
            { color: baseColor },
            { color: "var(--destructive)" },
            { color: baseColor },
          ]
        : [
            { color: baseColor, transform: "translateX(0)" },
            { color: "var(--destructive)", transform: "translateX(-3px)" },
            { color: "var(--destructive)", transform: "translateX(3px)" },
            { color: "var(--destructive)", transform: "translateX(-2px)" },
            { color: baseColor, transform: "translateX(0)" },
          ],
      {
        duration: reducedMotion ? 400 : 360,
        easing: "ease-out",
      },
    );
  }, []);

  const goForward = useCallback(async () => {
    const step = APPLICATION_STEPS[currentStepIndexRef.current];

    if (step === "contact") return;
    const valid = await trigger(STEP_FIELDS[step], { shouldFocus: true });

    if (!valid) {
      if (step === "goal90Days") playGoalRejection();
      return;
    }

    await navigateTo(currentStepIndexRef.current + 1);
  }, [navigateTo, playGoalRejection, trigger]);

  const scheduleAutomaticAdvance = useCallback(
    (sourceStepIndex: number) => {
      window.clearTimeout(autoAdvanceTimerRef.current);
      autoAdvanceTimerRef.current = window.setTimeout(() => {
        if (currentStepIndexRef.current === sourceStepIndex) {
          void navigateTo(sourceStepIndex + 1);
        }
      }, AUTO_ADVANCE_DELAY);
    },
    [navigateTo],
  );

  const selectTraderStage = (
    value: MentorshipApplicationData["traderStage"],
  ) => {
    const sourceStepIndex = currentStepIndexRef.current;
    setValue("traderStage", value, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    scheduleAutomaticAdvance(sourceStepIndex);
  };

  const selectTradingChallenge = (
    value: MentorshipApplicationData["tradingChallenge"],
  ) => {
    const sourceStepIndex = currentStepIndexRef.current;
    setValue("tradingChallenge", value, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    scheduleAutomaticAdvance(sourceStepIndex);
  };

  const selectInvestmentBudget = (
    value: MentorshipApplicationData["investmentBudget"],
  ) => {
    const sourceStepIndex = currentStepIndexRef.current;
    setValue("investmentBudget", value, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    scheduleAutomaticAdvance(sourceStepIndex);
  };

  useBoundaryGestureNavigation({
    scrollRef,
    enabled: !isSubmitting && !applicationSubmitted,
    canGoBack: currentStepIndex > 0,
    canGoForward: currentStep !== "contact" && currentStepComplete,
    onBack: goBack,
    onForward: () => {
      void goForward();
    },
  });

  const submitApplication = handleSubmit(async (formData) => {
    if (submissionPendingRef.current) return;

    submissionPendingRef.current = true;
    setSubmissionError("");

    try {
      await submitMentorshipApplication({
        data: { ...formData, ...readAttribution() },
      });
      setApplicationSubmitted(true);
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (error) {
      console.error("Mentorship application submission failed:", error);
      setSubmissionError(
        "We couldn’t submit your application. Check your connection and try again.",
      );
    } finally {
      submissionPendingRef.current = false;
    }
  });

  const progress = ((currentStepIndex + 1) / APPLICATION_STEPS.length) * 100;

  return (
    <>
      <main
        className={
          applicationSubmitted
            ? "hidden"
            : "flex h-[100svh] bg-background text-foreground"
        }
        aria-hidden={applicationSubmitted}
      >
        <div className="mx-auto flex h-full w-full max-w-4xl flex-col px-4 sm:px-6 lg:px-8">
          <header className="shrink-0 pt-[max(0.875rem,env(safe-area-inset-top))]">
            <div className="flex min-h-[clamp(2.5rem,7svh,3rem)] items-center justify-between gap-4">
              <BrandLogo
                imageClassName="h-[clamp(2rem,5.5svh,2.25rem)] w-[clamp(2rem,5.5svh,2.25rem)]"
                textClassName="text-[clamp(0.9rem,2.4svh,1.125rem)]"
              />

              <span
                className="shrink-0 text-xs font-medium uppercase tracking-[0.16em] text-foreground/55"
                aria-live="polite"
              >
                {currentStepIndex + 1} of {APPLICATION_STEPS.length}
              </span>
            </div>

            <div
              className="mt-[clamp(0.35rem,1svh,0.75rem)] h-1 overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-label="Application progress"
              aria-valuemin={1}
              aria-valuemax={APPLICATION_STEPS.length}
              aria-valuenow={currentStepIndex + 1}
            >
              <div
                className="h-full rounded-full bg-mint transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${progress}%` }}
              />
            </div>
          </header>

          <div ref={scrollRef} className="min-h-0 flex-1">
            <div className="flex min-h-full">
              <div
                ref={panelRef}
                key={currentStep}
                className="my-auto w-full py-[clamp(0.5rem,2.4svh,2.5rem)]"
              >
                <form
                  id="mentorship-application-form"
                  onSubmit={submitApplication}
                  className="mx-auto w-full max-w-2xl"
                  noValidate
                >
                  <ApplicationStepContent
                    step={currentStep}
                    values={{
                      traderStage,
                      tradingChallenge,
                      goal90Days,
                      investmentBudget,
                    }}
                    errors={errors}
                    register={register}
                    headingRef={headingRef}
                    goalRequirementRef={goalRequirementRef}
                    onGoForward={() => void goForward()}
                    onSelectTraderStage={selectTraderStage}
                    onSelectTradingChallenge={selectTradingChallenge}
                    onSelectInvestmentBudget={selectInvestmentBudget}
                  />

                  {currentStep === "contact" && (
                    <>
                      {submissionError && (
                        <div
                          className="mt-5 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
                          role="alert"
                        >
                          <CircleAlert
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{submissionError}</span>
                        </div>
                      )}

                      <SubmitButton
                        isSubmitting={isSubmitting}
                        className="mt-[clamp(0.75rem,2.4svh,1.75rem)] w-full md:hidden"
                      />
                    </>
                  )}
                </form>
              </div>
            </div>
          </div>

          <footer className="hidden shrink-0 border-t border-white/[0.06] py-4 md:block">
            <div className="flex items-center justify-between">
              <button
                type="button"
                disabled={currentStepIndex === 0 || isSubmitting}
                onClick={goBack}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/10 px-5 text-sm font-medium text-foreground transition hover:border-white/20 hover:bg-white/[0.03] disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>

              {currentStep !== "contact" ? (
                <button
                  type="button"
                  disabled={!currentStepComplete || isSubmitting}
                  onClick={() => void goForward()}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mint px-6 text-sm font-medium text-primary-foreground transition hover:bg-mint-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <SubmitButton
                  isSubmitting={isSubmitting}
                  form="mentorship-application-form"
                />
              )}
            </div>
          </footer>

          <div className="shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]" />
          <p className="sr-only" aria-live="polite">
            Step {currentStepIndex + 1} of {APPLICATION_STEPS.length}
          </p>
        </div>
      </main>

      <ApplicationBookingView
        active={applicationSubmitted}
        fullName={fullName}
        email={email}
        phone={phone}
      />
    </>
  );
}

function SubmitButton({
  isSubmitting,
  form,
  className = "",
}: {
  isSubmitting: boolean;
  form?: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      form={form}
      disabled={isSubmitting}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-mint px-6 text-sm font-medium text-primary-foreground transition hover:bg-mint-hover disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      {isSubmitting ? (
        <>
          <LoaderCircle
            className="h-4 w-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          Submitting…
        </>
      ) : (
        <>
          Submit and Choose a Time
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </>
      )}
    </button>
  );
}
