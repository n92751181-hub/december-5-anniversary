import { useEffect, useRef } from "react";

import { isLowPower, prefersReducedMotion } from "./util";

type Particle = {
  kind: 0 | 1 | 2; // 0 ambient dust, 1 petal, 2 burst spark
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  max: number;
  rot: number;
  vr: number;
  tint: number;
};

/** Other components steer the one shared particle layer through this object. */
export const dustControl = {
  ambient: 0,
  petalRate: 0,
  scrollVelocity: 0,
  bursts: [] as { x: number; y: number; count: number }[],
  burst(x: number, y: number, count = 80) {
    this.bursts.push({ x, y, count });
  },
};

const PETAL_COLORS = ["#fff6e6", "#ffe9d2", "#f7c9b8", "#f2b24a", "#fff1c2"];

export function GoldDust({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = prefersReducedMotion();
    const scale = isLowPower() ? 0.5 : 1;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const parts: Particle[] = [];
    const spawnDust = (anywhere: boolean): Particle => ({
      kind: 0,
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      vx: (Math.random() - 0.5) * 8,
      vy: -(4 + Math.random() * 14),
      size: 0.6 + Math.random() * 1.8,
      life: 0,
      max: 6 + Math.random() * 8,
      rot: Math.random() * 6.28,
      vr: 1 + Math.random() * 2,
      tint: Math.random(),
    });
    const spawnPetal = (): Particle => ({
      kind: 1,
      x: Math.random() * w,
      y: -20,
      vx: (Math.random() - 0.5) * 30,
      vy: 40 + Math.random() * 50,
      size: 5 + Math.random() * 7,
      life: 0,
      max: 14,
      rot: Math.random() * 6.28,
      vr: (Math.random() - 0.5) * 3,
      tint: Math.floor(Math.random() * PETAL_COLORS.length),
    });

    let raf = 0;
    let last = performance.now();
    let petalDebt = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const wantDust = Math.round(dustControl.ambient * scale);
      let dustCount = 0;
      for (const p of parts) if (p.kind === 0) dustCount++;
      for (let i = dustCount; i < wantDust; i++) parts.push(spawnDust(true));

      if (!reduced) {
        petalDebt += dustControl.petalRate * scale * dt;
        while (petalDebt >= 1) {
          parts.push(spawnPetal());
          petalDebt -= 1;
        }
      }
      for (const b of dustControl.bursts.splice(0)) {
        const n = Math.round(b.count * (reduced ? 0.2 : scale));
        for (let i = 0; i < n; i++) {
          const a = Math.random() * Math.PI * 2;
          const speed = 60 + Math.random() * 420;
          parts.push({
            kind: 2,
            x: b.x,
            y: b.y,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed - 60,
            size: 0.8 + Math.random() * 2.4,
            life: 0,
            max: 0.8 + Math.random() * 1.4,
            rot: 0,
            vr: 0,
            tint: Math.random(),
          });
        }
      }

      ctx.clearRect(0, 0, w, h);
      const drift = dustControl.scrollVelocity;
      dustControl.scrollVelocity *= Math.exp(-4 * dt);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]!;
        p.life += dt;
        if (p.kind === 2) {
          p.vx *= Math.exp(-2.2 * dt);
          p.vy = p.vy * Math.exp(-2.2 * dt) + 140 * dt;
        } else if (p.kind === 1) {
          p.vx += Math.sin(p.life * 2 + p.rot) * 20 * dt;
        }
        p.x += p.vx * dt;
        p.y += (p.vy - drift * (p.kind === 1 ? 0.25 : 0.12)) * dt;
        p.rot += p.vr * dt;
        const k = p.life / p.max;
        const gone =
          k >= 1 || p.y > h + 40 || p.y < -60 || (p.kind === 0 && dustCount > wantDust && k > 0.2);
        if (gone) {
          if (p.kind === 0 && dustCount > wantDust) dustCount--;
          parts[i] = parts[parts.length - 1]!;
          parts.pop();
          continue;
        }
        if (p.kind === 1) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(p.life * 2.4 + p.rot)));
          ctx.globalAlpha = Math.min(1, (1 - k) * 4) * 0.9;
          ctx.fillStyle = PETAL_COLORS[p.tint] ?? "#fff6e6";
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.4, p.size * 0.7, p.size * 0.8, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.9, -p.size * 0.4, 0, -p.size);
          ctx.fill();
          ctx.restore();
        } else {
          const fade = p.kind === 2 ? 1 - k : Math.sin(Math.PI * k);
          const twinkle = 0.55 + 0.45 * Math.sin(p.life * p.vr * 3 + p.rot);
          ctx.globalAlpha = Math.max(0, fade * twinkle);
          ctx.fillStyle = p.tint > 0.6 ? "#fff3c4" : p.tint > 0.25 ? "#f0c869" : "#d9a441";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          if (p.size > 1.7) {
            ctx.globalAlpha *= 0.25;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
