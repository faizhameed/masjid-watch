export type Lang = "en" | "hi";

export type RecordStatus =
  | "demolished"
  | "demolition-underway"
  | "notice-issued"
  | "at-risk"
  | "court-stay"
  | "legal-dispute"
  | "heritage"
  | "protected"
  | "active";

export type Localized = {
  en: string;
  hi: string;
};

export type MasjidRecord = {
  id: string;
  slug: string;
  name: Localized;
  city: Localized;
  district: Localized;
  state: Localized;
  stateCode: string;
  status: RecordStatus;
  yearBuilt: string;
  yearEvent: string;
  summary: Localized;
  story: Localized;
  sourceNote: Localized;
  history?: Localized;
  issues?: Localized;
  image: string;
  images?: string[];
  mapsUrl?: string;
  lat: number;
  lng: number;
  featured?: boolean;
  dummy?: boolean;
  submitted?: boolean;
  related?: MasjidRecord[];
};

export type HeritageStory = {
  id: string;
  slug: string;
  title: Localized;
  place: Localized;
  century: Localized;
  year: string;
  excerpt: Localized;
  body: Localized[];
  image: string;
  featured?: boolean;
};

export type NewsItem = {
  id: string;
  kind: "dispatch" | "essay";
  title: Localized;
  date: string;
  href: string;
  excerpt: Localized;
};

export type PulseReport = {
  id: string;
  name: string;
  place: string;
  status: RecordStatus;
};

export type MasjidComment = {
  id: string;
  slug: string;
  name: string;
  body: string;
  createdAt: string;
};

export type VoiceRoll = {
  count: number;
  recent: { name: string; country: string | null; createdAt: string }[];
  countries: { country: string | null; count: number }[];
};

export type SubmissionInput = {
  name: string;
  city: string;
  district: string;
  state: string;
  status: RecordStatus;
  yearBuilt: string;
  summary: string;
  sourceUrl: string;
  submitterName: string;
  submitterEmail: string;
};
