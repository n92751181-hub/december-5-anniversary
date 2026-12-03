import { anniversaryNumber, nextAnniversary, ordinal } from "@/lib/anniversary";
import photo1 from "@/assets/photo-1.jpg.asset.json";
import photo2 from "@/assets/photo-2.jpg.asset.json";
import photo3 from "@/assets/photo-3.jpg.asset.json";
import photo4 from "@/assets/photo-4.jpg.asset.json";
import photo5 from "@/assets/photo-5.jpg.asset.json";

// Everything personal about the couple lives here, so a name or date changes in one place.
export const site = {
  partnerA: "Neha",
  partnerB: "Amith",
  // The anniversary falls on this day every year (month is 1-12).
  anniversaryMonth: 12,
  anniversaryDay: 5,
  // Year of the wedding; null until known, which hides the "Nth anniversary" wording.
  weddingYear: 2025 as number | null,
} as const;

export type Photo = { src: string; alt: string; caption: string; width: number; height: number };

export const photos = {
  templeWide: {
    src: photo1.url,
    alt: "The couple holding hands and smiling at each other in front of the temple tower",
    caption: "At the temple gates",
    width: 1235,
    height: 824,
  },
  templeTall: {
    src: photo2.url,
    alt: "The couple standing together in the temple courtyard beneath the golden tower",
    caption: "Beneath the golden gopuram",
    width: 772,
    height: 1158,
  },
  stage: {
    src: photo3.url,
    alt: "The couple seated together on the wedding stage, wearing garlands",
    caption: "Side by side, at last",
    width: 1148,
    height: 766,
  },
  canopy: {
    src: photo4.url,
    alt: "The couple walking in under a canopy of lotus buds and jasmine",
    caption: "Under a canopy of lotus buds",
    width: 1195,
    height: 797,
  },
  closeUp: {
    src: photo5.url,
    alt: "The couple sharing a quiet smile in the temple corridor",
    caption: "A quiet moment, just ours",
    width: 765,
    height: 1148,
  },
} satisfies Record<string, Photo>;

export const coupleNames = `${site.partnerA} & ${site.partnerB}`;
export const SITE_TITLE = `${coupleNames} · Wedding Anniversary`;
export const SITE_DESCRIPTION = `A cinematic keepsake for the wedding anniversary of ${site.partnerA} and ${site.partnerB}, celebrated on 5 December.`;

/** The wording and date of the anniversary the page is currently pointing at. */
export function occasion(now: Date) {
  const { target, isToday } = nextAnniversary(now, site.anniversaryMonth, site.anniversaryDay);
  const n = anniversaryNumber(target, site.weddingYear);
  return {
    target,
    isToday,
    number: n,
    label: n ? `${ordinal(n)} Wedding Anniversary` : "Wedding Anniversary",
    weekday: target.toLocaleDateString("en-GB", { weekday: "long" }),
    dateText: `5 December ${target.getFullYear()}`,
  };
}
