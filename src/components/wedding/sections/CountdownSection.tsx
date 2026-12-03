import { useEffect, useState } from "react";

import { occasion } from "@/content/site";
import { countdownParts } from "@/lib/anniversary";

import { Divider, Mandala, OrnateRing } from "../Ornaments";
import { Reveal } from "../Reveal";

export function CountdownSection() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const info = occasion(now);
  const parts = countdownParts(info.target.getTime() - now.getTime());
  const cells: [string, number][] = [
    ["Days", parts.days],
    ["Hours", parts.hours],
    ["Minutes", parts.minutes],
    ["Seconds", parts.seconds],
  ];

  return (
    <section data-traveller="ring" className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-[14vh] text-center" aria-label="Countdown to the anniversary">
      <div className="pointer-events-none absolute top-1/2 left-1/2 size-[min(150vw,105vh)] -translate-1/2 text-gold/35">
        <OrnateRing className="spin-slow absolute inset-0" />
        <Mandala className="spin-slower-reverse absolute inset-[9%]" />
      </div>

      <Reveal>
        <p className="font-display text-xs tracking-[0.45em] text-gold uppercase">Chapter six · The countdown</p>
        <h2 className="mt-3 font-serif text-4xl font-medium text-ivory italic sm:text-6xl">
          {info.isToday ? "Today is our day" : `Until our ${info.label.toLowerCase()}`}
        </h2>
        <Divider className="mt-5" />
      </Reveal>

      {info.isToday ? (
        <Reveal from="scale" className="relative mt-12">
          <p className="text-foil font-script text-7xl leading-tight drop-shadow-[0_6px_18px_oklch(0.05_0.03_18)] sm:text-9xl">Happy Anniversary</p>
          <p className="mt-4 font-display text-sm tracking-[0.4em] text-gold-bright uppercase">{info.dateText}</p>
        </Reveal>
      ) : (
        <Reveal from="scale" className="relative mt-12 grid grid-cols-4 gap-2 sm:gap-8" delay={0.1}>
          {cells.map(([label, value]) => (
            <div key={label} className="flex flex-col items-center">
              <span
                className="text-foil font-display text-5xl font-bold tabular-nums sm:text-8xl lg:text-9xl"
                style={{ filter: "drop-shadow(0 2px 0 var(--gold-deep)) drop-shadow(0 4px 0 oklch(0.4 0.09 60)) drop-shadow(0 14px 18px oklch(0.05 0.03 18 / 80%))" }}
              >
                {String(value).padStart(2, "0")}
              </span>
              <span className="mt-3 font-display text-[0.6rem] tracking-[0.35em] text-muted-foreground uppercase sm:text-xs">{label}</span>
            </div>
          ))}
        </Reveal>
      )}

      <Reveal delay={0.3} className="relative mt-12">
        <p className="font-serif text-xl text-muted-foreground italic sm:text-2xl">
          {info.weekday}, {info.dateText}
        </p>
      </Reveal>
    </section>
  );
}
