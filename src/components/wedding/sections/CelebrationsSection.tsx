import type { ReactNode } from "react";

import { Divider, OrnateRing } from "../Ornaments";
import { Reveal } from "../Reveal";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const EVENTS: {
  name: string;
  line: string;
  text: string;
  shape: string;
  from: "left" | "scale" | "flip" | "right" | "up";
  art: ReactNode;
}[] = [
  {
    name: "Haldi",
    line: "Turmeric & laughter",
    text: "Golden hands and golden light — the morning that painted us in blessings.",
    shape: "rounded-full",
    from: "left",
    art: (
      <g {...stroke}>
        <path d="M18 54 C22 78 78 78 82 54 Z" />
        <path d="M14 54 H86" />
        <circle cx={38} cy={40} r={9} />
        <circle cx={58} cy={36} r={11} />
        <circle cx={50} cy={22} r={4} fill="currentColor" />
        <path d="M30 84 H70" />
      </g>
    ),
  },
  {
    name: "Mehendi",
    line: "Henna & stories",
    text: "Patterns drawn slowly through the afternoon, each curl a wish for the years ahead.",
    shape: "rounded-t-full rounded-b-md",
    from: "scale",
    art: (
      <g {...stroke}>
        <path d="M34 88 V54 L30 34 Q32 28 37 33 L40 48 V20 Q43 14 47 20 V46 V16 Q51 10 54 16 V46 V22 Q58 16 61 22 V50 L66 40 Q72 38 71 46 L64 66 V88 Z" />
        <circle cx={49} cy={64} r={7} />
        <circle cx={49} cy={64} r={2} fill="currentColor" />
        <path d="M40 78 H58" />
      </g>
    ),
  },
  {
    name: "Sangeet",
    line: "Music & dancing",
    text: "An evening when two families learned each other's songs and never stopped singing.",
    shape: "rotate-45 rounded-xl",
    from: "flip",
    art: (
      <g {...stroke}>
        <ellipse cx={50} cy={34} rx={24} ry={9} />
        <path d="M26 34 V66 C26 78 74 78 74 66 V34" />
        <path d="M26 44 L38 70 L50 46 L62 70 L74 44" />
        <path d="M18 18 L34 28 M82 18 L66 28" />
      </g>
    ),
  },
  {
    name: "Wedding",
    line: "The sacred vows",
    text: "Garlands exchanged beneath the golden gopuram; promises made with the divine as witness.",
    shape: "rounded-[40%_40%_12%_12%]",
    from: "right",
    art: (
      <g {...stroke}>
        <path d="M50 14 C62 30 66 40 50 58 C34 40 38 30 50 14 Z" />
        <path d="M50 36 C55 44 55 50 50 56 C45 50 45 44 50 36 Z" fill="currentColor" />
        <path d="M24 62 H76 L68 86 H32 Z" />
        <path d="M30 72 H70" />
      </g>
    ),
  },
  {
    name: "Reception",
    line: "The celebration",
    text: "A hall full of the people we love, and the first evening of forever.",
    shape: "rounded-[2rem]",
    from: "up",
    art: (
      <g {...stroke}>
        <circle cx={40} cy={56} r={20} />
        <circle cx={62} cy={56} r={20} />
        <path d="M40 22 L46 30 L40 36 L34 30 Z" fill="currentColor" />
        <path d="M62 22 L68 30 L62 36 L56 30 Z" fill="currentColor" />
      </g>
    ),
  },
];

export function CelebrationsSection() {
  return (
    <section data-traveller="diya" className="relative mx-auto max-w-5xl px-6 py-[18vh]" aria-label="Wedding celebrations">
      <Reveal className="text-center">
        <p className="font-display text-xs tracking-[0.45em] text-gold uppercase">Chapter five</p>
        <h2 className="mt-3 font-serif text-4xl font-medium text-ivory italic sm:text-6xl">The days we celebrated</h2>
        <Divider className="mt-5" />
      </Reveal>

      <div className="mt-[12vh] flex flex-col gap-[14vh]" style={{ perspective: 1200 }}>
        {EVENTS.map((e, i) => (
          <div key={e.name} className={`flex flex-col items-center gap-8 sm:gap-14 ${i % 2 ? "sm:flex-row-reverse" : "sm:flex-row"}`}>
            <Reveal from={e.from} className="relative grid size-52 shrink-0 place-items-center sm:size-64">
              <OrnateRing className={`absolute inset-0 text-gold/60 ${i % 2 ? "spin-slower-reverse" : "spin-slow"}`} />
              <div className={`shadow-gold grid size-32 place-items-center border border-gold bg-silk sm:size-40 ${e.shape}`}>
                <svg viewBox="0 0 100 100" className={`size-20 text-gold-bright sm:size-24 ${e.shape.includes("rotate-45") ? "-rotate-45" : ""}`} aria-hidden="true">
                  {e.art}
                </svg>
              </div>
            </Reveal>
            <Reveal from="up" delay={0.15} className={`text-center ${i % 2 ? "sm:text-right" : "sm:text-left"}`}>
              <p className="font-display text-[0.65rem] tracking-[0.4em] text-gold uppercase">
                {String(i + 1).padStart(2, "0")} · {e.line}
              </p>
              <h3 className="text-foil mt-2 font-script text-6xl leading-tight sm:text-7xl">{e.name}</h3>
              <p className="mt-3 max-w-md font-serif text-xl leading-relaxed text-muted-foreground sm:text-2xl">{e.text}</p>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}
