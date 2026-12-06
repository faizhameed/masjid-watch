CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN
  CREATE TYPE record_status AS ENUM (
    'demolished',
    'demolition-underway',
    'notice-issued',
    'at-risk',
    'court-stay',
    'legal-dispute',
    'heritage',
    'protected',
    'active'
  );
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS masjids (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  city_en TEXT NOT NULL,
  city_hi TEXT NOT NULL,
  district_en TEXT NOT NULL,
  district_hi TEXT NOT NULL,
  state_en TEXT NOT NULL,
  state_hi TEXT NOT NULL,
  state_code TEXT NOT NULL,
  status record_status NOT NULL,
  year_built TEXT,
  year_event TEXT,
  summary_en TEXT NOT NULL,
  summary_hi TEXT NOT NULL,
  story_en TEXT NOT NULL,
  story_hi TEXT NOT NULL,
  history_en TEXT,
  history_hi TEXT,
  issues_en TEXT,
  issues_hi TEXT,
  source_note_en TEXT,
  source_note_hi TEXT,
  image TEXT,
  images TEXT[] DEFAULT ARRAY[]::TEXT[],
  maps_url TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  featured BOOLEAN DEFAULT FALSE,
  dummy BOOLEAN DEFAULT FALSE,
  submitted BOOLEAN DEFAULT FALSE,
  submitter_name TEXT,
  submitter_email TEXT,
  source_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS heritage_stories (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title_en TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  place_en TEXT NOT NULL,
  place_hi TEXT NOT NULL,
  century_en TEXT,
  century_hi TEXT,
  year TEXT,
  excerpt_en TEXT NOT NULL,
  excerpt_hi TEXT NOT NULL,
  body_en TEXT[] NOT NULL,
  body_hi TEXT[] NOT NULL,
  image TEXT,
  featured BOOLEAN DEFAULT FALSE,
  masjid_slug TEXT REFERENCES masjids(slug) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  masjid_slug TEXT NOT NULL REFERENCES masjids(slug) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS voices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE voices ADD COLUMN IF NOT EXISTS country TEXT;

CREATE INDEX IF NOT EXISTS masjids_status_idx ON masjids(status);
CREATE INDEX IF NOT EXISTS masjids_state_idx ON masjids(state_code);
CREATE INDEX IF NOT EXISTS masjids_featured_idx ON masjids(featured);
CREATE INDEX IF NOT EXISTS comments_slug_idx ON comments(masjid_slug, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS voices_email_idx ON voices (lower(email));
