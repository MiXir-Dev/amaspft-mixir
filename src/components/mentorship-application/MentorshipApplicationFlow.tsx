import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, LoaderCircle } from "lucide-react";
import { useForm, type FieldPath } from "react-hook-form";

import { BrandLogo } from "@/components/BrandLogo";
import { CalendlyBooking } from "@/components/mentorship-application/CalendlyBooking";
import {
  INVESTMENT_BUDGET_OPTIONS,
  mentorshipApplicationSchema,
  TRADER_STAGE_OPTIONS,
  TRADING_CHALLENGE_OPTIONS,
  type MentorshipApplicationData,
  type MentorshipChoiceOption,
} from "@/features/mentorship-application/application.schema";
import { cn } from "@/lib/utils";
import { submitMentorshipApplication } from "@/server/submit-mentorship-application";

const APPLICATION_STEPS = [
  "traderStage",
  "tradingChallenge",
  "goal90Days",
  "investmentBudget",
  "contact",
] as const;

type ApplicationStep = (typeof APPLICATION_STEPS)[number];
type TransitionDirection = 1 | -1;

const STEP_FIELDS: Record<
  ApplicationStep,
  FieldPath<MentorshipApplicationData>[]
> = {
  traderStage: ["traderStage"],
  tradingChallenge: ["tradingChallenge"],
  goal90Days: ["goal90Days"],
  investmentBudget: ["investmentBudget"],
  contact: ["fullName", "phone", "email"],
};

const AUTO_ADVANCE_DELAY = 160;
const WHEEL_THRESHOLD = 90;
const SWIPE_THRESHOLD = 70;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readAttribution() {
  if (typeof window === "undefined") {
    return {};
  }

  const params = new URLSearchParams(window.location.search);
  const readValue = (name: string) => {
    const value = params.get(name)?.trim();
    return value || undefined;
  };

  return {
    pageUrl: window.location.href,
    utmSource: readValue("utm_source"),
    utmMedium: readValue("utm_medium"),
    utmCampaign: readValue("utm_campaign"),
    utmContent: readValue("utm_content"),
  };
}

function isTextEntryTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
  );
}

function isTouchControl(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    Boolean(
      target.closest(
        "button, a, label, input, textarea, select, [contenteditable='true']",
      ),
    )
  );
}

interface GestureNavigationProps {
  scrollRef: RefObject<HTMLDivElement | null>;
  enabled: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
}

function useBoundaryGestureNavigation({
  scrollRef,
  enabled,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
}: GestureNavigationProps) {
  useEffect(() => {
    const element = scrollRef.current;

    if (!element || !enabled) {
      return;
    }

    let wheelDelta = 0;
    let wheelResetTimer = 0;
    let gestureLocked = false;
    let touchStartY: number | null = null;
    let touchStartedAtTop = false;
    let touchStartedAtBottom = false;
    let touchStartedOnControl = false;

    const isAtTop = () => element.scrollTop <= 2;
    const isAtBottom = () =>
      element.scrollTop + element.clientHeight >= element.scrollHeight - 2;

    const lockGesture = () => {
      gestureLocked = true;
      window.setTimeout(() => {
        gestureLocked = false;
      }, 500);
    };

    const handleWheel = (event: WheelEvent) => {
      if (gestureLocked || isTextEntryTarget(event.target)) {
        return;
      }

      const movingForward = event.deltaY > 0;

      if (movingForward && !isAtBottom()) {
        return;
      }

      if (!movingForward && !isAtTop()) {
        return;
      }

      if ((movingForward && !canGoForward) || (!movingForward && !canGoBack)) {
        return;
      }

      event.preventDefault();
      wheelDelta += event.deltaY;
      window.clearTimeout(wheelResetTimer);
      wheelResetTimer = window.setTimeout(() => {
        wheelDelta = 0;
      }, 150);

      if (Math.abs(wheelDelta) < WHEEL_THRESHOLD) {
        return;
      }

      const shouldGoForward = wheelDelta > 0;
      wheelDelta = 0;
      lockGesture();

      if (shouldGoForward) {
        onForward();
      } else {
        onBack();
      }
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchStartedOnControl = isTouchControl(event.target);
      touchStartY = event.touches[0]?.clientY ?? null;
      touchStartedAtTop = isAtTop();
      touchStartedAtBottom = isAtBottom();
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (gestureLocked || touchStartedOnControl || touchStartY === null) {
        return;
      }

      const endY = event.changedTouches[0]?.clientY;

      if (endY === undefined) {
        return;
      }

      const distance = touchStartY - endY;
      touchStartY = null;

      if (distance > SWIPE_THRESHOLD && touchStartedAtBottom && canGoForward) {
        lockGesture();
        onForward();
        return;
      }

      if (distance < -SWIPE_THRESHOLD && touchStartedAtTop && canGoBack) {
        lockGesture();
        onBack();
      }
    };

    element.addEventListener("wheel", handleWheel, { passive: false });
    element.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    element.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.clearTimeout(wheelResetTimer);
      element.removeEventListener("wheel", handleWheel);
      element.removeEventListener("touchstart", handleTouchStart);
      element.removeEventListener("touchend", handleTouchEnd);
    };
  }, [canGoBack, canGoForward, enabled, onBack, onForward, scrollRef]);
}

