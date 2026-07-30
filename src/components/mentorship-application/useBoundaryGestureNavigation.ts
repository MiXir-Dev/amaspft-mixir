import { useEffect, type RefObject } from "react";

const WHEEL_THRESHOLD = 90;
const SWIPE_THRESHOLD = 70;

function isTextEntryTarget(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
  );
}

function isTouchControl(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    Boolean(
      target.closest(
        "button, a, label, input, textarea, select, [contenteditable='true']",
      ),
    )
  );
}

interface GestureNavigationProps {
  scrollRef: RefObject<HTMLDivElement | null>;
  enabled: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  onBack: () => void;
  onForward: () => void;
}

export function useBoundaryGestureNavigation({
  scrollRef,
  enabled,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
}: GestureNavigationProps) {
  useEffect(() => {
    const element = scrollRef.current;

    if (!element || !enabled) {
      return;
    }

    let wheelDelta = 0;
    let wheelResetTimer = 0;
    let gestureLocked = false;
    let touchStartY: number | null = null;
    let touchStartedAtTop = false;
    let touchStartedAtBottom = false;
    let touchStartedOnControl = false;

    const isAtTop = () => element.scrollTop <= 2;
    const isAtBottom = () =>
      element.scrollTop + element.clientHeight >= element.scrollHeight - 2;

    const lockGesture = () => {
      gestureLocked = true;
      window.setTimeout(() => {
        gestureLocked = false;
      }, 500);
    };

    const handleWheel = (event: WheelEvent) => {
      if (gestureLocked || isTextEntryTarget(event.target)) return;

      const movingForward = event.deltaY > 0;

      if (movingForward && !isAtBottom()) return;
      if (!movingForward && !isAtTop()) return;
      if ((movingForward && !canGoForward) || (!movingForward && !canGoBack)) return;

      event.preventDefault();
      wheelDelta += event.deltaY;
      window.clearTimeout(wheelResetTimer);
      wheelResetTimer = window.setTimeout(() => {
        wheelDelta = 0;
      }, 150);

      if (Math.abs(wheelDelta) < WHEEL_THRESHOLD) return;

      const shouldGoForward = wheelDelta > 0;
      wheelDelta = 0;
      lockGesture();

      if (shouldGoForward) onForward();
      else onBack();
    };

    const handleTouchStart = (event: TouchEvent) => {
      touchStartedOnControl = isTouchControl(event.target);
      touchStartY = event.touches[0]?.clientY ?? null;
      touchStartedAtTop = isAtTop();
      touchStartedAtBottom = isAtBottom();
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (gestureLocked || touchStartedOnControl || touchStartY === null) return;
      const endY = event.changedTouches[0]?.clientY;
      if (endY === undefined) return;

      const distance = touchStartY - endY;
      touchStartY = null;

      if (distance > SWIPE_THRESHOLD && touchStartedAtBottom && canGoForward) {
        lockGesture();
        onForward();
        return;
      }

      if (distance < -SWIPE_THRESHOLD && touchStartedAtTop && canGoBack) {
        lockGesture();
        onBack();
      }
    };

    element.addEventListener("wheel", handleWheel, { passive: false });
    element.addEventListener("touchstart", handleTouchStart, {
      passive: true,
    });
    element.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.clearTimeout(wheelResetTimer);
      element.removeEventListener("wheel", handleWheel);
      element.removeEventListener("touchstart", handleTouchStart);
      element.removeEventListener("touchend", handleTouchEnd);
    };
  }, [canGoBack, canGoForward, enabled, onBack, onForward, scrollRef]);
}
