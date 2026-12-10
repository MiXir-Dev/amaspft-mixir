import type { Payout } from "@/types/payout";
import payout000 from "@/assets/payouts/00_live.webp";
import payout001 from "@/assets/payouts/01_live.webp";
import payout002 from "@/assets/payouts/02_prop.webp";
import payout003 from "@/assets/payouts/03_prop.webp";
import payout004 from "@/assets/payouts/04_live.webp";
import payout005 from "@/assets/payouts/05_prop.webp";
import payout006 from "@/assets/payouts/06_prop.webp";
import payout007 from "@/assets/payouts/07_prop.webp";
import payout008 from "@/assets/payouts/08_prop.webp";
import payout009 from "@/assets/payouts/09_prop.webp";
import payout010 from "@/assets/payouts/10_live.webp";
import payout011 from "@/assets/payouts/11_prop.webp";
import payout012 from "@/assets/payouts/12_live.webp";
import payout013 from "@/assets/payouts/13_live.webp";
import payout014 from "@/assets/payouts/14_live.webp";
import payout015 from "@/assets/payouts/15_live.webp";
import payout016 from "@/assets/payouts/16_live.webp";
import payout017 from "@/assets/payouts/17_prop.webp";
import payout018 from "@/assets/payouts/18_live.webp";

export const PAYOUTS: Payout[] = [
  {
    id: "payout-000",
    amount: "$3,908",
    imageSrc: payout000,
    alt: "AmasPFT Live screenshot showing a $3,908 withdrawal",
    live: true,
  },
  {
    id: "payout-001",
    amount: "$860",
    imageSrc: payout001,
    alt: "AmasPFT Live screenshot showing a $860 withdrawal",
    live: true,
  },
  {
    id: "payout-002",
    amount: "$15,000",
    imageSrc: payout002,
    alt: "AmasPFT Prop Firm screenshot showing a $15,000 withdrawal",
  },
  {
    id: "payout-003",
    amount: "$15,000",
    imageSrc: payout003,
    alt: "AmasPFT Prop Firm screenshot showing a $15,000 withdrawal",
  },
  {
    id: "payout-004",
    amount: "$1,390",
    imageSrc: payout004,
    alt: "AmasPFT Live screenshot showing a $1,390 withdrawal",
    live: true,
  },
  {
    id: "payout-005",
    amount: "$3,000",
    imageSrc: payout005,
    alt: "AmasPFT Prop Firm screenshot showing a $3,000 withdrawal",
  },
  {
    id: "payout-006",
    amount: "$9,444",
    imageSrc: payout006,
    alt: "AmasPFT Prop Firm screenshot showing a $9,444 withdrawal",
  },
  {
    id: "payout-007",
    amount: "$3,000",
    imageSrc: payout007,
    alt: "AmasPFT Prop Firm screenshot showing a $3,000 withdrawal",
  },
  {
    id: "payout-008",
    amount: "$10,467",
    imageSrc: payout008,
    alt: "AmasPFT Prop Firm screenshot showing a $10,467 withdrawal",
  },
  {
    id: "payout-009",
    amount: "$12,445",
    imageSrc: payout009,
    alt: "AmasPFT Prop Firm screenshot showing a $12,445 withdrawal",
  },
  {
    id: "payout-010",
    amount: "$2,300",
    imageSrc: payout010,
    alt: "AmasPFT Live screenshot showing a $2,300 withdrawal",
    live: true,
  },
  {
    id: "payout-011",
    amount: "$12,000",
    imageSrc: payout011,
    alt: "AmasPFT Prop Firm screenshot showing a $12,000 withdrawal",
  },
  {
    id: "payout-012",
    amount: "$1,350",
    imageSrc: payout012,
    alt: "AmasPFT Live screenshot showing a $1,350 withdrawal",
    live: true,
  },
  {
    id: "payout-013",
    amount: "$1,125",
    imageSrc: payout013,
    alt: "AmasPFT Live screenshot showing a $1,125 withdrawal",
    live: true,
  },
  {
    id: "payout-014",
    amount: "$1,460",
    imageSrc: payout014,
    alt: "AmasPFT Live screenshot showing a $1,460 withdrawal",
    live: true,
  },
  {
    id: "payout-015",
    amount: "$1,035",
    imageSrc: payout015,
    alt: "AmasPFT Live screenshot showing a $1,035 withdrawal",
    live: true,
  },
  {
    id: "payout-016",
    amount: "$2,500",
    imageSrc: payout016,
    alt: "AmasPFT Live payout certificate showing a $2,500 withdrawal",
    live: true,
  },
  {
    id: "payout-017",
    amount: "$11,720",
    imageSrc: payout017,
    alt: "AmasPFT Live payout certificate showing a $11,720 withdrawal",
    live: true,
  },
  {
    id: "payout-018",
    amount: "$10,646",
    imageSrc: payout018,
    alt: "AmasPFT Live payout certificate showing a $10,646 withdrawal",
    live: true,
  },
];

/** Short human-readable name for a payout, used in captions and structured data. */
export function payoutTitle(payout: Payout) {
  return `${payout.amount} ${payout.live ? "live" : "prop firm"} payout certificate`;
}
