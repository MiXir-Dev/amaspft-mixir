import { createServerFn } from "@tanstack/react-start";

import {
  INVESTMENT_BUDGET_LABELS,
  mentorshipApplicationSchema,
  TRADER_STAGE_LABELS,
  TRADING_CHALLENGE_LABELS,
  type MentorshipApplicationData,
} from "@/features/mentorship-application/application.schema";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function sendToTelegram(data: MentorshipApplicationData) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    throw new Error("Telegram environment variables are missing.");
  }

  const message = [
    "<b>🔥 New 1-on-1 mentorship application</b>",
    "",
    `<b>Name:</b> ${escapeHtml(data.fullName)}`,
    `<b>Phone:</b> ${escapeHtml(data.phone)}`,
    `<b>Email:</b> ${escapeHtml(data.email)}`,
    "",
    `<b>Current stage:</b> ${escapeHtml(TRADER_STAGE_LABELS[data.traderStage])}`,
    `<b>Biggest challenge:</b> ${escapeHtml(
      TRADING_CHALLENGE_LABELS[data.tradingChallenge],
    )}`,
    `<b>90-day goal:</b> ${escapeHtml(data.goal90Days)}`,
    `<b>Budget:</b> ${escapeHtml(
      INVESTMENT_BUDGET_LABELS[data.investmentBudget],
    )}`,
    "",
    `<b>Source:</b> ${escapeHtml(data.utmSource ?? "Direct / unknown")}`,
    `<b>Campaign:</b> ${escapeHtml(data.utmCampaign ?? "None")}`,
  ].join("\n");

  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`Telegram returned ${response.status}.`);
  }
}

async function sendToGoHighLevel(data: MentorshipApplicationData) {
  const webhookUrl = process.env.GHL_INBOUND_WEBHOOK_URL;

  if (!webhookUrl) {
    throw new Error("GHL_INBOUND_WEBHOOK_URL is missing.");
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      full_name: data.fullName,
      phone: data.phone,
      email: data.email,
      trader_stage: TRADER_STAGE_LABELS[data.traderStage],
      trading_challenge: TRADING_CHALLENGE_LABELS[data.tradingChallenge],
      goal_90_days: data.goal90Days,
      investment_budget: INVESTMENT_BUDGET_LABELS[data.investmentBudget],
      source: "AmasPFT mentorship website",
      page_url: data.pageUrl ?? "",
      utm_source: data.utmSource ?? "",
      utm_medium: data.utmMedium ?? "",
      utm_campaign: data.utmCampaign ?? "",
      utm_content: data.utmContent ?? "",
      submitted_at: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    throw new Error(`GoHighLevel returned ${response.status}.`);
  }
}

export const submitMentorshipApplication = createServerFn({ method: "POST" })
  .validator(mentorshipApplicationSchema)
  .handler(async ({ data }) => {
    const [telegramResult, goHighLevelResult] = await Promise.allSettled([
      sendToTelegram(data),
      sendToGoHighLevel(data),
    ]);

    if (telegramResult.status === "rejected") {
      console.error("Telegram delivery failed:", telegramResult.reason);
    }

    if (goHighLevelResult.status === "rejected") {
      console.error("GoHighLevel delivery failed:", goHighLevelResult.reason);
    }

    if (
      telegramResult.status === "rejected" &&
      goHighLevelResult.status === "rejected"
    ) {
      throw new Error("Application delivery failed.");
    }

    return {
      success: true,
      deliveredToTelegram: telegramResult.status === "fulfilled",
      deliveredToGoHighLevel: goHighLevelResult.status === "fulfilled",
    };
  });
