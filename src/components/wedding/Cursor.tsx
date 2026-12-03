import { useEffect, useRef } from "react";

import { Mandala } from "./Ornaments";
import { gsap, prefersReducedMotion } from "./util";

/** A gold dot with a trailing mandala ring, on devices with a real mouse only. */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || prefersReducedMotion()) return;
    const d = dot.current;
    const r = ring.current;
    if (!d || !r) return;
    document.documentElement.classList.add("has-custom-cursor");
    gsap.set([d, r], { xPercent: -50, yPercent: -50, opacity: 0 });
    const dx = gsap.quickTo(d, "x", { duration: 0.08 });
    const dy = gsap.quickTo(d, "y", { duration: 0.08 });
    const rx = gsap.quickTo(r, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(r, "y", { duration: 0.5, ease: "power3" });
    const move = (e: PointerEvent) => {
      gsap.to([d, r], { opacity: 1, duration: 0.3, overwrite: "auto" });
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const interactive = (e.target as Element | null)?.closest?.("button, a");
      gsap.to(r, { scale: interactive ? 1.7 : 1, duration: 0.3, overwrite: "auto" });
    };
    window.addEventListener("pointermove", move);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  return (
    <>
      <div ref={ring} className="pointer-events-none fixed top-0 left-0 z-[70] size-12 text-gold opacity-0">
        <Mandala className="spin-medium size-full" />
      </div>
      <div
        ref={dot}
        className="shadow-gold pointer-events-none fixed top-0 left-0 z-[70] size-2 rounded-full bg-gold-bright opacity-0"
      />
    </>
  );
}
