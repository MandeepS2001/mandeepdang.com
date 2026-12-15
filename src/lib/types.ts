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

export type JournalPost = {
  slug: string;
  title: string;
  date: string;
  tag: string;
  excerpt: string;
  body: string;
  emoji: string;
};

/** @deprecated Use feedPosts */
export type Photo = {
  caption: string;
  emoji: string;
  color: string;
  image?: string;
};

export type FeedPostType = "photo" | "meme" | "blog";

export type JournalProfile = {
  username: string;
  displayName: string;
  bio: string;
  avatarEmoji: string;
  linkText?: string;
};

export type FeedPost = {
  id: string;
  type: FeedPostType;
  caption: string;
  date: string;
  image?: string;
  emoji?: string;
  color?: string;
  location?: string;
  likeCount: number;
  hashtags?: string[];
  slug?: string;
  title?: string;
  body?: string;
};

/** Feed post + server-merged reaction tallies for the journal UI. */
export type FeedPostWithReactions = FeedPost & {
  reactionCounts: Record<string, number>;
};

export const JOURNAL_REACTION_EMOJIS = ["🔥", "❤️", "👏", "😂", "🚀"] as const;
export type JournalReactionEmoji = (typeof JOURNAL_REACTION_EMOJIS)[number];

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
  guestbookTitle: string;
  guestbookSubtitle: string;
  featuredProjectTitle: string;
};

export type HotTake = {
  text: string;
  emoji: string;
};

export type GuestbookEntry = {
  id: string;
  name: string;
  message: string;
  createdAt: string;
  approved: boolean;
  ipHash?: string;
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
  journalPosts: JournalPost[];
  photos: Photo[];
  journalProfile: JournalProfile;
  feedPosts: FeedPost[];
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
