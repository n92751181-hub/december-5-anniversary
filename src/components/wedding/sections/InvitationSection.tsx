import { useEffect, useRef, useState } from "react";

import { coupleNames, occasion } from "@/content/site";

import { Corner, Divider, Mandala } from "../Ornaments";
import { TriFold } from "../TriFold";
import { gsap, seg, smooth, usePinnedProgress } from "../util";

const CORNERS = [
  { r: 0, pos: { top: -18, left: -18 }, from: [-1, -1] },
  { r: 90, pos: { top: -18, right: -18 }, from: [1, -1] },
  { r: 180, pos: { bottom: -18, right: -18 }, from: [1, 1] },
  { r: 270, pos: { bottom: -18, left: -18 }, from: [-1, 1] },
] as const;

export function InvitationSection() {
  const ref = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 520, mid: 250 });
  const info = occasion(new Date());

  useEffect(() => {
    const measure = () => {
      const vw = window.innerWidth;
      const w = Math.min(vw * 0.86, 600);
      const mid = Math.min(vw < 640 ? w * 0.72 : w * 0.48, window.innerHeight * 0.36);
      setSize({ w, mid });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  usePinnedProgress(ref, {
    onUpdate: (p) => {
      const el = wrap.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      gsap.set(top.current, { rotationX: -178 * (1 - smooth(seg(p, 0.1, 0.4))) });
      gsap.set(bottom.current, { rotationX: 178 * (1 - smooth(seg(p, 0.2, 0.5))) });
      gsap.set(el, { rotationX: 22 * (1 - smooth(seg(p, 0, 0.5))), scale: 0.82 + 0.18 * smooth(seg(p, 0, 0.5)) });
      q(".iv-corner").forEach((n, i) => {
        const c = CORNERS[i];
        if (!c) return;
        const k = 1 - smooth(seg(p, 0.42 + i * 0.04, 0.66 + i * 0.04));
        gsap.set(n, { x: c.from[0] * k * window.innerWidth * 0.7, y: c.from[1] * k * window.innerHeight * 0.7, rotation: c.r + k * 240, opacity: 1 - k * 0.6 });
      });
      q(".iv-line").forEach((n, i) => {
        const k = smooth(seg(p, 0.5 + i * 0.045, 0.6 + i * 0.045));
        gsap.set(n, { opacity: k, y: 16 * (1 - k), letterSpacing: `${0.4 - 0.1 * k}em` });
      });
      gsap.set(q(".iv-mandala"), { opacity: 0.25 * seg(p, 0.3, 0.6), rotation: p * 120 });
    },
  });

  const small = "iv-line font-display text-[0.6rem] text-gold-deep uppercase sm:text-xs";

  return (
    <section ref={ref} data-traveller="flower" className="relative h-[340vh]" aria-label="The royal invitation">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden" style={{ perspective: 1800 }}>
        <p className="absolute top-[6vh] font-display text-xs tracking-[0.45em] text-gold uppercase">Chapter four · The royal invitation</p>
        <div ref={wrap} className="relative transform-3d">
          <div className="iv-mandala pointer-events-none absolute top-1/2 left-1/2 -z-10 size-[130vmin] -translate-1/2 text-gold opacity-0">
            <Mandala className="size-full" />
          </div>
          <TriFold
            width={size.w}
            middleHeight={size.mid}
            topRef={top}
            bottomRef={bottom}
            top={
              <div className="flex h-full flex-col items-center justify-end gap-2 pb-3">
                <Mandala className="size-10 text-gold-deep sm:size-12" />
                <p className={small}>With hearts full of gratitude</p>
              </div>
            }
            middle={
              <div className="flex h-full flex-col items-center justify-center gap-1 px-4 text-center">
                <p className="iv-line font-script text-5xl leading-tight text-card-foreground sm:text-7xl" style={{ letterSpacing: "normal" }}>
                  {coupleNames}
                </p>
                <p className={small}>celebrate their</p>
                <p className="iv-line font-display text-base font-semibold text-card-foreground uppercase sm:text-2xl">{info.label}</p>
              </div>
            }
            bottom={
              <div className="flex h-full flex-col items-center justify-start gap-2 pt-3 text-center">
                <Divider className="[&_span]:from-transparent [&_span]:to-gold-deep [&_svg]:text-gold-deep" />
                <p className="iv-line font-display text-xs text-card-foreground uppercase sm:text-base">
                  {info.weekday} · {info.dateText}
                </p>
                <p className="iv-line font-serif text-base text-card-foreground/80 normal-case italic sm:text-xl" style={{ letterSpacing: "normal" }}>
                  {info.number && info.number > 1 ? `${info.number} years` : "One year"} of marriage, a lifetime still to come
                </p>
              </div>
            }
          />
          {CORNERS.map((c) => (
            <Corner key={c.r} className="iv-corner absolute size-16 text-gold-bright sm:size-24" style={{ ...c.pos, marginTop: "top" in c.pos ? -size.mid / 2 : 0, marginBottom: "bottom" in c.pos ? -size.mid / 2 : 0 }} />
          ))}
        </div>
      </div>
    </section>
  );
}
