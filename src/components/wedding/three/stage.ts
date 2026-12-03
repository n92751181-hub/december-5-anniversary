// The one piece of state shared between scroll sections (which write it) and the 3D scene
// (which reads it every frame). Plain object on purpose: nothing here re-renders React.

export type Mode = "none" | "temple" | "hearts";

export const stage = {
  opacity: 0,
  // temple
  templeT: 0,
  templeVariant: 0 as 0 | 1,
  templeIntro: 1,
  // hearts
  merge: 0,
  heartX: 0,
  heartY: 0,
  heartScale: 1,
  glow: 0,
  // pointer, -1..1
  px: 0,
  py: 0,
};

let mode: Mode = "none";
let owner: string | null = null;
let locked = true;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const getMode = (): Mode => (locked ? "none" : mode);
export const subscribeMode = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** A section claims the 3D scene while it is pinned. */
export function claimScene(who: string, next: Mode) {
  owner = who;
  if (mode !== next) {
    mode = next;
    emit();
  }
}

/** Only the current owner can switch the scene off, so a late "leave" never blanks a newer scene. */
export function releaseScene(who: string) {
  if (owner !== who) return;
  owner = null;
  mode = "none";
  stage.opacity = 0;
  emit();
}

/** The scene stays off while the opening invitation covers the page. */
export function setSceneLocked(value: boolean) {
  if (locked === value) return;
  locked = value;
  emit();
}
