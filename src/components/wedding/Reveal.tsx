import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type Props = { children: ReactNode; className?: string; delay?: number; from?: "up" | "left" | "right" | "scale" | "flip" };

const START = {
  up: { opacity: 0, y: 40 },
  left: { opacity: 0, x: -80 },
  right: { opacity: 0, x: 80 },
  scale: { opacity: 0, scale: 0.7 },
  flip: { opacity: 0, rotateY: 80 },
} as const;

export function Reveal({ children, className, delay = 0, from = "up" }: Props) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? { opacity: 0 } : START[from]}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotateY: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
