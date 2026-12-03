import { useRef } from "react";

import { coupleNames, photos } from "@/content/site";

import { Corner, Divider, HEART_MASK } from "../Ornaments";
import { claimScene, releaseScene, stage } from "../three/stage";
import { bell, seg, smooth, usePinnedProgress } from "../util";

export function SoulsSection() {
  const ref = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const mask = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const active = useRef(false);

  usePinnedProgress(ref, {
    onToggle: (on) => {
      active.current = on;
      if (on) claimScene("souls", "hearts");
      else releaseScene("souls");
    },
    onUpdate: (p) => {
      const wide = window.innerWidth >= 768;
      if (active.current) {
        const aside = smooth(seg(p, 0.58, 0.68)) * (1 - smooth(seg(p, 0.78, 0.86)));
        stage.opacity = smooth(seg(p, 0, 0.06)) * (1 - smooth(seg(p, 0.9, 0.98)));
        stage.merge = smooth(seg(p, 0.06, 0.42));
        stage.glow = bell(p, 0.34, 0.43, 0.48, 0.58) * 0.9;
        stage.heartX = wide ? -0.45 * aside : 0;
        stage.heartY = wide ? 0 : 0.42 * aside;
        stage.heartScale = 1 + smooth(seg(p, 0.82, 0.96)) * 5;
      }
      const set = (el: HTMLElement | null, o: number, y = 24) => {
        if (!el) return;
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * y}px)`;
      };
      set(intro.current, bell(p, -1, -0.5, 0.26, 0.34));
      set(names.current, bell(p, 0.4, 0.47, 0.54, 0.6));
      set(side.current, bell(p, 0.62, 0.69, 0.76, 0.81));
      const m = seg(p, 0.84, 0.98);
      if (mask.current) {
        mask.current.style.maskSize = `${m * m * 360}%`;
        mask.current.style.opacity = m > 0 ? "1" : "0";
      }
      set(frame.current, seg(p, 0.95, 1), 0);
    },
  });

  return (
    <section ref={ref} data-traveller="heart" className="relative h-[520vh]" aria-label="Two souls">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div ref={intro} className="absolute inset-x-0 top-[9vh] px-6 text-center">
          <p className="font-display text-xs tracking-[0.45em] text-gold uppercase">Chapter two</p>
          <h2 className="mt-3 font-serif text-4xl font-medium text-ivory italic sm:text-6xl">Two souls</h2>
          <Divider className="mt-4" />
        </div>

        <div ref={names} className="absolute inset-x-0 bottom-[10vh] px-6 text-center opacity-0">
          <p className="text-foil font-script text-6xl leading-tight sm:text-8xl">{coupleNames}</p>
          <p className="mt-2 font-display text-xs tracking-[0.4em] text-muted-foreground uppercase">One heartbeat</p>
        </div>

        <div
          ref={side}
          className="absolute inset-x-6 bottom-[12vh] text-center opacity-0 md:inset-x-auto md:top-1/2 md:right-[8vw] md:bottom-auto md:w-[36vw] md:-translate-y-1/2 md:text-left"
        >
          <p className="font-display text-xs tracking-[0.4em] text-gold uppercase">The vow</p>
          <p className="mt-4 font-serif text-2xl leading-snug text-ivory italic sm:text-4xl">
            “Wherever you walk, I will walk beside you — in every season, for every lifetime.”
          </p>
        </div>

        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="relative aspect-[2/3] h-[min(74vh,129vw)]">
            <div
              ref={mask}
              className="absolute inset-0 opacity-0"
              style={{ maskImage: HEART_MASK, maskRepeat: "no-repeat", maskPosition: "center", maskSize: "0%" }}
            >
              <img src={photos.closeUp.src} alt={photos.closeUp.alt} loading="lazy" className="size-full object-cover" />
            </div>
            <div ref={frame} className="absolute inset-0 opacity-0">
              <div className="gold-frame shadow-gold absolute inset-0" />
              {[0, 90, 180, 270].map((r) => (
                <Corner
                  key={r}
                  className="absolute size-16 text-gold-bright"
                  style={{ transform: `rotate(${r}deg)`, ...(r === 0 ? { top: -14, left: -14 } : r === 90 ? { top: -14, right: -14 } : r === 180 ? { bottom: -14, right: -14 } : { bottom: -14, left: -14 }) }}
                />
              ))}
              <p className="absolute inset-x-0 -bottom-12 text-center font-script text-3xl text-gold-bright">
                {photos.closeUp.caption}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
