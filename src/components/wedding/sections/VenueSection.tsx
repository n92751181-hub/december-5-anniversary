import { useRef } from "react";

import { coupleNames, photos } from "@/content/site";

import { Divider, HeartIcon } from "../Ornaments";
import { claimScene, releaseScene, stage } from "../three/stage";
import { bell, gsap, seg, smooth, usePinnedProgress } from "../util";

export function VenueSection() {
  const ref = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const active = useRef(false);

  usePinnedProgress(ref, {
    onToggle: (on) => {
      active.current = on;
      if (on) claimScene("venue", "temple");
      else releaseScene("venue");
    },
    onUpdate: (p) => {
      if (active.current) {
        stage.templeVariant = 1;
        stage.templeT = smooth(seg(p, 0, 0.75));
        stage.opacity = smooth(seg(p, 0, 0.08)) * (1 - smooth(seg(p, 0.9, 1)));
      }
      const el = pin.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      const vw = window.innerWidth;
      const k = smooth(seg(p, 0.4, 0.68));
      gsap.set(q(".vn-title"), { opacity: bell(p, 0.04, 0.12, 0.32, 0.4), y: -30 * seg(p, 0.32, 0.4) });
      gsap.set(q(".vn-veil"), { opacity: 0.55 * seg(p, 0.36, 0.6) });
      gsap.set(q(".vn-left"), { x: -vw * (1 - k), rotationY: 50 * (1 - k), rotation: -3 * k, opacity: k });
      gsap.set(q(".vn-right"), { x: vw * (1 - k), rotationY: -50 * (1 - k), rotation: 3 * k, opacity: k });
      const h = smooth(seg(p, 0.66, 0.78));
      gsap.set(q(".vn-heart"), { scale: h, rotation: (1 - h) * -120 });
      gsap.set(q(".vn-names"), { opacity: smooth(seg(p, 0.74, 0.86)), y: 24 * (1 - smooth(seg(p, 0.74, 0.86))) });
    },
  });

  return (
    <section ref={ref} data-traveller="flower" className="relative h-[380vh]" aria-label="Where it all began">
      <div ref={pin} className="sticky top-0 h-screen overflow-hidden" style={{ perspective: 1600 }}>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_50%,oklch(0.12_0.04_18/75%)_100%)]" />
        <div className="vn-veil pointer-events-none absolute inset-0 bg-maroon-deep opacity-0" />

        <div className="vn-title absolute inset-x-0 bottom-[14vh] px-6 text-center opacity-0">
          <p className="font-display text-xs tracking-[0.45em] text-gold-bright uppercase">Chapter seven</p>
          <h2 className="mt-3 font-serif text-4xl font-medium text-ivory italic drop-shadow-[0_2px_12px_oklch(0.1_0.04_18)] sm:text-6xl">Where it all began</h2>
          <Divider className="mt-5" />
        </div>

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-8">
          <div className="relative flex items-center justify-center gap-[3vw] transform-3d">
            <div className="vn-left gold-frame shadow-deep h-[min(46vh,38vw)] overflow-hidden opacity-0" style={{ aspectRatio: `${photos.templeWide.width} / ${photos.templeWide.height}` }}>
              <img src={photos.templeWide.src} alt={photos.templeWide.alt} loading="lazy" className="size-full object-cover" />
            </div>
            <div className="vn-right gold-frame shadow-deep h-[min(46vh,38vw)] overflow-hidden opacity-0" style={{ aspectRatio: `${photos.templeTall.width} / ${photos.templeTall.height}` }}>
              <img src={photos.templeTall.src} alt={photos.templeTall.alt} loading="lazy" className="size-full object-cover" />
            </div>
            <HeartIcon className="vn-heart absolute -bottom-8 left-[60%] size-14 -translate-x-1/2 drop-shadow-[0_0_18px_var(--gold)] sm:size-20" style={{ transform: "scale(0)" }} />
          </div>
          <div className="vn-names px-6 text-center opacity-0">
            <p className="text-foil font-script text-5xl leading-tight sm:text-7xl">{coupleNames}</p>
            <p className="mt-2 font-display text-[0.65rem] tracking-[0.4em] text-muted-foreground uppercase">
              Beneath the golden gopuram · 5 December
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
