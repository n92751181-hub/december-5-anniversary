import { motion, useMotionValue, useSpring } from "framer-motion";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  href?: string;
};

/** A gold button that leans toward the pointer and springs back when it leaves. */
export function MagneticButton({ children, onClick, className }: Props) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16 });
  const sy = useSpring(y, { stiffness: 220, damping: 16 });

  return (
    <motion.button
      type="button"
      onClick={onClick}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.35);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.35);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={`glow-pulse relative inline-flex items-center justify-center rounded-full border border-gold bg-foil px-7 py-3 font-display text-xs font-semibold tracking-[0.25em] text-primary-foreground uppercase outline-hidden focus-visible:ring-3 focus-visible:ring-gold-bright ${className ?? ""}`}
    >
      {children}
    </motion.button>
  );
}
