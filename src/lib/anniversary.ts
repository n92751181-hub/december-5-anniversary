// Anniversary date rules: which 5 December the countdown points at, and how the wait is split up.

export type AnniversaryStatus = {
  /** Midnight (local time) of the anniversary the countdown points at. */
  target: Date;
  /** True for the whole of the anniversary day itself. */
  isToday: boolean;
};

export function nextAnniversary(now: Date, month: number, day: number): AnniversaryStatus {
  const thisYear = new Date(now.getFullYear(), month - 1, day);
  if (now.getMonth() === month - 1 && now.getDate() === day) {
    return { target: thisYear, isToday: true };
  }
  if (now.getTime() < thisYear.getTime()) return { target: thisYear, isToday: false };
  return { target: new Date(now.getFullYear() + 1, month - 1, day), isToday: false };
}

export type CountdownParts = { days: number; hours: number; minutes: number; seconds: number };

export function countdownParts(msLeft: number): CountdownParts {
  const total = Math.max(0, Math.floor(msLeft / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

/** Which anniversary it is on the target date; null when the wedding year is unknown. */
export function anniversaryNumber(target: Date, weddingYear: number | null): number | null {
  if (weddingYear === null) return null;
  const n = target.getFullYear() - weddingYear;
  return n > 0 ? n : null;
}

export function ordinal(n: number): string {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  const suffix = ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return `${n}${suffix}`;
}
