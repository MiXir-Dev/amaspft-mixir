import { z } from "zod";

export const TRADER_STAGE_OPTIONS = [
  {
    value: "aspiring",
    label: "Aspiring trader",
    description: "Not consistently profitable yet",
  },
  {
    value: "trading_0_5k",
    label: "Already trading",
    description: "Making $0 to $5k per month",
  },
  {
    value: "trading_5k_plus",
    label: "Established trader",
    description: "Making $5k to $10k or more per month",
  },
] as const;

export const TRADING_CHALLENGE_OPTIONS = [
  {
    value: "risk_management",
    label: "Risk management",
    description: "Losses are too large or inconsistent",
  },
  {
    value: "overtrading",
    label: "Overtrading",
    description: "Taking too many low quality setups",
  },
  {
    value: "experience",
    label: "Lack of experience",
    description: "Still developing skill and screen time",
  },
  {
    value: "psychology",
    label: "Trading psychology",
    description: "Emotions are affecting execution",
  },
  {
    value: "other",
    label: "Something else",
    description: "Another issue is holding me back",
  },
] as const;

export const INVESTMENT_BUDGET_OPTIONS = [
  { value: "under_500", label: "Under $500" },
  { value: "500_2k", label: "$500 to $2k" },
  { value: "2k_5k", label: "$2k to $5k" },
  { value: "5k_10k", label: "$5k to $10k" },
  { value: "10k_plus", label: "$10k+" },
] as const;

export const mentorshipApplicationSchema = z.object({
  traderStage: z.enum(["aspiring", "trading_0_5k", "trading_5k_plus"]),
  tradingChallenge: z.enum([
    "risk_management",
    "overtrading",
    "experience",
    "psychology",
    "other",
  ]),
  goal90Days: z
    .string()
    .trim()
    .min(20, "Write at least 20 characters.")
    .max(240, "Keep your answer under 240 characters."),
  investmentBudget: z.enum([
    "under_500",
    "500_2k",
    "2k_5k",
    "5k_10k",
    "10k_plus",
  ]),
  fullName: z.string().trim().min(2, "Enter your full name.").max(100),
  phone: z
    .string()
    .trim()
    .min(1, "Enter your phone number.")
    .max(30)
    .refine(
      (value) => value.replace(/\D/g, "").length >= 7,
      "Enter a valid phone number.",
    ),
  email: z.string().trim().email("Enter a valid email address.").max(160),
  pageUrl: z.string().url().optional(),
  utmSource: z.string().max(255).optional(),
  utmMedium: z.string().max(255).optional(),
  utmCampaign: z.string().max(255).optional(),
  utmContent: z.string().max(255).optional(),
});

export type MentorshipApplicationData = z.infer<
  typeof mentorshipApplicationSchema
>;

export type MentorshipChoiceOption = {
  value: string;
  label: string;
  description?: string;
};

export const TRADER_STAGE_LABELS: Record<
  MentorshipApplicationData["traderStage"],
  string
> = {
  aspiring: "Aspiring trader, not consistently profitable yet",
  trading_0_5k: "Already trading, making $0 to $5k per month",
  trading_5k_plus: "Established trader, making $5k to $10k or more per month",
};

export const TRADING_CHALLENGE_LABELS: Record<
  MentorshipApplicationData["tradingChallenge"],
  string
> = {
  risk_management: "Risk management",
  overtrading: "Overtrading",
  experience: "Lack of experience",
  psychology: "Trading psychology",
  other: "Something else",
};

export const INVESTMENT_BUDGET_LABELS: Record<
  MentorshipApplicationData["investmentBudget"],
  string
> = {
  under_500: "Under $500",
  "500_2k": "$500 to $2k",
  "2k_5k": "$2k to $5k",
  "5k_10k": "$5k to $10k",
  "10k_plus": "$10k+",
};
