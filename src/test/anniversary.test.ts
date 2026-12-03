import { describe, expect, it } from "vitest";

import { anniversaryNumber, countdownParts, nextAnniversary } from "@/lib/anniversary";

describe("anniversary countdown", () => {
  it("counts down to 5 December of the same year before the day", () => {
    const { target, isToday } = nextAnniversary(new Date(2026, 11, 3, 16, 4), 12, 5);
    expect(isToday).toBe(false);
    expect([target.getFullYear(), target.getMonth(), target.getDate()]).toEqual([2026, 11, 5]);
  });

  it("treats the whole of 5 December as the anniversary", () => {
    expect(nextAnniversary(new Date(2026, 11, 5, 23, 59), 12, 5).isToday).toBe(true);
  });

  it("moves on to next year's 5 December once the day has passed", () => {
    const { target, isToday } = nextAnniversary(new Date(2026, 11, 6, 0, 0), 12, 5);
    expect(isToday).toBe(false);
    expect(target.getFullYear()).toBe(2027);
  });

  it("splits the wait into days, hours, minutes and seconds", () => {
    const ms = ((1 * 24 + 7) * 3600 + 56 * 60 + 9) * 1000;
    expect(countdownParts(ms)).toEqual({ days: 1, hours: 7, minutes: 56, seconds: 9 });
  });

  it("names the anniversary only when the wedding year is known", () => {
    expect(anniversaryNumber(new Date(2026, 11, 5), null)).toBeNull();
    expect(anniversaryNumber(new Date(2026, 11, 5), 2024)).toBe(2);
  });
});
