import { useEffect, useRef, useState } from "react";

import { DiyaIcon, FlowerIcon, HeartIcon, RingIcon } from "./Ornaments";
import { gsap, ScrollTrigger, seg } from "./util";

const ICONS = ["flower", "diya", "ring", "heart"] as const;
type Icon = (typeof ICONS)[number];

/**
 * A golden thread stitched down the whole story, and one ornament that rides it: it stays at
 * mid-screen, weaves from side to side with the scroll, and changes form in each chapter.
 */
export function TravelThread() {
  const [geo, setGeo] = useState({ d: "", height: 0, start: 0 });
  const svg = useRef<SVGSVGElement>(null);
  const rider = useRef<HTMLDivElement>(null);
  const geoRef = useRef(geo);
  geoRef.current = geo;

  useEffect(() => {
    const weave = (y: number) => {
      const vw = window.innerWidth;
      return vw / 2 + Math.min(vw * 0.43, 620) * Math.sin(y / (window.innerHeight * 1.15));
    };
    let zones: { top: number; bottom: number; icon: Icon }[] = [];

    const build = () => {
      const height = document.documentElement.scrollHeight;
      const first = document.querySelector<HTMLElement>("[data-traveller]");
      const start = first ? first.getBoundingClientRect().top + window.scrollY : window.innerHeight;
      let d = "";
      for (let y = start; y <= height; y += 28) d += `${d ? "L" : "M"}${weave(y).toFixed(1)} ${y}`;
      zones = Array.from(document.querySelectorAll<HTMLElement>("[data-traveller]")).map((el) => {
        const top = el.getBoundingClientRect().top + window.scrollY;
        return { top, bottom: top + el.offsetHeight, icon: (el.dataset["traveller"] ?? "flower") as Icon };
      });
      setGeo((g) => (g.d === d ? g : { d, height, start }));
      update();
    };

    const update = () => {
      const y = window.scrollY + window.innerHeight / 2;
      const { start } = geoRef.current;
      if (svg.current) svg.current.style.clipPath = `inset(0 0 calc(100% - ${y}px) 0)`;
      const el = rider.current;
      if (!el) return;
      const show = seg(y, start, start + 200);
      gsap.set(el, { x: weave(y), opacity: show, rotation: window.scrollY * 0.18 });
      const zone = zones.find((z) => y >= z.top && y < z.bottom)?.icon ?? "flower";
      el.querySelectorAll<HTMLElement>("[data-icon]").forEach((n) => {
        const on = n.dataset["icon"] === zone;
        if ((n.dataset["on"] === "1") !== on) {
          n.dataset["on"] = on ? "1" : "0";
          gsap.to(n, { opacity: on ? 1 : 0, scale: on ? 1 : 0.3, duration: 0.6, ease: "back.out(2)", overwrite: true });
        }
      });
    };

    const trigger = ScrollTrigger.create({ start: 0, end: "max", onUpdate: update });
    ScrollTrigger.addEventListener("refresh", build);
    build();
    return () => {
      trigger.kill();
      ScrollTrigger.removeEventListener("refresh", build);
    };
  }, []);

  return (
    <>
      <svg
        ref={svg}
        className="pointer-events-none absolute top-0 left-0 z-[5] w-full"
        style={{ height: geo.height, clipPath: "inset(0 0 100% 0)" }}
        aria-hidden="true"
      >
        <path d={geo.d} className="fill-none stroke-gold/70" strokeWidth={1.2} />
        <path d={geo.d} className="fill-none stroke-gold-bright/30" strokeWidth={5} strokeLinecap="round" strokeDasharray="1 26" />
      </svg>
      <div ref={rider} className="pointer-events-none fixed top-1/2 left-0 z-[6] -mt-6 -ml-6 size-12 opacity-0 drop-shadow-[0_0_14px_var(--gold)] sm:-mt-8 sm:-ml-8 sm:size-16" aria-hidden="true">
        <FlowerIcon className="absolute inset-0 opacity-0" {...{ "data-icon": "flower" }} />
        <DiyaIcon className="absolute inset-0 opacity-0" {...{ "data-icon": "diya" }} />
        <RingIcon className="absolute inset-0 opacity-0" {...{ "data-icon": "ring" }} />
        <HeartIcon className="absolute inset-0 opacity-0" {...{ "data-icon": "heart" }} />
      </div>
    </>
  );
}
