import { useEffect } from "react";

/**
 * Pins the page behind an open overlay: on iOS only `position: fixed` stops
 * touch scrolling from reaching the page.
 */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    const { body } = document;
    const scrollY = window.scrollY;
    const { position, top, width } = body.style;
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";

    return () => {
      Object.assign(body.style, { position, top, width });
      window.scrollTo(0, scrollY);
    };
  }, [locked]);
}
