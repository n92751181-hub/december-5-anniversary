import { useLayoutEffect, useMemo, useRef } from "react";

import { coupleNames, occasion, site } from "@/content/site";

import { dustControl } from "./GoldDust";
import { MagneticButton } from "./MagneticButton";
import { Mandala } from "./Ornaments";
import { TriFold } from "./TriFold";
import { gsap, prefersReducedMotion } from "./util";

type Props = { onEnterStart: () => void; onEntered: () => void };

function Seal({ initials }: { initials: string }) {
  return (
    <div className="relative grid size-full place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--gold-bright),var(--gold)_45%,var(--gold-deep)_100%)] shadow-[inset_0_-4px_8px_oklch(0.3_0.08_60/60%),0_6px_14px_oklch(0.05_0.03_18/70%)]">
      <Mandala className="op-emblem absolute inset-1 text-primary-foreground/50" />
      <span className="relative font-display text-lg font-bold tracking-wider text-primary-foreground">
        {initials}
      </span>
    </div>
  );
}

/** The royal envelope: light, dust, envelope, seal, flap, card, unfold, names, enter. */
export function Opening({ onEnterStart, onEntered }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const topPanel = useRef<HTMLDivElement>(null);
  const bottomPanel = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const leaving = useRef(false);
  const info = useMemo(() => occasion(new Date()), []);

  const dims = useMemo(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const W = Math.min(vw * 0.86, 460);
    const H = W * (vw < 640 ? 0.8 : 0.62);
    const cardW = W * 0.9;
    const mid = H * 0.84;
    const cardScale = Math.min(1.4, (vh * 0.82) / (mid * 2), (vw * 0.94) / cardW);
    return { W, H, cardW, mid, cardScale };
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const { H, mid, cardScale } = dims;
      gsap.set(".op-stage", { opacity: 0, z: -900, rotationX: 28, rotationY: -24, y: 90 });
      gsap.set(".op-flap", { transformOrigin: "50% 0%", z: 6 });
      gsap.set(".op-seal", { opacity: 0, scale: 2.2, rotation: -50, z: 12 });
      gsap.set(".op-card", { z: 2 });
      gsap.set(".op-pocket", { z: 4 });
      gsap.set(".op-bg, .op-mandala, .op-fade, .op-skip", { opacity: 0 });
      gsap.set(".op-char", { yPercent: 115 });
      gsap.set(".op-spark", { opacity: 0, scale: 0 });

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      timeline.current = tl;
      tl.to(".op-spark", { opacity: 1, scale: 1, duration: 0.9 })
        .add(() => {
          dustControl.ambient = 130;
          dustControl.burst(window.innerWidth / 2, window.innerHeight / 2, 60);
        })
        .to(".op-spark", { scale: 60, opacity: 0, duration: 1.4, ease: "power2.in" }, "+=0.1")
        .to(".op-bg", { opacity: 1, duration: 1.6 }, "<0.2")
        .to(".op-skip", { opacity: 1, duration: 0.6 }, "<")
        .to(".op-stage", { opacity: 1, z: 0, rotationX: 0, rotationY: 0, y: 0, duration: 2.2, ease: "power3.out" }, "-=0.9")
        .to(".op-stage", { scale: 1.1, duration: 1.4, ease: "power1.inOut" }, "-=0.5")
        .to(".op-seal", { opacity: 1, scale: 1, rotation: 0, duration: 0.9, ease: "back.out(1.6)" }, "<0.2")
        .to(".op-emblem", { rotation: 180, duration: 1.6, ease: "none" }, "<")
        .add(() => {
          const r = root.current?.querySelector(".op-seal")?.getBoundingClientRect();
          if (r) dustControl.burst(r.left + r.width / 2, r.top + r.height / 2, 140);
        }, "+=0.25")
        .to(".op-seal-l", { x: -70, y: 50, rotation: -70, opacity: 0, duration: 0.9, ease: "power2.in" }, "<")
        .to(".op-seal-r", { x: 70, y: 60, rotation: 80, opacity: 0, duration: 0.9, ease: "power2.in" }, "<")
        .to(".op-flap", { rotationX: 180, z: 0.5, duration: 1.2, ease: "power2.inOut" }, "-=0.45")
        .to(".op-card", { y: -mid * 0.92, duration: 1.1, ease: "power2.inOut" }, "-=0.25")
        .to(".op-env", { y: H * 1.6, z: -500, rotationX: -35, opacity: 0, duration: 1.1, ease: "power2.in" }, "+=0.05")
        .to(".op-flap", { y: H * 1.6, opacity: 0, duration: 1.1, ease: "power2.in" }, "<")
        .to(".op-card", { y: 0, scale: cardScale / 1.1, duration: 1.2, ease: "power3.inOut" }, "<0.15")
        .to(".op-mandala", { opacity: 0.4, scale: 1, duration: 1.8 }, "<")
        .add(() => {
          dustControl.petalRate = 6;
        }, "<")
        .to(topPanel.current, { rotationX: 0, duration: 1.3, ease: "power2.inOut" }, "-=0.35")
        .to(bottomPanel.current, { rotationX: 0, duration: 1.3, ease: "power2.inOut" }, "<0.18")
        .to(".op-char", { yPercent: 0, duration: 0.9, stagger: 0.05, ease: "power3.out" }, "-=0.5")
        .to(".op-fade", { opacity: 1, duration: 0.9, stagger: 0.15 }, "-=0.5")
        .to(".op-skip", { opacity: 0, duration: 0.3 }, "<");
      gsap.set(".op-mandala", { scale: 0.6 });
      if (prefersReducedMotion()) {
        tl.progress(1);
        dustControl.ambient = 40;
        dustControl.petalRate = 0;
      }
    }, root);
    return () => ctx.revert();
  }, [dims]);

  const enter = () => {
    if (leaving.current) return;
    leaving.current = true;
    timeline.current?.progress(1);
    onEnterStart();
    dustControl.burst(window.innerWidth / 2, window.innerHeight / 2, 220);
    gsap
      .timeline({ onComplete: onEntered })
      .to(".op-card", { scale: 2.6, opacity: 0, rotationX: -12, duration: 1.1, ease: "power2.in" })
      .to(".op-mandala", { scale: 3.2, opacity: 0, duration: 1.2, ease: "power2.in" }, "<")
      .to(root.current, { opacity: 0, duration: 0.9, ease: "power1.inOut" }, "-=0.5");
  };

  const { W, H, cardW, mid } = dims;
  const initials = `${site.partnerA[0] ?? ""}${site.partnerB[0] ?? ""}`;

  return (
    <div ref={root} className="fixed inset-0 z-50 overflow-hidden bg-maroon-deep" role="dialog" aria-label="Anniversary invitation">
      <div className="op-bg absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_45%,oklch(0.33_0.12_20),oklch(0.17_0.06_18)_55%,var(--maroon-deep)_100%)]" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="op-mandala text-gold">
          <Mandala className="spin-slow size-[150vmin] max-w-none" />
        </div>
      </div>
      <div className="absolute inset-0 grid place-items-center">
        <div className="op-spark size-3 rounded-full bg-gold-bright shadow-[0_0_40px_14px_var(--gold)]" />
      </div>

      <div className="absolute inset-0 grid place-items-center" style={{ perspective: 1500 }}>
        <div className="op-stage relative transform-3d" style={{ width: W, height: H }}>
          <div className="op-env shadow-deep absolute inset-0 rounded-md border border-gold/70 bg-silk">
            <div className="absolute inset-2 rounded-sm border border-gold/30" />
          </div>

          <div className="op-card absolute transform-3d" style={{ left: (W - cardW) / 2, top: (H - mid) / 2 }}>
            <TriFold
              width={cardW}
              middleHeight={mid}
              topRef={topPanel}
              bottomRef={bottomPanel}
              top={
                <div className="flex h-full flex-col items-center justify-center gap-1">
                  <Mandala className="size-12 text-gold-deep sm:size-14" />
                  <p className="op-fade font-display text-[0.55rem] tracking-[0.35em] text-gold-deep uppercase sm:text-[0.65rem]">
                    With love &amp; gratitude
                  </p>
                </div>
              }
              middle={
                <div className="flex h-full flex-col items-center justify-center px-3 text-center">
                  <p className="op-fade font-display text-[0.55rem] tracking-[0.3em] text-gold-deep uppercase sm:text-[0.65rem]">
                    {info.label}
                  </p>
                  <h1
                    className="mt-1 flex overflow-hidden py-2 font-script leading-none text-card-foreground"
                    style={{ fontSize: cardW * 0.16 }}
                    aria-label={coupleNames}
                  >
                    {coupleNames.split("").map((ch, i) => (
                      <span key={i} className={`op-char inline-block ${ch === "&" ? "text-gold-deep" : ""}`} aria-hidden="true">
                        {ch === " " ? "\u00A0" : ch}
                      </span>
                    ))}
                  </h1>
                  <div className="op-fade mt-1 h-px w-2/3 bg-linear-to-r from-transparent via-gold-deep to-transparent" />
                </div>
              }
              bottom={
                <div className="flex h-full flex-col items-center justify-center gap-2">
                  <p className="op-fade font-display text-[0.6rem] tracking-[0.3em] text-card-foreground uppercase sm:text-xs">
                    {info.dateText}
                  </p>
                  <div className="op-fade">
                    <MagneticButton onClick={enter} className="!px-4 !py-2 !text-[0.55rem] sm:!px-5 sm:!text-[0.62rem]">
                      Enter the celebration
                    </MagneticButton>
                  </div>
                </div>
              }
            />
          </div>

          <svg className="op-env op-pocket absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 L50 56 L100 0 V100 H0 Z" className="fill-secondary" />
            <path d="M0 100 L40 46 M100 100 L60 46 M0 0 L50 56 L100 0" className="fill-none stroke-gold" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <rect x={0.5} y={0.5} width={99} height={99} className="fill-none stroke-gold" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          </svg>

          <div className="op-flap absolute inset-x-0 top-0 transform-3d" style={{ height: H * 0.62 }}>
            <svg className="absolute inset-0 size-full backface-hidden" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0 H100 L50 100 Z" className="fill-[oklch(0.3_0.1_20)] stroke-gold" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
              <path d="M8 4 H92 L50 88 Z" className="fill-none stroke-gold/50" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            </svg>
            <svg className="absolute inset-0 size-full backface-hidden" style={{ transform: "rotateX(180deg)" }} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0 H100 L50 100 Z" className="fill-gold-deep stroke-gold" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
            </svg>
          </div>

          <div className="op-seal absolute size-16 sm:size-20" style={{ left: "50%", top: H * 0.62, marginLeft: -40, marginTop: -44 }}>
            <div className="op-seal-l absolute inset-0" style={{ clipPath: "polygon(0 0, 55% 0, 42% 35%, 58% 62%, 46% 100%, 0 100%)" }}>
              <Seal initials={initials} />
            </div>
            <div className="op-seal-r absolute inset-0" style={{ clipPath: "polygon(55% 0, 100% 0, 100% 100%, 46% 100%, 58% 62%, 42% 35%)" }}>
              <Seal initials={initials} />
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => timeline.current?.progress(1)}
        className="op-skip absolute right-5 bottom-5 font-display text-[0.65rem] tracking-[0.3em] text-muted-foreground uppercase underline-offset-4 hover:text-gold hover:underline"
      >
        Skip intro
      </button>
    </div>
  );
}
