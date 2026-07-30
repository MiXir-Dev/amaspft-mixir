import {
  FaDiscord,
  FaInstagram,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";

import { WhopIcon } from "@/components/icons/WhopIcon";
import {
  DISCORD_URL,
  INSTAGRAM_URL,
  TIKTOK_URL,
  WHOP_URL,
  X_URL,
  YOUTUBE_URL,
} from "@/constants/app.const";
import type { SocialLink } from "@/types/social";

export const SOCIAL_LINKS: SocialLink[] = [
  { label: "X", href: X_URL, icon: FaXTwitter },
  { label: "Instagram", href: INSTAGRAM_URL, icon: FaInstagram },
  { label: "YouTube", href: YOUTUBE_URL, icon: FaYoutube },
  { label: "TikTok", href: TIKTOK_URL, icon: FaTiktok },
  { label: "Discord", href: DISCORD_URL, icon: FaDiscord },
  { label: "Whop", href: WHOP_URL, icon: WhopIcon },
];
