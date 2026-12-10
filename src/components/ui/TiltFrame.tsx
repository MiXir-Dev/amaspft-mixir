import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Fixed tilts so cards look hand-placed and render the same on server and client.
const TILTS = [-1.8, 1.3, -0.9, 1.7, -1.3, 0.8, -1.5, 1.1];

/** Card classes: a mint ring and glow that light up when the frame is hovered. */
export const tiltGlowCardClass =
  "shadow-[0_0_0_0_transparent,0_24px_50px_-24px_rgba(0,0,0,0.9)] transition-[border-color,box-shadow] duration-500 ease-out group-hover/tilt:border-mint group-hover/tilt:shadow-[0_0_0_3px_color-mix(in_oklab,var(--mint)_70%,transparent),0_30px_80px_-16px_color-mix(in_oklab,var(--mint)_55%,transparent)] motion-reduce:transition-none";

/** Pill classes: a label that glows mint when the frame is hovered. */
export const tiltGlowPillClass =
  "transition-[color,background-color,border-color,box-shadow] duration-500 ease-out group-hover/tilt:border-mint/70 group-hover/tilt:bg-mint/15 group-hover/tilt:text-mint group-hover/tilt:shadow-[0_0_18px_-2px_color-mix(in_oklab,var(--mint)_70%,transparent)] motion-reduce:transition-none";

/** Rail item spacing that leaves room for the tilt, lift and glow. */
export const tiltRailItemClass = "px-3 py-10 sm:px-4";

type TiltFrameProps = {
  index: number;
  className?: string;
  children: ReactNode;
};

/** Slightly tilted wrapper that straightens, lifts and springs on hover. */
export function TiltFrame({ index, className, children }: TiltFrameProps) {
  return (
    <div
      style={{ rotate: `${TILTS[index % TILTS.length]}deg` }}
      className={cn(
        "group/tilt transition-[rotate,translate,scale] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:!rotate-0 hover:-translate-y-2 hover:scale-[1.04] motion-reduce:transition-none",
        className,
      )}
    >
      {children}
    </div>
  );
}
