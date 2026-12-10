export type MentorshipContactChannel = "Instagram" | "X";

export const SITE_URL = "https://amaspft.com";
export const SITE_NAME = "AmasPFT";
export const TRADER_NAME = "AmasPFT";
export const ALTERNATE_BRAND_NAME = "Pockets Full Trading";
export const AppRoute = {
  HOME: "/mentorship",
  MENTORSHIP_APPLY: "/mentorship/apply",
  INSTAGRAM: "/ig",
  YOUTUBE: "/ytb",
} as const;
export const BRAND_DESCRIPTION =
  "AmasPFT is the official home of Pockets Full Trading, featuring verified futures trading payouts, monthly results, community reviews, and mentorship.";
export const VIDEO_URL = "https://youtu.be/hLD6UW4B_Cw?si=4rIbMEsrlX9L21xf";
// Hero video details for search engines. Update together with VIDEO_URL.
export const VIDEO_ID = "hLD6UW4B_Cw";
export const VIDEO_TITLE = "Why Most Traders Fail Prop Firms";
export const VIDEO_DESCRIPTION =
  "AmasPFT breaks down the math behind prop firm challenges: risk-to-reward, drawdown and why most traders fail them.";
export const VIDEO_UPLOAD_DATE = "2026-11-30T11:19:47-08:00";
export const VIDEO_DURATION = "PT33M1S";
export const PRIMARY_CTA = "Apply for 1-on-1 Mentorship";
// Total payouts across every firm, shown in headings.
export const LIFETIME_PAYOUTS = "$200,000+";
// Tradeify only: the figure printed on the lifetime certificate image.
export const TRADEIFY_LIFETIME_PAYOUTS = "$116,368";
export const WHOP_RATING = "4.83";
export const WHOP_REVIEW_COUNT = 127;
export const BRAND_IMAGE_PATH = "/amaspft-profile-ig.webp";
export const OG_IMAGE_PATH = "/og.webp";
export const OG_X_IMAGE_PATH = "/og_x.webp";
export const X_URL = "https://x.com/amaspft";
export const INSTAGRAM_URL = "https://www.instagram.com/amas.pft";
export const YOUTUBE_URL = "https://youtube.com/@amaspft";
export const TIKTOK_URL = "https://www.tiktok.com/@amas_pft";
export const DISCORD_URL = "https://discord.com/invite/jVWuy5CvDX";
export const WHOP_URL = "https://whop.com/vip-ff-e142/";
export const MENTORSHIP_CHECKOUT_URL =
  "https://whop.com/checkout/plan_XEXtLXVAkCYz7/";
export const INSTAGRAM_DM_URL = "https://ig.me/m/amas.pft";
export const INSTAGRAM_PROFILE_IMAGE_PATH = "/amaspft-profile-ig.webp";
export const X_PROFILE_IMAGE_PATH = "/amaspft-profile-x.webp";
export const AMASPFT_ENTITY_ID = `${SITE_URL}/#amaspft`;
export const POCKETS_FULL_TRADING_ENTITY_ID = `${SITE_URL}/#pockets-full-trading`;
export const WEBSITE_ENTITY_ID = `${SITE_URL}/#website`;

export const SAME_AS_LINKS = [
  X_URL,
  INSTAGRAM_URL,
  YOUTUBE_URL,
  TIKTOK_URL,
  DISCORD_URL,
  WHOP_URL,
];

export const MENTORSHIP_SUCCESS_CONTACTS: Record<
  MentorshipContactChannel,
  {
    actionHref: string;
    actionLabel: string;
    ariaLabel: string;
    handle: string;
    iconColor: string;
    imageAlt: string;
    imagePath: string;
    label: "Instagram" | "𝕏";
    message: string;
  }
> = {
  Instagram: {
    actionHref: INSTAGRAM_DM_URL,
    actionLabel: 'DM "MENTORSHIP" on Instagram',
    ariaLabel: "DM AmasPFT for mentorship on Instagram",
    handle: "@amas.pft",
    iconColor: "#E4405F",
    imageAlt: "AmasPFT Instagram profile photo",
    imagePath: INSTAGRAM_PROFILE_IMAGE_PATH,
    label: "Instagram",
    message: "He is waiting for your message now.",
  },
  X: {
    actionHref: X_URL,
    actionLabel: 'DM "MENTORSHIP" on 𝕏',
    ariaLabel: "DM AmasPFT for mentorship on 𝕏",
    handle: "@AmasPFT",
    iconColor: "#111111",
    imageAlt: "AmasPFT X profile photo",
    imagePath: X_PROFILE_IMAGE_PATH,
    label: "𝕏",
    message: "He is waiting for your message now.",
  },
};

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}
