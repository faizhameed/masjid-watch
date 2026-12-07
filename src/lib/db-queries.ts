import countryCodes from "@/data/country-codes.json";
import { query } from "@/lib/db";
import type {
  HeritageStory,
  MasjidComment,
  MasjidRecord,
  PulseReport,
  RecordStatus,
  VoiceRoll,
} from "@/lib/types";

type MasjidRow = {
  id: string;
  slug: string;
  name_en: string;
  name_hi: string;
  city_en: string;
  city_hi: string;
  district_en: string;
  district_hi: string;
  state_en: string;
  state_hi: string;
  state_code: string;
  status: RecordStatus;
  year_built: string | null;
  year_event: string | null;
  summary_en: string;
  summary_hi: string;
  story_en: string;
  story_hi: string;
  history_en: string | null;
  history_hi: string | null;
  issues_en: string | null;
  issues_hi: string | null;
  source_note_en: string | null;
  source_note_hi: string | null;
  image: string | null;
  images: string[] | null;
  maps_url: string | null;
  lat: number | null;
  lng: number | null;
  featured: boolean | null;
  dummy: boolean | null;
  submitted: boolean | null;
  source_url: string | null;
};

type HeritageRow = {
  id: string;
  slug: string;
  title_en: string;
  title_hi: string;
  place_en: string;
  place_hi: string;
  century_en: string | null;
  century_hi: string | null;
  year: string | null;
  excerpt_en: string;
  excerpt_hi: string;
  body_en: string[] | null;
  body_hi: string[] | null;
  image: string | null;
  featured: boolean | null;
  masjid_slug: string | null;
};

type CommentRow = {
  id: string;
  masjid_slug: string;
  author_name: string;
  body: string;
  created_at: string;
};

const VALID_STATUSES = new Set<RecordStatus>([
  "demolished",
  "demolition-underway",
  "notice-issued",
  "at-risk",
  "court-stay",
  "legal-dispute",
  "heritage",
  "protected",
  "active",
]);

export function mapMasjid(row: MasjidRow): MasjidRecord & { sourceUrl: string } {
  return {
    id: row.id,
    slug: row.slug,
    name: { en: row.name_en, hi: row.name_hi },
    city: { en: row.city_en, hi: row.city_hi },
    district: { en: row.district_en, hi: row.district_hi },
    state: { en: row.state_en, hi: row.state_hi },
    stateCode: row.state_code,
    status: row.status,
    yearBuilt: row.year_built || "—",
    yearEvent: row.year_event || "—",
    summary: { en: row.summary_en, hi: row.summary_hi },
    story: { en: row.story_en, hi: row.story_hi },
    history: {
      en: row.history_en || row.story_en,
      hi: row.history_hi || row.story_hi,
    },
    issues: { en: row.issues_en || "", hi: row.issues_hi || "" },
    sourceNote: { en: row.source_note_en || "", hi: row.source_note_hi || "" },
    image: row.image || "/images/courtyard.jpg",
    images: row.images || [],
    mapsUrl: row.maps_url || "",
    lat: row.lat ?? 22.97,
    lng: row.lng ?? 78.65,
    featured: Boolean(row.featured),
    dummy: Boolean(row.dummy),
    submitted: Boolean(row.submitted),
    sourceUrl: row.source_url || "",
  };
}

export function mapHeritage(row: HeritageRow): HeritageStory & { masjidSlug: string | null } {
  return {
    id: row.id,
    slug: row.slug,
    title: { en: row.title_en, hi: row.title_hi },
    place: { en: row.place_en, hi: row.place_hi },
    century: { en: row.century_en || "", hi: row.century_hi || "" },
    year: row.year || "",
    excerpt: { en: row.excerpt_en, hi: row.excerpt_hi },
    body: (row.body_en || []).map((en, i) => ({
      en,
      hi: (row.body_hi || [])[i] || en,
    })),
    image: row.image || "/images/courtyard.jpg",
    featured: Boolean(row.featured),
    masjidSlug: row.masjid_slug,
  };
}

function mapComment(row: CommentRow): MasjidComment {
  return {
    id: row.id,
    slug: row.masjid_slug,
    name: row.author_name,
    body: row.body,
    createdAt: row.created_at,
  };
}

export function slugifyName(value: string): string {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 70);
}

