import { useRef } from "react";

import { photos, type Photo } from "@/content/site";

import { Divider } from "../Ornaments";
import { gsap, usePinnedProgress } from "../util";

const MEMORIES: { photo: Photo; when: string; tall: boolean; lift: string }[] = [
  { photo: photos.canopy, when: "The arrival", tall: false, lift: "-6vh" },
  { photo: photos.templeTall, when: "The blessing", tall: true, lift: "3vh" },
  { photo: photos.stage, when: "The ceremony", tall: false, lift: "7vh" },
  { photo: photos.closeUp, when: "The promise", tall: true, lift: "-3vh" },
  { photo: photos.templeWide, when: "The first day of forever", tall: false, lift: "4vh" },
];

// One long wave across the track, drawn as the timeline's golden thread.
const THREAD = `M0 50 ${Array.from({ length: 14 }, (_, i) => `Q${i * 72 + 18} ${i % 2 ? 78 : 22} ${i * 72 + 36} 50 T${i * 72 + 72} 50`).join(" ")}`;

export function StorySection() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const thread = useRef<SVGPathElement>(null);

  usePinnedProgress(ref, {
    onUpdate: (p) => {
      const t = track.current;
      if (!t) return;
      const vw = window.innerWidth;
      const x = -p * Math.max(0, t.scrollWidth - vw);
      gsap.set(t, { x });
      if (thread.current) thread.current.style.strokeDashoffset = String(1 - Math.min(1, p * 1.15 + 0.08));
      t.querySelectorAll<HTMLElement>("[data-memory]").forEach((card) => {
        const d = (card.offsetLeft + card.offsetWidth / 2 + x - vw / 2) / vw;
        gsap.set(card, { rotationY: d * -32, z: -Math.abs(d) * 160, rotationZ: d * 3 });
        const img = card.querySelector("img");
        if (img) gsap.set(img, { xPercent: d * -9, scale: 1.2 });
      });
    },
  });

  return (
    <section ref={ref} data-traveller="ring" className="relative h-[560vh]" aria-label="Our love story">
      <div className="sticky top-0 h-screen overflow-hidden" style={{ perspective: 1400 }}>
        <div ref={track} className="relative flex h-full w-max items-center gap-[9vw] px-[10vw] transform-3d will-change-transform">
          <svg className="pointer-events-none absolute inset-x-0 top-1/2 h-[46vh] w-full -translate-y-1/2" viewBox="0 0 1008 100" preserveAspectRatio="none" aria-hidden="true">
            <path ref={thread} d={THREAD} pathLength={1} className="fill-none stroke-gold" strokeWidth={1.5} strokeDasharray={1} strokeDashoffset={1} vectorEffect="non-scaling-stroke" />
          </svg>

          <div className="relative w-[80vw] shrink-0 text-center sm:w-[44vw]">
            <p className="font-display text-xs tracking-[0.45em] text-gold uppercase">Chapter three</p>
            <h2 className="mt-3 font-serif text-5xl font-medium text-ivory italic sm:text-7xl">Our love story</h2>
            <Divider className="mt-5" />
            <p className="mx-auto mt-5 max-w-md font-serif text-xl text-muted-foreground">
              One golden thread, tied on a December morning, running through every memory since.
            </p>
          </div>

          {MEMORIES.map((m, i) => (
            <figure
              key={m.photo.src}
              data-memory
              className={`relative shrink-0 transform-3d ${m.tall ? "w-[62vw] sm:w-[25vw]" : "w-[82vw] sm:w-[42vw]"}`}
              style={{ translate: `0 ${m.lift}` }}
            >
              <div className="gold-frame shadow-deep relative overflow-hidden bg-secondary" style={{ aspectRatio: `${m.photo.width} / ${m.photo.height}` }}>
                <img src={m.photo.src} alt={m.photo.alt} loading="lazy" className="size-full object-cover" />
              </div>
              <span className="shadow-gold absolute -top-3 left-1/2 size-4 -translate-x-1/2 rotate-45 border border-gold-bright bg-gold" />
              <figcaption className="mt-6 text-center">
                <p className="font-display text-[0.65rem] tracking-[0.4em] text-gold uppercase">
                  {String(i + 1).padStart(2, "0")} · {m.when}
                </p>
                <p className="mt-1 font-script text-3xl text-ivory sm:text-4xl">{m.photo.caption}</p>
              </figcaption>
            </figure>
          ))}

          <div className="relative w-[70vw] shrink-0 text-center sm:w-[30vw]">
            <p className="text-foil font-script text-5xl sm:text-6xl">…and the thread goes on</p>
          </div>
        </div>
      </div>
    </section>
  );
}
