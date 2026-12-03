import { useRef } from "react";

import { coupleNames, occasion } from "@/content/site";

import { Divider } from "../Ornaments";
import { claimScene, releaseScene, stage } from "../three/stage";
import { bell, seg, smooth, usePinnedProgress } from "../util";

const CAPTIONS = [
  { kicker: "5 December", title: "A morning the heavens remembered" },
  { kicker: "The sacred city wakes", title: "Mist, temple bells and jasmine in the air" },
  { kicker: "Beneath the golden gopuram", title: "Two families gathered as one" },
  { kicker: "Step inside", title: "Our story begins here" },
];
const WINDOWS: [number, number, number, number][] = [
  [-1, -0.5, 0.14, 0.22],
  [0.26, 0.32, 0.44, 0.5],
  [0.54, 0.6, 0.72, 0.78],
  [0.8, 0.84, 0.92, 0.97],
];

export function TempleSection() {
  const ref = useRef<HTMLElement>(null);
  const caps = useRef<(HTMLDivElement | null)[]>([]);
  const hint = useRef<HTMLDivElement>(null);
  const active = useRef(false);
  const info = occasion(new Date());

  usePinnedProgress(ref, {
    onToggle: (on) => {
      active.current = on;
      if (on) claimScene("drone", "temple");
      else releaseScene("drone");
    },
    onUpdate: (p) => {
      if (active.current) {
        stage.templeVariant = 0;
        stage.templeT = p;
        stage.opacity = 1 - smooth(seg(p, 0.9, 1));
      }
      caps.current.forEach((el, i) => {
        const w = WINDOWS[i];
        if (!el || !w) return;
        const o = bell(p, ...w);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * 30}px)`;
      });
      if (hint.current) hint.current.style.opacity = String(1 - seg(p, 0.01, 0.06));
    },
  });

  return (
    <section ref={ref} className="relative h-[460vh]" aria-label="The temple at sunrise">
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Sun rays and a cinematic vignette over the 3D temple */}
        <div className="pointer-events-none absolute inset-0 mix-blend-screen opacity-60 [background:conic-gradient(from_100deg_at_18%_8%,transparent_0deg,oklch(0.95_0.08_90/35%)_8deg,transparent_16deg,oklch(0.95_0.08_90/25%)_26deg,transparent_36deg,oklch(0.95_0.08_90/30%)_48deg,transparent_60deg)]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,oklch(0.12_0.04_18/70%)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-maroon-deep/90 via-maroon-deep/40 to-transparent" />

        {CAPTIONS.map((c, i) => (
          <div
            key={c.kicker}
            ref={(el) => {
              caps.current[i] = el;
            }}
            className="absolute inset-x-0 bottom-[12vh] px-6 text-center opacity-0"
          >
            <p className="font-display text-xs tracking-[0.45em] text-gold-bright uppercase sm:text-sm">{c.kicker}</p>
            <h2 className="mx-auto mt-3 max-w-3xl font-serif text-3xl leading-tight font-medium text-ivory italic sm:text-5xl">
              {c.title}
            </h2>
            {i === 0 && (
              <p className="mt-4 font-display text-[0.7rem] tracking-[0.35em] text-muted-foreground uppercase">
                {coupleNames} · {info.label}
              </p>
            )}
            <Divider className="mt-5" />
          </div>
        ))}

        <div ref={hint} className="absolute inset-x-0 bottom-5 flex flex-col items-center gap-2 text-gold">
          <span className="font-display text-[0.6rem] tracking-[0.4em] uppercase">Scroll to fly</span>
          <span className="bob h-8 w-px bg-linear-to-b from-gold to-transparent" />
        </div>
      </div>
    </section>
  );
}