export async function listMasjids(opts?: {
  status?: string | null;
  q?: string | null;
  featured?: boolean;
}) {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (opts?.status && opts.status !== "all") {
    if (!VALID_STATUSES.has(opts.status as RecordStatus)) {
      return [];
    }
    params.push(opts.status);
    clauses.push(`status = $${params.length}`);
  }
  if (opts?.featured) {
    clauses.push("featured = TRUE");
  }
  if (opts?.q) {
    params.push(`%${opts.q}%`);
    const i = params.length;
    clauses.push(
      `(name_en ILIKE $${i} OR name_hi ILIKE $${i} OR city_en ILIKE $${i} OR state_en ILIKE $${i} OR id ILIKE $${i})`
    );
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const { rows } = await query<MasjidRow>(
    `SELECT * FROM masjids ${where}
     ORDER BY submitted DESC, featured DESC, year_event DESC NULLS LAST, name_en ASC`,
    params
  );
  return rows.map(mapMasjid);
}

export async function getMasjidStats() {
  const { rows } = await query<{
    total: number;
    demolished: number;
    atRisk: number;
    stays: number;
    states: number;
  }>(`
    SELECT
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status = 'demolished')::int AS demolished,
      COUNT(*) FILTER (WHERE status IN ('at-risk','notice-issued','demolition-underway','legal-dispute'))::int AS "atRisk",
      COUNT(*) FILTER (WHERE status IN ('court-stay','legal-dispute'))::int AS stays,
      COUNT(DISTINCT state_code)::int AS states
    FROM masjids
  `);
  return rows[0];
}

export async function getMasjidPulse(): Promise<PulseReport[]> {
  const { rows } = await query<{
    id: string;
    name: string;
    city: string;
    state_code: string;
    status: RecordStatus;
  }>(`
    SELECT id, name_en AS name, city_en AS city, state_code, status
    FROM masjids
    WHERE status IN ('demolished','legal-dispute','court-stay','notice-issued','demolition-underway','at-risk')
    ORDER BY
      CASE status
        WHEN 'demolished' THEN 1
        WHEN 'demolition-underway' THEN 2
        WHEN 'legal-dispute' THEN 3
        WHEN 'court-stay' THEN 4
        ELSE 5
      END,
      year_event DESC NULLS LAST
    LIMIT 16
  `);
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    place: `${row.city}, ${row.state_code}`,
    status: row.status,
  }));
}

export async function getMasjidBySlug(slug: string): Promise<MasjidRecord | null> {
  const { rows } = await query<MasjidRow>("SELECT * FROM masjids WHERE slug = $1", [slug]);
  if (!rows[0]) return null;
  const record = mapMasjid(rows[0]);
  const related = await query<MasjidRow>(
    `SELECT * FROM masjids WHERE state_code = $1 AND slug <> $2 ORDER BY featured DESC, name_en LIMIT 3`,
    [rows[0].state_code, rows[0].slug]
  );
  return { ...record, related: related.rows.map(mapMasjid) };
}

export async function createMasjid(body: Record<string, unknown>) {
  const name = String(body.name || "").trim();
  const city = String(body.city || "").trim();
  const state = String(body.state || "").trim();
  const summary = String(body.summary || "").trim();
  const submitterName = String(body.submitterName || "").trim();
  const submitterEmail = String(body.submitterEmail || "").trim();
  const rawStatus = String(body.status || "at-risk");
  const status: RecordStatus = VALID_STATUSES.has(rawStatus as RecordStatus)
    ? (rawStatus as RecordStatus)
    : "at-risk";

  if (!name || !city || !state || !summary || !submitterName || !submitterEmail) {
    return { error: "Missing required fields", status: 400 as const };
  }

  const district = String(body.district || city).trim() || city;
  const yearBuilt = String(body.yearBuilt || "—").trim() || "—";
  const sourceUrl = String(body.sourceUrl || "").trim();

  const count = await query<{ n: number }>(
    "SELECT COUNT(*)::int AS n FROM masjids WHERE submitted = TRUE"
  );
  const id = `MI-S${String((count.rows[0]?.n || 0) + 1).padStart(3, "0")}`;
  const slug = `${slugifyName(name) || "community-masjid"}-${id.toLowerCase()}`;

  const { rows } = await query<MasjidRow>(
    `INSERT INTO masjids (
      id, slug, name_en, name_hi, city_en, city_hi, district_en, district_hi,
      state_en, state_hi, state_code, status, year_built, year_event,
      summary_en, summary_hi, story_en, story_hi, history_en, history_hi,
      issues_en, issues_hi, source_note_en, source_note_hi, image, images,
      maps_url, lat, lng, featured, dummy, submitted, submitter_name, submitter_email, source_url
    ) VALUES (
      $1,$2,$3,$3,$4,$4,$5,$5,
      $6,$6,$7,$8,$9,$10,
      $11,$11,$12,$12,$11,$11,
      $13,$13,$14,$14,$15,ARRAY[$15],
      $19,22.97,78.65,FALSE,FALSE,TRUE,$16,$17,$18
    ) RETURNING *`,
    [
      id,
      slug,
      name,
      city,
      district,
      state,
      state.slice(0, 2).toUpperCase(),
      status,
      yearBuilt,
      String(new Date().getFullYear()),
      summary,
      `${summary}\n\nSubmitted by ${submitterName}. Source: ${sourceUrl || "not provided"}.`,
      "Community submission. Treat as unverified until a source is checked.",
      sourceUrl
        ? `Community submission. Source given: ${sourceUrl}`
        : "Community submission. No source URL given — treat as unverified.",
      "/images/courtyard.jpg",
      submitterName,
      submitterEmail,
      sourceUrl,
      `https://www.google.com/maps/search/${encodeURIComponent(`${name} ${city}`)}`,
    ]
  );

  return { data: mapMasjid(rows[0]), status: 201 as const };
}

