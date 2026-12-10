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
      className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_35%,black_70%,transparent)] sm:h-48"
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

export function SocialLinksSection() {
  const getAriaLabel = (label: string) => {
    if (label === "Discord") {
      return "Join AmasPFT on Discord";
    }

    return `Open AmasPFT on ${label}`;
  };

  return (
    <section className="relative overflow-hidden pb-20 pt-40 sm:pb-24 sm:pt-48">
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[420px] bg-[radial-gradient(60%_70%_at_50%_100%,color-mix(in_oklab,var(--mint)_16%,transparent),transparent_70%)] [mask-image:linear-gradient(to_top,transparent,black_30%)]"
        aria-hidden="true"
      />
      <Waves />

      <div className="relative mx-auto max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        <span className="text-xs font-medium uppercase tracking-[0.22em] text-mint sm:text-sm">
          FOLLOW THE PROCESS
        </span>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          {SOCIAL_LINKS.map((s) => {
            const Icon = s.icon;
            return (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={getAriaLabel(s.label)}
                className="inline-flex h-11 w-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-background/60 text-sm text-muted-foreground backdrop-blur-sm transition-[color,border-color,box-shadow] duration-300 hover:border-mint/50 hover:text-mint hover:shadow-[0_0_24px_-6px_color-mix(in_oklab,var(--mint)_60%,transparent)] focus:outline-none focus-visible:ring-2 focus-visible:ring-mint sm:w-auto sm:px-5 sm:py-2.5"
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{s.label}</span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
