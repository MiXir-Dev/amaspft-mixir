import type { RefObject } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { ChoiceStep } from "@/components/mentorship-application/steps/ChoiceStep";
import { ContactStep } from "@/components/mentorship-application/steps/ContactStep";
import { GoalStep } from "@/components/mentorship-application/steps/GoalStep";
import {
  INVESTMENT_BUDGET_OPTIONS,
  TRADER_STAGE_OPTIONS,
  TRADING_CHALLENGE_OPTIONS,
  type MentorshipApplicationData,
} from "@/features/mentorship-application/application.schema";

import type { ApplicationStep } from "./application-flow.config";

interface ApplicationStepContentProps {
  step: ApplicationStep;
  values: {
    traderStage?: MentorshipApplicationData["traderStage"];
    tradingChallenge?: MentorshipApplicationData["tradingChallenge"];
    goal90Days: string;
    investmentBudget?: MentorshipApplicationData["investmentBudget"];
  };
  errors: FieldErrors<MentorshipApplicationData>;
  register: UseFormRegister<MentorshipApplicationData>;
  headingRef: RefObject<HTMLHeadingElement | null>;
  goalRequirementRef: RefObject<HTMLSpanElement | null>;
  onGoForward: () => void;
  onSelectTraderStage: (
    value: MentorshipApplicationData["traderStage"],
  ) => void;
  onSelectTradingChallenge: (
    value: MentorshipApplicationData["tradingChallenge"],
  ) => void;
  onSelectInvestmentBudget: (
    value: MentorshipApplicationData["investmentBudget"],
  ) => void;
}

export function ApplicationStepContent({
  step,
  values,
  errors,
  register,
  headingRef,
  goalRequirementRef,
  onGoForward,
  onSelectTraderStage,
  onSelectTradingChallenge,
  onSelectInvestmentBudget,
}: ApplicationStepContentProps) {
  switch (step) {
    case "traderStage":
      return (
        <ChoiceStep
          name="traderStage"
          question="Where are you in your trading journey?"
          options={TRADER_STAGE_OPTIONS}
          value={values.traderStage}
          headingRef={headingRef}
          onSelect={onSelectTraderStage}
        />
      );

    case "tradingChallenge":
      return (
        <ChoiceStep
          name="tradingChallenge"
          question="What is the biggest obstacle in your trading?"
          options={TRADING_CHALLENGE_OPTIONS}
          value={values.tradingChallenge}
          headingRef={headingRef}
          onSelect={onSelectTradingChallenge}
        />
      );

    case "goal90Days":
      return (
        <GoalStep
          value={values.goal90Days}
          register={register}
          headingRef={headingRef}
          requirementRef={goalRequirementRef}
          onGoForward={onGoForward}
        />
      );

    case "investmentBudget":
      return (
        <ChoiceStep
          name="investmentBudget"
          question="What can you invest in your growth right now?"
          options={INVESTMENT_BUDGET_OPTIONS}
          value={values.investmentBudget}
          headingRef={headingRef}
          onSelect={onSelectInvestmentBudget}
        />
      );

    case "contact":
      return (
        <ContactStep
          register={register}
          errors={errors}
          headingRef={headingRef}
        />
      );
  }
}
