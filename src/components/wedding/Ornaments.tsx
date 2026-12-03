import type { CSSProperties } from "react";

type SvgProps = { className?: string; style?: CSSProperties };

const RINGS = [
  { n: 8, r: 17, rx: 5, ry: 11 },
  { n: 16, r: 34, rx: 4.2, ry: 10 },
  { n: 24, r: 52, rx: 3.8, ry: 9.5 },
  { n: 32, r: 71, rx: 3.4, ry: 9 },
  { n: 48, r: 89, rx: 2.4, ry: 6.5 },
];

export function Mandala({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      className={className}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth={0.45}
      aria-hidden="true"
    >
      {[7, 25, 43, 61, 80, 96, 99].map((r) => (
        <circle key={r} r={r} />
      ))}
      {RINGS.map((ring) =>
        Array.from({ length: ring.n }, (_, i) => (
          <ellipse
            key={`${ring.r}-${i}`}
            cx={0}
            cy={-ring.r}
            rx={ring.rx}
            ry={ring.ry}
            transform={`rotate(${(i * 360) / ring.n})`}
          />
        )),
      )}
      {Array.from({ length: 48 }, (_, i) => (
        <circle
          key={`dot-${i}`}
          cx={0}
          cy={-80}
          r={0.7}
          fill="currentColor"
          stroke="none"
          transform={`rotate(${(i * 360) / 48 + 3.75})`}
        />
      ))}
    </svg>
  );
}

export function OrnateRing({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      className={className}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth={0.5}
      aria-hidden="true"
    >
      <circle r={98} />
      <circle r={90} strokeDasharray="1 3" />
      <circle r={84} />
      {Array.from({ length: 36 }, (_, i) => (
        <path
          key={i}
          d="M0 -98 C 4 -94, 4 -88, 0 -84 C -4 -88, -4 -94, 0 -98 Z"
          transform={`rotate(${i * 10})`}
        />
      ))}
    </svg>
  );
}

export function Divider({ className }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-gold ${className ?? ""}`} aria-hidden="true">
      <span className="h-px w-16 bg-linear-to-r from-transparent to-gold sm:w-28" />
      <svg viewBox="0 0 40 16" className="h-4 w-10" fill="none" stroke="currentColor" strokeWidth={1}>
        <path d="M20 1 L27 8 L20 15 L13 8 Z" />
        <path d="M20 5 L23 8 L20 11 L17 8 Z" fill="currentColor" />
        <circle cx={6} cy={8} r={1.5} fill="currentColor" />
        <circle cx={34} cy={8} r={1.5} fill="currentColor" />
      </svg>
      <span className="h-px w-16 bg-linear-to-l from-transparent to-gold sm:w-28" />
    </div>
  );
}

/** A corner flourish drawn for the top-left corner; rotate it for the others. */
export function Corner({ className, style }: SvgProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 96 V30 C4 14 14 4 30 4 H96" />
      <path d="M12 80 V34 C12 20 20 12 34 12 H80" strokeWidth={0.6} />
      <path d="M30 4 C30 22 22 30 4 30" />
      <path d="M22 22 C34 20 42 26 40 36 C38 44 28 44 27 37 C26 32 31 30 33 33" />
      <path d="M22 22 C20 34 26 42 36 40" strokeWidth={0.6} />
      <circle cx={18} cy={18} r={2.4} fill="currentColor" stroke="none" />
      <circle cx={52} cy={8} r={1.4} fill="currentColor" stroke="none" />
      <circle cx={8} cy={52} r={1.4} fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FlowerIcon({ className, style }: SvgProps) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={style} aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse
          key={i}
          cx={0}
          cy={-26}
          rx={11}
          ry={22}
          transform={`rotate(${i * 45})`}
          fill="url(#petal-gold)"
          stroke="oklch(0.58 0.105 68)"
          strokeWidth={1}
        />
      ))}
      <circle r={11} fill="oklch(0.58 0.105 68)" />
      <circle r={5} fill="oklch(0.9 0.1 92)" />
      <defs>
        <radialGradient id="petal-gold" cx="50%" cy="80%" r="80%">
          <stop offset="0%" stopColor="oklch(0.9 0.1 92)" />
          <stop offset="100%" stopColor="oklch(0.72 0.12 78)" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function DiyaIcon({ className, style }: SvgProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <g className="flame">
        <path d="M50 8 C62 28 64 40 50 52 C36 40 38 28 50 8 Z" fill="oklch(0.86 0.16 80)" />
        <path d="M50 26 C56 36 56 44 50 50 C44 44 44 36 50 26 Z" fill="oklch(0.97 0.06 95)" />
      </g>
      <path d="M10 58 C22 54 78 54 90 58 C86 82 68 92 50 92 C32 92 14 82 10 58 Z" fill="oklch(0.62 0.13 60)" />
      <path d="M10 58 C22 66 78 66 90 58" stroke="oklch(0.9 0.1 92)" strokeWidth={3} fill="none" />
      <circle cx={50} cy={78} r={4} fill="oklch(0.9 0.1 92)" />
    </svg>
  );
}

export function RingIcon({ className, style }: SvgProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} fill="none" aria-hidden="true">
      <circle cx={50} cy={60} r={30} stroke="oklch(0.78 0.115 82)" strokeWidth={8} />
      <circle cx={50} cy={60} r={30} stroke="oklch(0.9 0.1 92)" strokeWidth={2} />
      <path d="M50 6 L62 22 L50 34 L38 22 Z" fill="oklch(0.95 0.04 90)" stroke="oklch(0.78 0.115 82)" strokeWidth={2} />
    </svg>
  );
}

export function HeartIcon({ className, style }: SvgProps) {
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} aria-hidden="true">
      <path
        d="M50 88 C20 64 8 48 8 32 C8 18 18 10 30 10 C40 10 46 16 50 24 C54 16 60 10 70 10 C82 10 92 18 92 32 C92 48 80 64 50 88 Z"
        fill="oklch(0.45 0.16 26)"
        stroke="oklch(0.78 0.115 82)"
        strokeWidth={4}
      />
    </svg>
  );
}

export const HEART_MASK =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cpath d='M50 92 C18 66 4 48 4 30 C4 15 15 6 28 6 C39 6 46 13 50 22 C54 13 61 6 72 6 C85 6 96 15 96 30 C96 48 82 66 50 92 Z'/%3E%3C/svg%3E\")";
