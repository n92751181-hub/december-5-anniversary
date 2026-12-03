import { useEffect, useRef, useState } from "react";

import { coupleNames, photos, site } from "@/content/site";

import { Corner, Divider, Mandala } from "../Ornaments";
import { gsap, seg, smooth, usePinnedProgress } from "../util";

const PAGE_ONE = [
  "Once, on a December morning,",
  "two families gathered,",
  "two paths met,",
  "and one promise was made.",
];
const PAGE_TWO = [
  "The seasons have turned since then.",
  "The garlands have dried,",
  "but the promise has only",
  "grown deeper with every day.",
];

const page = "absolute inset-0 overflow-hidden bg-paper text-card-foreground backface-hidden";

function Lines({ lines, cls }: { lines: string[]; cls: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center sm:px-10">
      <Mandala className="size-10 text-gold-deep" />
      {lines.map((l) => (
        <p key={l} className={`${cls} font-serif text-xl leading-snug italic sm:text-2xl`}>
          {l}
        </p>
      ))}
      <Divider className="mt-2 [&_span]:w-10" />
    </div>
  );
}

export function BookSection() {
  const ref = useRef<HTMLElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const [pageW, setPageW] = useState(360);
  const wide = useRef(true);

  useEffect(() => {
    const measure = () => {
      wide.current = window.innerWidth >= 768;
      setPageW(wide.current ? Math.min(window.innerWidth * 0.36, 400, window.innerHeight * 0.52) : Math.min(window.innerWidth * 0.8, 360, window.innerHeight * 0.5));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  usePinnedProgress(ref, {
    onUpdate: (p) => {
      const el = book.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const open = smooth(seg(p, 0.08, 0.38));
      const flip = smooth(seg(p, 0.58, 0.82));
      gsap.set(el, { x: wide.current ? (el.offsetWidth / 2) * open : 0, rotationX: 18 - 12 * open, scale: 0.9 + 0.1 * open });
      gsap.set(q(".bk-cover"), { rotationY: -180 * open, z: 6 - 5.5 * open });
      gsap.set(q(".bk-leaf"), { rotationY: -180 * flip, z: 3 });
      q(".bk-l1").forEach((n, i) => gsap.set(n, { opacity: seg(p, 0.32 + i * 0.05, 0.4 + i * 0.05), y: 14 * (1 - seg(p, 0.32 + i * 0.05, 0.4 + i * 0.05)) }));
      q(".bk-l2").forEach((n, i) => gsap.set(n, { opacity: seg(p, 0.76 + i * 0.045, 0.83 + i * 0.045), y: 14 * (1 - seg(p, 0.76 + i * 0.045, 0.83 + i * 0.045)) }));
      gsap.set(q(".bk-title"), { opacity: 1 - seg(p, 0.02, 0.12) });
    },
  });

  return (
    <section ref={ref} data-traveller="flower" className="relative h-[330vh]" aria-label="The beginning">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden" style={{ perspective: 2200 }}>
        <p className="bk-kicker absolute top-[7vh] font-display text-xs tracking-[0.45em] text-gold uppercase">Chapter one · The beginning</p>
        <div ref={book} className="relative transform-3d" style={{ width: pageW, height: pageW * 1.36 }}>
          <div className="bk-title absolute inset-x-0 -bottom-14 text-center font-display text-[0.65rem] tracking-[0.4em] text-muted-foreground uppercase">
            Scroll to open the book
          </div>
          {/* Page three, revealed by the turning leaf */}
          <div className={`${page} shadow-deep rounded-r-md border border-gold/50`}>
            <Lines lines={PAGE_TWO} cls="bk-l2" />
          </div>
          {/* The leaf: page one on its face, a photograph on its back */}
          <div className="bk-leaf absolute inset-0 transform-3d" style={{ transformOrigin: "0% 50%" }}>
            <div className={`${page} rounded-r-md border border-gold/50`}>
              <Lines lines={PAGE_ONE} cls="bk-l1" />
            </div>
            <div className={`${page} rounded-l-md border border-gold/50 p-4`} style={{ transform: "rotateY(180deg)" }}>
              <img src={photos.canopy.src} alt={photos.canopy.alt} loading="lazy" className="h-[82%] w-full rounded-sm border border-gold-deep object-cover" />
              <p className="mt-3 text-center font-script text-2xl text-card-foreground">{photos.canopy.caption}</p>
            </div>
          </div>
          {/* The cover */}
          <div className="bk-cover absolute inset-0 transform-3d" style={{ transformOrigin: "0% 50%" }}>
            <div className="shadow-deep absolute inset-0 overflow-hidden rounded-r-md border-2 border-gold bg-silk backface-hidden">
              <div className="absolute inset-3 border border-gold/60" />
              {[0, 90, 180, 270].map((r) => (
                <Corner
                  key={r}
                  className="absolute size-14 text-gold"
                  style={{ transform: `rotate(${r}deg)`, ...(r === 0 ? { top: 14, left: 14 } : r === 90 ? { top: 14, right: 14 } : r === 180 ? { bottom: 14, right: 14 } : { bottom: 14, left: 14 }) }}
                />
              ))}
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <Mandala className="spin-slow size-28 text-gold sm:size-36" />
                <p className="font-display text-xs tracking-[0.4em] text-gold uppercase">The story of</p>
                <p className="text-foil font-script text-5xl leading-tight sm:text-6xl">{coupleNames}</p>
              </div>
            </div>
            <div className={`${page} rounded-l-md border border-gold/50`} style={{ transform: "rotateY(180deg)" }}>
              <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                <Mandala className="size-40 text-gold-deep/70" />
                <p className="font-display text-xs tracking-[0.4em] text-gold-deep uppercase">Est. 5 December{site.weddingYear ? ` ${site.weddingYear}` : ""}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