export async function listComments(slug: string): Promise<MasjidComment[]> {
  const { rows } = await query<CommentRow>(
    `SELECT id, masjid_slug, author_name, body, created_at
     FROM comments WHERE masjid_slug = $1
     ORDER BY created_at DESC LIMIT 200`,
    [slug]
  );
  return rows.map(mapComment);
}

export async function createComment(
  slug: string,
  input: { name?: unknown; body?: unknown }
) {
  const name = String(input.name || "").trim();
  const body = String(input.body || "").trim();
  if (!name || !body) {
    return { error: "Name and comment are required", status: 400 as const };
  }
  if (name.length > 80 || body.length > 2000) {
    return { error: "Comment is too long", status: 400 as const };
  }

  const exists = await query<{ slug: string }>(
    "SELECT slug FROM masjids WHERE slug = $1",
    [slug]
  );
  if (!exists.rows[0]) {
    return { error: "Not found", status: 404 as const };
  }

  const { rows } = await query<CommentRow>(
    `INSERT INTO comments (masjid_slug, author_name, body)
     VALUES ($1, $2, $3)
     RETURNING id, masjid_slug, author_name, body, created_at`,
    [slug, name, body]
  );
  return { data: mapComment(rows[0]), status: 201 as const };
}

export async function listHeritage() {
  const { rows } = await query<HeritageRow>(
    "SELECT * FROM heritage_stories ORDER BY featured DESC, year ASC"
  );
  return rows.map(mapHeritage);
}

export async function getHeritageBySlug(slug: string) {
  const { rows } = await query<HeritageRow>(
    "SELECT * FROM heritage_stories WHERE slug = $1",
    [slug]
  );
  if (!rows[0]) return null;
  return mapHeritage(rows[0]);
}

export async function getVoices(): Promise<VoiceRoll> {
  const { rows: countries } = await query<{ country: string | null; count: number }>(
    "SELECT COALESCE(to_jsonb(voices)->>'country', 'IN') AS country, COUNT(*)::int AS count FROM voices GROUP BY 1 ORDER BY count DESC, country"
  );
  const recent = await query<{ name: string; country: string | null; created_at: string }>(
    `SELECT name, COALESCE(to_jsonb(voices)->>'country', 'IN') AS country, created_at FROM voices ORDER BY created_at DESC, id DESC LIMIT 5`
  );
  return {
    count: countries.reduce((total, group) => total + group.count, 0),
    countries,
    recent: recent.rows.map((row) => ({
      name: row.name,
      country: row.country,
      createdAt: row.created_at,
    })),
  };
}

export async function createVoice(input: {
  name?: unknown;
  country?: unknown;
  email?: unknown;
  phone?: unknown;
  note?: unknown;
}) {
  const name = String(input.name || "").trim();
  const email = String(input.email || "").trim().toLowerCase();
  const country = typeof input.country === "string" ? input.country.trim().toUpperCase() : "";
  const phone = String(input.phone || "").trim();
  const note = String(input.note || "").trim();

  if (!name || !email) {
    return { error: "Name and email are required", status: 400 as const };
  }
  if (!countryCodes.includes(country)) {
    return { error: "Select a valid country", status: 400 as const };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email", status: 400 as const };
  }
  if (name.length > 80 || note.length > 1000 || phone.length > 24) {
    return { error: "A field is too long", status: 400 as const };
  }

  const insertVoice = () => query<{ id: string; created_at: string }>(
    `INSERT INTO voices (name, email, phone, note, country)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, created_at`,
    [name, email, phone || null, note || null, country]
  );

  try {
    const { rows } = await insertVoice().catch(async (error: unknown) => {
      // An older deployment may still be connected to the schema before country was added.
      if (!(error instanceof Error) || !("code" in error) ||
          error.code !== "42703" || !error.message.includes('column "country"')) {
        throw error;
      }
      await query("ALTER TABLE voices ADD COLUMN IF NOT EXISTS country TEXT");
      return insertVoice();
    });
    const count = await query<{ n: number }>("SELECT COUNT(*)::int AS n FROM voices");
    return {
      data: {
        ok: true,
        id: rows[0].id,
        createdAt: rows[0].created_at,
        count: count.rows[0]?.n || 1,
      },
      status: 201 as const,
    };
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "23505") {
      return { error: "This email is already on the roll", status: 409 as const };
    }
    throw error;
  }
}
