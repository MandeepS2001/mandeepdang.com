import type { Education, Experience, JourneyStop } from "./types";

export type LonLat = [number, number];

/** Where each chapter sits on the globe. Matched against JourneyStop.country. */
const PLACES: { match: RegExp; coords: LonLat; city: string; countryId: string; keywords: RegExp }[] = [
  {
    match: /india/i,
    coords: [77.21, 28.61],
    city: "India",
    countryId: "356",
    keywords: /india/i,
  },
  {
    match: /trinidad/i,
    coords: [-61.42, 10.64],
    city: "Valsayn, Trinidad",
    countryId: "780",
    keywords: /trinidad|tobago/i,
  },
  {
    match: /australia/i,
    coords: [145.13, -37.91],
    city: "Clayton, Melbourne",
    countryId: "036",
    keywords: /australia|melbourne|vic\b/i,
  },
];

export type Milestone = {
  kind: "work" | "study";
  title: string;
  org: string;
  when: string;
};

export type Chapter = {
  index: number;
  country: string;
  years: string;
  blurb: string;
  coords: LonLat;
  city: string;
  countryId: string;
  milestones: Milestone[];
};

/** Pull the first and last four-digit years out of a string like "2020 – 2023" or "2023 – Now". */
function yearRange(s: string): [number, number] | null {
  const years = s.match(/\d{4}/g)?.map(Number);
  if (!years?.length) return null;
  const end = /now|present/i.test(s) ? 9999 : years[years.length - 1];
  return [years[0], end];
}

function belongsTo(
  location: string,
  when: string,
  place: (typeof PLACES)[number],
  range: [number, number] | null,
) {
  if (place.keywords.test(location)) return true;
  // Locations that name none of our places (e.g. a UK degree studied remotely)
  // fall back to the chapter whose years contain them.
  if (PLACES.some((p) => p.keywords.test(location))) return false;
  const y = yearRange(when);
  return !!(range && y && y[0] >= range[0] && y[0] <= range[1]);
}

export function buildChapters(
  journey: JourneyStop[],
  experience: Experience[],
  education: Education[],
): Chapter[] {
  const chapters: Chapter[] = [];
  for (const stop of journey) {
    const place = PLACES.find((p) => p.match.test(stop.country));
    if (!place) continue;
    const range = yearRange(stop.years);
    const milestones: Milestone[] = [
      ...experience
        .filter((e) => belongsTo(e.location, e.period, place, range))
        .map((e) => ({ kind: "work" as const, title: e.role, org: e.company, when: e.period })),
      ...education
        .filter((e) => belongsTo(e.location, e.year, place, range))
        .map((e) => ({ kind: "study" as const, title: e.degree, org: e.school, when: e.year })),
    ];
    chapters.push({
      index: chapters.length,
      country: stop.country,
      years: stop.years,
      blurb: stop.blurb,
      coords: place.coords,
      city: place.city,
      countryId: place.countryId,
      milestones,
    });
  }
  return chapters;
}

export function formatCoords([lon, lat]: LonLat) {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${ns} ${Math.abs(lon).toFixed(2)}°${ew}`;
}
