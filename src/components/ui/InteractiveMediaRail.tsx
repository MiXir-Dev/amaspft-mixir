import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import AutoScroll from "embla-carousel-auto-scroll";
import { cn } from "@/lib/utils";

const Lightbox = lazy(() => import("@/components/ui/DeferredLightbox"));

type InteractiveMediaRailProps<T> = {
  items: T[];
  duration?: number;
  speed?: number;
  itemClassName?: string;
  getImageSrc: (item: T) => string;
  getImageAlt: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  renderViewerFooter?: (item: T) => React.ReactNode;
};

export function InteractiveMediaRail<T>({
  items,
  speed = 1.2,
  itemClassName,
  getImageSrc,
  getImageAlt,
  renderItem,
  renderViewerFooter,
}: InteractiveMediaRailProps<T>) {
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: true,
      dragFree: true,
      align: "start",
    },
    [
      AutoScroll({
        speed,
        startDelay: 400,
        playOnInit: false,
        stopOnInteraction: false,
        stopOnFocusIn: true,
      }),
    ],
  );

  useEffect(() => {
    if (!emblaApi) return;

    const autoScroll = emblaApi.plugins().autoScroll;
    const viewport = emblaApi.rootNode();
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) autoScroll?.play();
        else autoScroll?.stop();
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(viewport);

    return () => {
      observer.disconnect();
      autoScroll?.stop();
    };
  }, [emblaApi]);

  const slides = useMemo(
    () =>
      items.map((item) => ({
        src: getImageSrc(item),
        alt: getImageAlt(item),
      })),
    [getImageAlt, getImageSrc, items],
  );

  return (
    <>
      <div
        ref={emblaRef}
        className="overflow-hidden cursor-grab active:cursor-grabbing"
      >
        <div className="flex touch-pan-y">
          {items.map((item, index) => {
            const alt = getImageAlt(item);

            return (
              <div
                key={index}
                className={cn("min-w-0 flex-[0_0_auto] px-2.5", itemClassName)}
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  className="block w-full rounded-2xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-mint focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                  aria-label={`Open image preview: ${alt}`}
                >
                  {renderItem(item, index)}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {lightboxIndex >= 0 && (
        <Suspense fallback={null}>
          <Lightbox
            open
            close={() => setLightboxIndex(-1)}
            index={lightboxIndex}
            slides={slides}
            controller={{ closeOnBackdropClick: true }}
            styles={
              renderViewerFooter ? { slide: { paddingBottom: 64 } } : undefined
            }
            render={
              renderViewerFooter
                ? {
                    slideFooter: ({ slide }) => {
                      const itemIndex = slides.findIndex(
                        ({ src }) => src === slide.src,
                      );

                      if (itemIndex < 0) return null;

                      return (
                        <footer className="absolute inset-x-0 bottom-6 z-10 mx-auto w-[min(92vw,640px)] text-center text-sm text-white/60">
                          {renderViewerFooter(items[itemIndex])}
                        </footer>
                      );
                    },
                  }
                : undefined
            }
          />
        </Suspense>
      )}
    </>
  );
}
