import { useEffect, useRef, useState } from "react";

function shuffledCopy<T>(items: readonly T[]) {
  const shuffled = [...items];

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }

  return shuffled;
}

export function useInitializedShuffle<T>(items: readonly T[]) {
  const [initializedItems, setInitializedItems] = useState(() => [...items]);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;

    initializedRef.current = true;
    setInitializedItems(shuffledCopy(items));
  }, [items]);

  return initializedItems;
}
