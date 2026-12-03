import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Progress of p through the window [a, b], clamped to 0..1. */
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0 outside [a, d], 1 between b and c, eased ramps in between. */
export const bell = (p: number, a: number, b: number, c: number, d: number) =>
  smooth(seg(p, a, b)) * (1 - smooth(seg(p, c, d)));

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isLowPower = () =>
  typeof navigator !== "undefined" &&
  ((navigator.hardwareConcurrency ?? 8) <= 4 || window.innerWidth < 768);

type PinOptions = {
  onUpdate: (progress: number) => void;
  onToggle?: (active: boolean) => void;
};

/**
 * Scrubs a tall wrapper whose child is `sticky top-0 h-screen`: progress runs 0..1 while
 * the child is pinned. Sticky positioning keeps the layout stable, unlike pin spacers.
 */
export function usePinnedProgress(ref: RefObject<HTMLElement | null>, options: PinOptions) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => options.onUpdate(self.progress),
      onToggle: (self) => options.onToggle?.(self.isActive),
      onRefresh: (self) => {
        options.onToggle?.(self.isActive);
        options.onUpdate(self.progress);
      },
    });
    return () => trigger.kill();
    // The callbacks only touch refs and module state, so one trigger per mount is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

export { gsap, ScrollTrigger };
