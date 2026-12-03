import { useRef } from "react";

import { coupleNames, occasion, photos } from "@/content/site";

import { dustControl } from "../GoldDust";
import { MagneticButton } from "../MagneticButton";
import { Corner, FlowerIcon } from "../Ornaments";
import { claimScene, releaseScene, stage } from "../three/stage";
import { gsap, lerp, seg, smooth, usePinnedProgress } from "../util";

const FLOWERS = Array.from({ length: 14 }, (_, i) => i);

export function ForeverSection({ onReplay }: { onReplay: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const info = occasion(new Date());

  usePinnedProgress(ref, {
    onToggle: (on) => {
      active.current = on;
      if (on) claimScene("forever", "hearts");
      else {
        releaseScene("forever");
        dustControl.petalRate = 1.2;
      }
    },
    onUpdate: (p) => {
      const rise = smooth(seg(p, 0.18, 0.45));
      if (active.current) {
        stage.opacity = smooth(seg(p, 0, 0.1));
        stage.merge = 1;
        stage.glow = 0.25 + 0.3 * rise;
        stage.heartX = 0;
        stage.heartY = lerp(0, 0.66, rise);
        stage.heartScale = lerp(1, 0.42, rise);
        dustControl.petalRate = 1.2 + 9 * seg(p, 0.45, 0.8);
      }
      const el = pin.current;
      if (!el) return;
      const q = gsap.utils.selector(el);
      gsap.set(q(".fv-title"), { opacity: 1 - seg(p, 0.1, 0.2) });
      const f = smooth(seg(p, 0.28, 0.58));
      gsap.set(q(".fv-frame"), { opacity: f, y: (1 - f) * window.innerHeight * 0.5, rotationX: 50 * (1 - f), scale: 0.7 + 0.3 * f });
      q(".fv-flower").forEach((n, i) => {
        const k = smooth(seg(p, 0.5 + i * 0.018, 0.62 + i * 0.018));
        gsap.set(n, { scale: k, rotation: p * 500 + i * 40 });
      });
      q(".fv-line").forEach((n, i) => {
        const k = smooth(seg(p, 0.72 + i * 0.05, 0.82 + i * 0.05));
        gsap.set(n, { opacity: k, y: 20 * (1 - k) });
      });
    },
  });

  return (
    <section ref={ref} data-traveller="heart" className="relative h-[360vh]" aria-label="Forever together">
      <div ref={pin} className="sticky top-0 flex h-screen flex-col items-center justify-end overflow-hidden px-6 pb-[5vh]" style={{ perspective: 1500 }}>
        <div className="fv-title absolute inset-x-0 bottom-[12vh] text-center">
          <p className="font-display text-xs tracking-[0.45em] text-gold uppercase">Chapter eight</p>
          <h2 className="mt-3 font-serif text-4xl font-medium text-ivory italic sm:text-6xl">Forever together</h2>
        </div>

        <div className="fv-frame relative w-[min(84vw,66vh,640px)] opacity-0">
          <div className="gold-frame shadow-gold overflow-hidden" style={{ aspectRatio: `${photos.stage.width} / ${photos.stage.height}` }}>
            <img src={photos.stage.src} alt={photos.stage.alt} loading="lazy" className="size-full object-cover" />
          </div>
          {[0, 90, 180, 270].map((r) => (
            <Corner
              key={r}
              className="absolute size-14 text-gold-bright sm:size-20"
              style={{ transform: `rotate(${r}deg)`, ...(r === 0 ? { top: -16, left: -16 } : r === 90 ? { top: -16, right: -16 } : r === 180 ? { bottom: -16, right: -16 } : { bottom: -16, left: -16 }) }}
            />
          ))}
          {FLOWERS.map((i) => {
            const a = (i / FLOWERS.length) * Math.PI * 2;
            return (
              <div
                key={i}
                className="absolute -translate-1/2"
                style={{ left: `${50 + Math.cos(a) * 56}%`, top: `${50 + Math.sin(a) * 60}%` }}
              >
                <FlowerIcon className="fv-flower size-9 sm:size-12" style={{ transform: "scale(0)" }} />
              </div>
            );
          })}
        </div>

        <div className="relative mt-[5vh] text-center">
          <p className="fv-line font-display text-[0.65rem] tracking-[0.4em] text-gold uppercase opacity-0 sm:text-xs">
            Happy {info.label}
          </p>
          <p className="fv-line text-foil font-script text-6xl leading-tight opacity-0 sm:text-7xl">{coupleNames}</p>
          <p className="fv-line mx-auto mt-1 max-w-xl font-serif text-lg text-muted-foreground italic opacity-0 sm:text-2xl">
            One year down, forever to go. Here's to every December still to come.
          </p>
          <div className="fv-line mt-5 opacity-0">
            <MagneticButton onClick={onReplay}>Open the invitation again</MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
