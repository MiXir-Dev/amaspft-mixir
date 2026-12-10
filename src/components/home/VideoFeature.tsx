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
      <div className="relative aspect-video overflow-hidden rounded-xl border border-white/10 bg-surface-1 shadow-[0_24px_80px_-48px_rgba(193,225,194,0.35)] sm:rounded-3xl">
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
              className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />

            <div className="absolute inset-0 bg-black/10 transition duration-300 group-hover:bg-transparent" />

            <div className="absolute inset-0 flex items-center justify-center">
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/15 text-white shadow-[0_10px_40px_-6px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.35),inset_0_0_0_1px_rgba(255,255,255,0.18)] backdrop-blur-xl backdrop-saturate-150 transition-[transform,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.08] group-hover:bg-white/25 group-active:scale-[0.88] group-active:bg-white/30 group-active:duration-100 sm:h-20 sm:w-20">
                <span
                  className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/25 via-transparent to-transparent"
                  aria-hidden="true"
                />
                {active ? (
                  <span
                    className="relative h-6 w-6 animate-spin rounded-full border-[2.5px] border-white/30 border-t-white sm:h-7 sm:w-7"
                    aria-hidden="true"
                  />
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    className="relative h-7 w-7 translate-x-[2px] fill-current drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)] sm:h-8 sm:w-8"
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
