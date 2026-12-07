import Link from "next/link";
import countryCodes from "@/data/country-codes.json";
import { query } from "@/lib/db";

export const metadata = {
  title: "Voice supporters",
};

export const dynamic = "force-dynamic";

const previewSize = 3;
const pageSize = 50;
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countryExpression = "to_jsonb(voices)->>'country'";

type SupporterGroup = { country: string | null; count: number; names: string[] };

function countryName(country: string | null) {
  return country ? regions.of(country) ?? country : "Country not recorded";
}

async function getCountryPreviews() {
  const { rows } = await query<SupporterGroup>(
    `WITH ranked AS (
       SELECT name, country,
              ROW_NUMBER() OVER (PARTITION BY country ORDER BY created_at DESC, id DESC) AS position
       FROM (SELECT name, ${countryExpression} AS country, created_at, id FROM voices) AS roll
     )
     SELECT country, COUNT(*)::int AS count,
            ARRAY_AGG(name ORDER BY position) FILTER (WHERE position <= $1) AS names
     FROM ranked
     GROUP BY country
     ORDER BY count DESC, country`,
    [previewSize],
  );
  return { rows, total: rows.reduce((sum, group) => sum + group.count, 0) };
}

async function getCountryPage(country: string | null, requestedPage: number) {
  const { rows: totals } = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM voices WHERE (${countryExpression}) IS NOT DISTINCT FROM $1::text`,
    [country],
  );
  const total = totals[0].count;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const { rows } = await query<{ name: string }>(
    `SELECT name FROM voices
     WHERE (${countryExpression}) IS NOT DISTINCT FROM $1::text
     ORDER BY created_at DESC, id DESC
     LIMIT $2 OFFSET $3`,
    [country, pageSize, (page - 1) * pageSize],
  );
  return { names: rows.map(({ name }) => name), total, page, pages };
}

function NameList({ names }: { names: string[] }) {
  return (
    <ul className="divide-y divide-rule border-t border-rule">
      {names.map((name, index) => (
        <li key={index} className="break-words py-2.5 text-sm text-ink">{name}</li>
      ))}
    </ul>
  );
}

function countryHref(country: string | null, page = 1) {
  return `/voice/supporters?${new URLSearchParams({ country: country ?? "unknown", page: String(page) })}`;
}

export default async function VoiceSupportersPage({ searchParams }: PageProps<"/voice/supporters">) {
  const { country, page: rawPage } = await searchParams;
  const selected = country === "unknown" ? null : typeof country === "string" && countryCodes.includes(country) ? country : undefined;
  const value = typeof rawPage === "string" && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const requestedPage = Number.isSafeInteger(value) && value > 0 ? value : 1;
  const result = await (selected === undefined
    ? getCountryPreviews().then((data) => ({ kind: "overview" as const, ...data }))
    : getCountryPage(selected, requestedPage).then((data) => ({ kind: "country" as const, country: selected, ...data }))
  ).catch((error: unknown) => {
    console.error("Could not load voice supporters:", error);
    return null;
  });

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <Link href={selected === undefined ? "/voice" : "/voice/supporters"} className="inline-flex min-h-11 items-center text-sm font-semibold text-tile underline underline-offset-4">
        {selected === undefined ? "Back to Raise your voice" : "All countries"}
      </Link>
      <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
        {selected === undefined ? "Voice supporters" : countryName(selected)}
      </h1>
      {!result ? (
        <p className="mt-5 text-ink-muted">The supporters list is temporarily unavailable. Please try again shortly.</p>
      ) : (
        <>
          <p className="mt-4 text-ink-muted">{result.total.toLocaleString("en")} registered</p>
          {result.total === 0 ? (
            <p className="mt-4 text-ink-muted">The roll is empty.</p>
          ) : result.kind === "overview" ? (
            <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
              {result.rows.map(({ country, count, names }) => (
                <section key={country ?? "unknown"} className="min-w-0 rounded-sm border border-rule bg-paper p-4 sm:p-5">
                  <h2 className="break-words font-display text-xl text-ink">{countryName(country)}</h2>
                  <p className="mb-3 mt-1 text-sm text-ink-muted">{count.toLocaleString("en")} registered</p>
                  <NameList names={names} />
                  {count > names.length && (
                    <Link href={countryHref(country)} aria-label={`View remaining supporters for ${countryName(country)}`}
                      className="mt-2 inline-flex min-h-11 items-center rounded-sm border border-rule-strong px-3 text-sm font-semibold text-tile hover:underline">
                      View remaining ({(count - names.length).toLocaleString("en")})
                    </Link>
                  )}
                </section>
              ))}
            </div>
          ) : (
            <>
              <div className="mt-6 rounded-sm border border-rule bg-paper p-4 sm:p-5">
                <NameList names={result.names} />
              </div>
              {result.pages > 1 && (
                <nav aria-label="Supporter list pages" className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                  {result.page > 1 && (
                    <Link href={countryHref(result.country, result.page - 1)} className="inline-flex min-h-11 items-center font-semibold text-tile underline">Previous</Link>
                  )}
                  <span>Page {result.page} of {result.pages}</span>
                  {result.page < result.pages && (
                    <Link href={countryHref(result.country, result.page + 1)} className="inline-flex min-h-11 items-center font-semibold text-tile underline">Next</Link>
                  )}
                </nav>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
