import type { FieldPath } from "react-hook-form";
import type { MentorshipApplicationData } from "@/features/mentorship-application/application.schema";

export const APPLICATION_STEPS = [
  "traderStage",
  "tradingChallenge",
  "goal90Days",
  "investmentBudget",
  "contact",
] as const;

export type ApplicationStep = (typeof APPLICATION_STEPS)[number];
export type TransitionDirection = 1 | -1;

export const STEP_FIELDS: Record<
  ApplicationStep,
  FieldPath<MentorshipApplicationData>[]
> = {
  traderStage: ["traderStage"],
  tradingChallenge: ["tradingChallenge"],
  goal90Days: ["goal90Days"],
  investmentBudget: ["investmentBudget"],
  contact: ["fullName", "phone", "email"],
};

export const AUTO_ADVANCE_DELAY = 160;

export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function readAttribution() {
  if (typeof window === "undefined") return {};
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
