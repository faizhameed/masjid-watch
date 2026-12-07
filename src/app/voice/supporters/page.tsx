import Link from "next/link";
import { query } from "@/lib/db";

export const metadata = {
  title: "Voice supporters",
};

export const dynamic = "force-dynamic";

const pageSize = 50;
const regions = new Intl.DisplayNames(["en"], { type: "region" });

async function getSupporters(requestedPage: number) {
  const { rows: totals } = await query<{ count: number }>("SELECT COUNT(*)::int AS count FROM voices");
  const total = totals[0].count;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(requestedPage, pages);
  const { rows } = await query<{ name: string; country: string | null }>(
    `SELECT name, COALESCE(to_jsonb(voices)->>'country', 'IN') AS country
     FROM voices
     ORDER BY created_at DESC, id DESC
     LIMIT $1 OFFSET $2`,
    [pageSize, (page - 1) * pageSize],
  );
  return { rows, total, page, pages };
}

export default async function VoiceSupportersPage({ searchParams }: PageProps<"/voice/supporters">) {
  const { page: rawPage } = await searchParams;
  const value = typeof rawPage === "string" && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const requestedPage = Number.isSafeInteger(value) && value > 0 ? value : 1;
  const supporters = await getSupporters(requestedPage).catch((error: unknown) => {
    console.error("Could not load voice supporters:", error);
    return null;
  });

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <Link href="/voice" className="text-sm font-semibold text-tile underline underline-offset-4">
        Back to Raise your voice
      </Link>
      <h1 className="mt-4 font-display text-4xl text-ink sm:text-5xl">Voice supporters</h1>
      {!supporters ? (
        <p className="mt-5 text-ink-muted">The supporters list is temporarily unavailable. Please try again shortly.</p>
      ) : (
        <>
          <p className="mt-4 text-ink-muted">{supporters.total.toLocaleString("en")} registered</p>
          {supporters.rows.length > 0 ? (
            <table className="mt-6 w-full table-fixed border border-rule bg-paper text-left text-sm">
              <thead className="bg-paper-soft">
                <tr>
                  <th scope="col" className="w-3/5 px-3 py-3 sm:px-5">Name</th>
                  <th scope="col" className="px-3 py-3 sm:px-5">Country</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {supporters.rows.map(({ name, country }, index) => (
                  <tr key={index}>
                    <td className="break-words px-3 py-3 font-medium sm:px-5">{name}</td>
                    <td className="break-words px-3 py-3 text-ink-muted sm:px-5">
                      {country ? regions.of(country) : "Country not recorded"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="mt-4 text-ink-muted">The roll is empty.</p>
          )}
          {supporters.pages > 1 && (
            <nav aria-label="Supporter list pages" className="mt-6 flex flex-wrap items-center gap-4 text-sm">
              {supporters.page > 1 && (
                <Link href={`?page=${supporters.page - 1}`} className="font-semibold text-tile underline">
                  Previous
                </Link>
              )}
              <span>Page {supporters.page} of {supporters.pages}</span>
              {supporters.page < supporters.pages && (
                <Link href={`?page=${supporters.page + 1}`} className="font-semibold text-tile underline">
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </section>
  );
}
