import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import thumbnailImg from "@/assets/logo/thumbnail.webp";
import { VIDEO_URL } from "@/constants/app.const";

type YTPlayer = { playVideo: () => void; destroy: () => void };
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      host?: string;
      videoId: string;
      width?: string;
      height?: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (e: { target: YTPlayer }) => void;
        onStateChange?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const YT_HOST = "https://www.youtube-nocookie.com";

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      ytApiPromise = null;
      reject(new Error("Failed to load YouTube API"));
    };
    document.head.appendChild(script);
  });

  return ytApiPromise;
}

let warmed = false;

function warmConnections() {
  if (warmed) return;
  warmed = true;
  for (const href of [
    YT_HOST,
    "https://www.youtube.com",
    "https://www.google.com",
    "https://i.ytimg.com",
  ]) {
    const link = document.createElement("link");
    link.rel = "preconnect";
    link.href = href;
    link.crossOrigin = "";
    document.head.appendChild(link);
  }
}

function getYouTubeVideoId(videoUrl: string) {
  const url = new URL(videoUrl);

  if (url.hostname.includes("youtu.be")) {
    return url.pathname.slice(1);
  }

  return url.searchParams.get("v") ?? "";
}

export function VideoFeature() {
  const [active, setActive] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null);

  const videoId = useMemo(() => getYouTubeVideoId(VIDEO_URL), []);

  const fallbackEmbedUrl = `${YT_HOST}/embed/${videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;

  const activate = useCallback(() => {
    warmConnections();
    setActive(true);
  }, []);

  // Mobile browsers often ignore `autoplay=1` on an iframe that appears after a
  // tap, forcing a second tap on YouTube's own play button. Creating the player
  // through the IFrame API and calling playVideo() on ready starts playback
  // from the first tap on most phones.
  useEffect(() => {
    if (!active || !mountRef.current) return;

    let player: YTPlayer | null = null;
    let cancelled = false;
    const target = document.createElement("div");
    mountRef.current.appendChild(target);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        player = new YT.Player(target, {
          host: YT_HOST,
          videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
          },
          events: {
            onReady: (e) => {
              setPlayerReady(true);
              e.target.playVideo();
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      player?.destroy();
      target.remove();
    };
  }, [active, videoId]);

  const showPoster = !active || (!playerReady && !failed);

  return (
    <div id="watch" className="relative -mx-2 sm:mx-0">
      <div className="group/video relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-surface-1 shadow-[0_24px_80px_-48px_rgba(193,225,194,0.35)] sm:rounded-3xl transition-[border-color,box-shadow] duration-500 ease-out hover:border-mint/60 hover:shadow-[0_0_0_1px_color-mix(in_oklab,var(--mint)_45%,transparent),0_30px_90px_-30px_color-mix(in_oklab,var(--mint)_55%,transparent)] motion-reduce:transition-none">
        {active && !failed && (
          <div
            ref={mountRef}
            className="absolute inset-0 [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:h-full [&_iframe]:w-full"
          />
        )}

        {active && failed && (
          <iframe
            src={fallbackEmbedUrl}
            title="AmasPFT video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        )}

        {showPoster && (
          <button
            type="button"
            onClick={activate}
            onPointerEnter={warmConnections}
            onTouchStart={warmConnections}
            disabled={active}
            className="group absolute inset-0 z-10 h-full w-full cursor-pointer touch-manipulation select-none [-webkit-tap-highlight-color:transparent] overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-4 focus-visible:ring-offset-background disabled:cursor-wait"
            aria-label="Play AmasPFT futures trading video"
          >
            <img
              src={thumbnailImg}
              alt="AmasPFT explaining prop firm math: risk-to-reward and drawdown"
              width={1280}
              height={720}
              decoding="async"
              loading="eager"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-black/15 transition-colors duration-300 group-hover:bg-black/5" />

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="relative flex h-[72px] w-[72px] items-center justify-center rounded-full bg-black/35 text-white shadow-[0_12px_40px_-8px_rgba(0,0,0,0.7),inset_0_1px_0_0_rgba(255,255,255,0.3)] ring-1 ring-white/30 backdrop-blur-xl backdrop-saturate-150 transition-[transform,background-color,color,box-shadow] duration-300 ease-out group-hover:scale-105 group-hover:bg-black/50 group-hover:text-mint group-hover:ring-mint/60 group-active:scale-95 group-active:duration-100 sm:h-[88px] sm:w-[88px]">
                <span
                  className="pointer-events-none absolute -inset-2.5 scale-90 rounded-full ring-1 ring-mint/50 opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none"
                  aria-hidden="true"
                />
                {active ? (
                  <span
                    className="h-6 w-6 animate-spin rounded-full border-[2.5px] border-current/30 border-t-current sm:h-7 sm:w-7"
                    aria-hidden="true"
                  />
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="h-7 w-7 fill-current sm:h-9 sm:w-9"
                    aria-hidden="true"
                  >
                    <path d="M7 4.5v15a1 1 0 0 0 1.52.85l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
                  </svg>
                )}
              </span>
            </div>
          </button>
        )}
      </div>

      <div className="pointer-events-none absolute -inset-x-10 -bottom-10 h-40 bg-mint/10 opacity-40 blur-3xl" />
    </div>
  );
}
