import type { ReactNode, RefObject } from "react";

type Props = {
  width: number;
  middleHeight: number;
  top: ReactNode;
  middle: ReactNode;
  bottom: ReactNode;
  topRef: RefObject<HTMLDivElement | null>;
  bottomRef: RefObject<HTMLDivElement | null>;
};

const face = "absolute inset-0 overflow-hidden bg-paper text-card-foreground backface-hidden";
const back =
  "absolute inset-0 backface-hidden bg-paper [background-image:repeating-linear-gradient(45deg,transparent_0_10px,color-mix(in_oklab,var(--gold)_22%,transparent)_10px_11px),var(--gradient-paper)]";

/**
 * A gate-fold card: the top and bottom panels are hinged on the middle one and start folded
 * over it. The caller rotates the two panel refs (top: -178 to 0, bottom: 178 to 0).
 */
export function TriFold({ width, middleHeight, top, middle, bottom, topRef, bottomRef }: Props) {
  const half = middleHeight / 2;
  return (
    <div className="relative transform-3d" style={{ width, height: middleHeight }}>
      <div className={`${face} shadow-deep border-x border-gold/60`}>{middle}</div>
      <div
        ref={topRef}
        className="absolute inset-x-0 transform-3d"
        style={{ bottom: "100%", height: half, transformOrigin: "50% 100%", transform: "rotateX(-178deg)" }}
      >
        <div className={`${face} rounded-t-md border-x border-t border-gold/60`}>{top}</div>
        <div className={`${back} border border-gold/60`} style={{ transform: "rotateX(180deg)" }} />
      </div>
      <div
        ref={bottomRef}
        className="absolute inset-x-0 transform-3d"
        style={{ top: "100%", height: half, transformOrigin: "50% 0%", transform: "rotateX(178deg)" }}
      >
        <div className={`${face} rounded-b-md border-x border-b border-gold/60`}>{bottom}</div>
        <div className={`${back} border border-gold/60`} style={{ transform: "rotateX(180deg)" }} />
      </div>
    </div>
  );
}
