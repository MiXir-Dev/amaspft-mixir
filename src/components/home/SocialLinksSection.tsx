import { useEffect, useState } from "react";

import { Dock, DockIcon } from "@/components/ui/dock";
import { SOCIAL_LINKS } from "@/constants/social-links.const";

// One wave period is 1440 units; the path holds two so it can loop seamlessly
// by sliding left by half its width.
function wavePath(amplitude: number, offset: number) {
  const top = 100 - amplitude + offset;
  const bottom = 100 + amplitude + offset;
  return `M0 ${100 + offset} C360 ${top} 1080 ${bottom} 1440 ${100 + offset} C1800 ${top} 2520 ${bottom} 2880 ${100 + offset} V200 H0 Z`;
}

const WAVES = [
  // Back to front: dimmer and slower behind, brighter and faster in front.
  { amplitude: 34, offset: -10, opacity: 0.16, duration: "38s", blur: 6 },
  { amplitude: 26, offset: 14, opacity: 0.24, duration: "26s", blur: 2 },
  { amplitude: 18, offset: 36, opacity: 0.34, duration: "18s", blur: 0 },
];

function Waves() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-44 overflow-hidden [mask-image:linear-gradient(to_top,transparent,black_40%)] sm:h-52"
      aria-hidden="true"
    >
      {WAVES.map((wave, i) => (
        <svg
          key={i}
          viewBox="0 0 2880 200"
          preserveAspectRatio="none"
          className="animate-wave-drift absolute bottom-0 left-0 h-full w-[200%]"
          style={{
            animationDuration: wave.duration,
            opacity: wave.opacity,
            filter: wave.blur ? `blur(${wave.blur}px)` : undefined,
          }}
        >
          <defs>
            <linearGradient id={`wave-fill-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--mint)" stopOpacity="1" />
              <stop offset="100%" stopColor="var(--mint)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d={wavePath(wave.amplitude, wave.offset)}
            fill={`url(#wave-fill-${i})`}
          />
        </svg>
      ))}
    </div>
  );
}

// Magnification follows the mouse, so only enable it for a real hover pointer.
// Touch screens never fire "mouse leave", which would leave icons enlarged.
function useCanHover() {
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setCanHover(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return canHover;
}

export function SocialLinksSection() {
  const canHover = useCanHover();

  const getAriaLabel = (label: string) => {
    if (label === "Discord") {
      return "Join AmasPFT on Discord";
    }

    return `Open AmasPFT on ${label}`;
  };

  return (
    <section className="relative overflow-hidden pb-44 pt-12 sm:pb-52 sm:pt-16">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] bg-[radial-gradient(60%_70%_at_50%_100%,color-mix(in_oklab,var(--mint)_16%,transparent),transparent_70%)] [mask-image:linear-gradient(to_top,transparent,black_30%)]"
        aria-hidden="true"
      />
      <Waves />

      <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        <span className="text-xs font-medium uppercase tracking-[0.22em] text-mint sm:text-sm">
          FOLLOW THE PROCESS
        </span>
        <Dock
          iconSize={40}
          iconMagnification={60}
          iconDistance={140}
          disableMagnification={!canHover}
          className="mt-12 h-[56px] max-w-full gap-1.5 px-1.5 sm:gap-2 sm:px-2 border-mint/20 bg-white/[0.04] shadow-[0_20px_60px_-25px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)]"
        >
          {SOCIAL_LINKS.map((s) => {
            const Icon = s.icon;
            return (
              <DockIcon
                key={s.label}
                className="group relative bg-white/[0.03] text-muted-foreground transition-[color,background-color,box-shadow] duration-300 hover:bg-mint/[0.12] hover:text-mint hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--mint)_45%,transparent),0_0_28px_-4px_color-mix(in_oklab,var(--mint)_60%,transparent)] has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-mint"
              >
                <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-background/90 px-2.5 py-1 text-xs text-foreground/80 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                  {s.label}
                </span>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={getAriaLabel(s.label)}
                  className="absolute inset-0 rounded-full focus:outline-none"
                />
                <Icon className="size-[72%]" aria-hidden="true" />
              </DockIcon>
            );
          })}
        </Dock>
      </div>
    </section>
  );
}
