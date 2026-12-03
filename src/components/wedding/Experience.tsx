import Lenis from "lenis";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";

import { Cursor } from "./Cursor";
import { dustControl, GoldDust } from "./GoldDust";
import { Opening } from "./Opening";
import { BookSection } from "./sections/BookSection";
import { CelebrationsSection } from "./sections/CelebrationsSection";
import { CountdownSection } from "./sections/CountdownSection";
import { ForeverSection } from "./sections/ForeverSection";
import { InvitationSection } from "./sections/InvitationSection";
import { SoulsSection } from "./sections/SoulsSection";
import { StorySection } from "./sections/StorySection";
import { TempleSection } from "./sections/TempleSection";
import { VenueSection } from "./sections/VenueSection";
import { setSceneLocked, stage } from "./three/stage";
import { TravelThread } from "./TravelThread";
import { gsap, prefersReducedMotion, ScrollTrigger } from "./util";

// three.js is the heaviest part of the page, so it loads on its own while the envelope plays.
const StoryCanvas = lazy(() => import("./three/StoryCanvas"));

export function Experience() {
  const [opening, setOpening] = useState(true);
  const [round, setRound] = useState(0);
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (prefersReducedMotion()) return;
    const instance = new Lenis({ lerp: 0.09 });
    lenis.current = instance;
    instance.on("scroll", (e: Lenis) => {
      ScrollTrigger.update();
      dustControl.scrollVelocity = e.velocity * 40;
    });
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      instance.destroy();
      lenis.current = null;
    };
  }, []);

  // The story cannot be scrolled while the envelope is still on screen.
  useEffect(() => {
    document.documentElement.style.overflow = opening ? "hidden" : "";
    if (opening) lenis.current?.stop();
    else {
      lenis.current?.start();
      ScrollTrigger.refresh();
    }
  }, [opening]);

  const enterStart = useCallback(() => {
    window.scrollTo(0, 0);
    stage.templeIntro = 1;
    setSceneLocked(false);
    gsap.to(stage, { templeIntro: 0, duration: prefersReducedMotion() ? 0 : 5, ease: "power2.out", delay: 0.3 });
  }, []);

  const entered = useCallback(() => {
    dustControl.ambient = 45;
    dustControl.petalRate = 1.2;
    setOpening(false);
  }, []);

  const replay = useCallback(() => {
    lenis.current?.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    setSceneLocked(true);
    dustControl.ambient = 0;
    dustControl.petalRate = 0;
    setRound((r) => r + 1);
    setOpening(true);
  }, []);

  return (
    <div className="relative">
      <Suspense fallback={null}>
        <StoryCanvas />
      </Suspense>
      <TravelThread />
      <main className="relative z-10">
        <TempleSection />
        <BookSection />
        <SoulsSection />
        <StorySection />
        <InvitationSection />
        <CelebrationsSection />
        <CountdownSection />
        <VenueSection />
        <ForeverSection onReplay={replay} />
      </main>
      <GoldDust className="pointer-events-none fixed inset-0 z-[60] size-full" />
      {opening && <Opening key={round} onEnterStart={enterStart} onEntered={entered} />}
      <Cursor />
    </div>
  );
}
