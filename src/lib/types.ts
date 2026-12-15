export type SiteInfo = {
  name: string;
  tagline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  /** e.g. https://www.instagram.com/username/ */
  instagram?: string;
};

export type JourneyStop = {
  country: string;
  emoji: string;
  years: string;
  color: string;
  blurb: string;
};

export type SkillGroup = {
  group: string;
  items: string[];
};

export type Experience = {
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
};

export type Education = {
  school: string;
  degree: string;
  location: string;
  year: string;
  badge: string;
  note?: string;
};

export type Project = {
  name: string;
  stack: string;
  desc: string;
  color: string;
  url?: string;
  /** Screenshot served from /public, e.g. "/projects/udhaar.webp". */
  image?: string;
};

/** A country Mandeep is connected to (travel, family, work…), shown as a spot on the globe. */
export type Place = {
  name: string;
  /** [longitude, latitude] */
  coords: [number, number];
  /** Short note, e.g. "Travel", "Family", "Work". */
  note?: string;
  /** ISO 3166-1 numeric code, used to shade the country on the globe (e.g. "840"). */
  countryId?: string;
};

export type NowItem = {
  title: string;
  text: string;
  url?: string;
  /** Short status label, e.g. "Building", "Shipping". */
  status?: string;
};

export type NowSection = {
  /** Free text, e.g. "December 2026". */
  updated: string;
  items: NowItem[];
};

export type FunMetric = {
  label: string;
  value: string;
  emoji: string;
  color: string;
  suffix?: string;
};

export type SiteCopy = {
  heroBadge: string;
  metricsTitle: string;
  metricsSubtitle: string;
  projectsTitle: string;
  projectsSubtitle: string;
  certsTitle: string;
  aboutIntroTitle: string;
  aboutJourneyTitle: string;
  currentlyLine: string;
  deployFridayScore: string;
  availabilityLabel: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  featuredProjectTitle: string;
};

export type HotTake = {
  text: string;
  emoji: string;
};

export type Pillar = {
  emoji: string;
  title: string;
  text: string;
  color: string;
};

export type SiteContent = {
  site: SiteInfo;
  copy: SiteCopy;
  metrics: FunMetric[];
  hotTakes: HotTake[];
  pillars: Pillar[];
  journey: JourneyStop[];
  skills: SkillGroup[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
  certifications: string[];
  places?: Place[];
  now?: NowSection;
  /** Matches `Project.name` to spotlight on the home page (optional). */
  featuredProjectName?: string;
};

export const COLOR_OPTIONS = [
  "bg-lemon",
  "bg-coral",
  "bg-mint",
  "bg-sky",
  "bg-magenta text-white",
] as const;