interface StepHeadingProps {
  eyebrow?: string;
  title: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

function StepHeading({ eyebrow, title, headingRef }: StepHeadingProps) {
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

interface ChoiceStepProps {
  name: string;
  question: string;
  options: readonly MentorshipChoiceOption[];
  value?: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onSelect: (value: string) => void;
}

function ChoiceStep({
  name,
  question,
  options,
  value,
  headingRef,
  onSelect,
}: ChoiceStepProps) {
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

const inputClassName =
  "w-full rounded-xl border border-white/10 bg-surface-1 px-4 py-[clamp(0.55rem,1.5svh,0.75rem)] text-base text-foreground transition placeholder:text-foreground/35 focus:border-mint/60 focus:outline-none focus:ring-2 focus:ring-mint/20";

function Field({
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

export function MentorshipApplicationFlow() {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [transitionDirection, setTransitionDirection] =
    useState<TransitionDirection>(1);
  const [submittedApplicant, setSubmittedApplicant] = useState<{
    fullName: string;
    email: string;
  } | null>(null);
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

    if (boundedIndex === previousIndex || transitioningRef.current) {
      return;
    }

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

    if (!requirement) {
      return;
    }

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
            {
              color: "var(--destructive)",
              transform: "translateX(-3px)",
            },
            {
              color: "var(--destructive)",
              transform: "translateX(3px)",
            },
            {
              color: "var(--destructive)",
              transform: "translateX(-2px)",
            },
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

    if (step === "contact") {
      return;
    }

    const valid = await trigger(STEP_FIELDS[step], {
      shouldFocus: true,
    });

    if (!valid) {
      if (step === "goal90Days") {
        playGoalRejection();
      }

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
    enabled: !isSubmitting,
    canGoBack: currentStepIndex > 0,
    canGoForward: currentStep !== "contact" && currentStepComplete,
    onBack: goBack,
    onForward: () => {
      void goForward();
    },
  });

  const submitApplication = handleSubmit(async (formData) => {
    if (submissionPendingRef.current) {
      return;
    }

    submissionPendingRef.current = true;
    setSubmissionError("");

    try {
      await submitMentorshipApplication({
        data: { ...formData, ...readAttribution() },
      });
      setSubmittedApplicant({
        fullName: formData.fullName,
        email: formData.email,
      });
    } catch (error) {
      console.error("Mentorship application submission failed:", error);
      setSubmissionError(
        "Your application could not be submitted. Please try again.",
      );
    } finally {
      submissionPendingRef.current = false;
    }
  });

  if (submittedApplicant) {
    return (
      <ApplicationSuccess
        fullName={submittedApplicant.fullName}
        email={submittedApplicant.email}
      />
    );
  }

  const progress = ((currentStepIndex + 1) / APPLICATION_STEPS.length) * 100;

  return (
    <main className="flex h-[100svh] bg-background text-foreground">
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
                {currentStep === "traderStage" && (
                  <ChoiceStep
                    name="traderStage"
                    question="Where are you in your trading journey?"
                    options={TRADER_STAGE_OPTIONS}
                    value={traderStage}
                    headingRef={headingRef}
                    onSelect={(value) =>
                      selectTraderStage(
                        value as MentorshipApplicationData["traderStage"],
                      )
                    }
                  />
                )}

                {currentStep === "tradingChallenge" && (
                  <ChoiceStep
                    name="tradingChallenge"
                    question="What is the biggest obstacle in your trading?"
                    options={TRADING_CHALLENGE_OPTIONS}
                    value={tradingChallenge}
                    headingRef={headingRef}
                    onSelect={(value) =>
                      selectTradingChallenge(
                        value as MentorshipApplicationData["tradingChallenge"],
                      )
                    }
                  />
                )}

                {currentStep === "goal90Days" && (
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
                            void goForward();
                          }
                        }}
                      />

                      <div
                        id="goal-requirements"
                        className="mt-2 flex min-h-5 items-center justify-between gap-4"
                      >
                        {goal90Days.trim().length < 20 ? (
                          <span
                            ref={goalRequirementRef}
                            className="inline-block text-xs text-foreground/55"
                            role="status"
                          >
                            Minimum 20 characters
                          </span>
                        ) : (
                          <span aria-hidden="true" />
                        )}
                        <span className="shrink-0 text-xs text-foreground/50">
                          {goal90Days.length}/240
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {currentStep === "investmentBudget" && (
                  <ChoiceStep
                    name="investmentBudget"
                    question="What can you invest in your growth right now?"
                    options={INVESTMENT_BUDGET_OPTIONS}
                    value={investmentBudget}
                    headingRef={headingRef}
                    onSelect={(value) =>
                      selectInvestmentBudget(
                        value as MentorshipApplicationData["investmentBudget"],
                      )
                    }
                  />
                )}

                {currentStep === "contact" && (
                  <div>
                    <StepHeading
                      eyebrow="Last step"
                      headingRef={headingRef}
                      title="Lock in your call with Amas."
                    />

                    <div className="mt-[clamp(0.75rem,2.4svh,1.75rem)] space-y-[clamp(0.6rem,1.8svh,1.25rem)]">
                      <Field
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
                      </Field>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field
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
                        </Field>

                        <Field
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
                        </Field>
                      </div>
                    </div>

                    {submissionError && (
                      <p
                        className="mt-5 text-center text-sm text-destructive"
                        role="alert"
                      >
                        {submissionError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="mt-[clamp(0.75rem,2.4svh,1.75rem)] inline-flex min-h-[clamp(2.75rem,7svh,3rem)] w-full items-center justify-center gap-2 rounded-full bg-mint px-6 text-sm font-medium text-primary-foreground transition hover:bg-mint-hover disabled:cursor-not-allowed disabled:opacity-60 md:hidden"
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

                    <p className="mt-[clamp(0.45rem,1.2svh,1rem)] text-center text-[clamp(0.65rem,1.55svh,0.75rem)] leading-snug text-foreground/50">
                      By submitting, you agree to be contacted about the
                      mentorship. Trading involves risk and results are not
                      guaranteed.
                    </p>
                  </div>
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
              <button
                type="submit"
                form="mentorship-application-form"
                disabled={isSubmitting}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-mint px-6 text-sm font-medium text-primary-foreground transition hover:bg-mint-hover disabled:cursor-not-allowed disabled:opacity-60"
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
            )}
          </div>
        </footer>

        <div className="shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]" />
        <p className="sr-only" aria-live="polite">
          Step {currentStepIndex + 1} of {APPLICATION_STEPS.length}
        </p>
      </div>
    </main>
  );
}

function ApplicationSuccess({
  fullName,
  email,
}: {
  fullName: string;
  email: string;
}) {
  return (
    <main className="relative min-h-[100svh] overflow-y-auto bg-background px-4 text-foreground sm:px-6">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[700px] -translate-x-1/2 rounded-full bg-mint/[0.06] blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-5xl pb-12 pt-[max(0.875rem,env(safe-area-inset-top))]">
        <BrandLogo />

        <div className="mx-auto mt-10 max-w-3xl text-center sm:mt-14">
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
            <div
              className="pointer-events-none absolute -inset-3 rounded-3xl bg-mint/[0.07] blur-2xl"
              aria-hidden="true"
            />

            <div className="rounded-2xl shadow-2xl shadow-black/30">
              <CalendlyBooking
                fullName={fullName}
                email={email}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}