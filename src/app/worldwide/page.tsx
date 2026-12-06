import Image from "next/image";
import { LuActivity, LuChevronLeft, LuChevronRight } from "react-icons/lu";
import { NewsGrid } from "@/components/NewsGrid";
import { HeritagePreview } from "@/components/HeritagePreview";
import { ConditionPanel } from "@/components/ConditionMeter";
import { Faq } from "@/components/Faq";
import { WhatWeDocument } from "@/components/WhatWeDocument";
import { IndiaMasjidDisputes, indiaDisputeCount } from "@/components/IndiaMasjidDisputes";
import { DestructionActorAnalysis } from "@/components/DestructionActorAnalysis";
import { MasjidActionAttribution } from "@/components/MasjidActionAttribution";
import Script from "next/script";
import { MasjidConversions, conversionCountryAnchor } from "@/components/MasjidConversions";
import { masjidConversions } from "@/data/masjid-conversions";
import { MasjidPhotoFigure } from "@/components/MasjidPhotoFigure";
import { getIncidentPhoto } from "@/data/masjid-archive-media";
import type { Metadata } from "next";
import { IndiaMasjidDirectory } from "@/components/IndiaMasjidDirectory";
import worldCountryPaths from "@/data/world-country-paths.json";
import { worldwideIncidents, type WorldwideIncident } from "@/data/worldwide-incidents";

export const metadata: Metadata = {
  title: { absolute: "Masjid Watch" },
  description: "Explore documented mosque destruction, historic conversions, and the India masjid directory.",
};

const heatScale = [
  { label: "No records in this archive", color: "#d2ded7" },
  { label: "1–5 destruction cases or conversion records only", color: "#e9be45" },
  { label: "6 or more destruction cases", color: "#703028" },
];

const dateFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "long",
  timeZone: "UTC",
});

const monthFormatter = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const incidentsByDate = [...worldwideIncidents].sort((a, b) => b.date.localeCompare(a.date));
const incidentsByCountry = Map.groupBy(incidentsByDate, (incident) => incident.countryCode);
const countries = [...incidentsByCountry.entries()].sort(([, a], [, b]) =>
  b.length - a.length || a[0].country.localeCompare(b[0].country),
);

const conversionsByCountry = Map.groupBy(masjidConversions, (entry) => entry.country);

function countryAnchor(code: string) {
  return `country-${code.toLowerCase()}`;
}

function countLabel(count: number) {
  return `${count} ${count === 1 ? "case" : "cases"}`;
}

function incidentDateLabel(incident: WorldwideIncident) {
  const formatter = incident.date.length === 7 ? monthFormatter : dateFormatter;
  return incident.dateLabel ?? (
    incident.date.length === 4 ? incident.date : formatter.format(new Date(incident.date))
  );
}

const incidentCondition: Record<WorldwideIncident["category"], { present: string; loss?: true }> = {
  Demolition: { present: "Demolition documented", loss: true },
  "Partial demolition": { present: "Partial demolition documented" },
  "Destruction in conflict": { present: "Damage or loss documented in conflict" },
  "Destruction by arson": { present: "Arson damage or loss documented" },
  "Fire destruction": { present: "Destruction by fire documented", loss: true },
  "Severe fire damage": { present: "Severe fire damage documented" },
};

function IncidentCard({ incident }: { incident: WorldwideIncident }) {
  const condition = incidentCondition[incident.category];
  return (
    <article id={`incident-${incident.id}`} lang="en" dir="ltr" tabIndex={-1} className="h-full scroll-mt-4 rounded-sm border border-rule bg-paper p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-muted">
        <time dateTime={incident.date}>{incidentDateLabel(incident)}</time>
        <span>{incident.place}</span>
        <span className="rounded-sm border border-rule bg-paper-soft px-2 py-0.5 text-xs font-semibold text-ink">
          {incident.category}
        </span>
      </div>
      <h4 className="mt-3 font-serif text-xl font-semibold">{incident.title}</h4>
      <MasjidPhotoFigure photo={getIncidentPhoto(incident.id)} />
      <p className="mt-2 max-w-3xl font-serif text-ink-muted">{incident.summary}</p>
      <ConditionPanel
        present={condition.present}
        outlook={condition.loss ? "Loss documented" : "Current outlook unverified"}
        level={condition.loss ? 4 : undefined}
      />
      <MasjidActionAttribution attribution={incident.attribution} source={incident.source} />
      {(incident.officialClaim || incident.response) && (
        <dl className="mt-3 grid max-w-3xl gap-3 rounded-sm bg-paper-soft p-3 text-sm text-ink-muted">
          {incident.officialClaim && (
            <div>
              <dt className="font-semibold text-ink">Authorities’ stated claim</dt>
              <dd className="mt-1">{incident.officialClaim}</dd>
            </div>
          )}
          {incident.response && (
            <div>
              <dt className="font-semibold text-ink">Community or court response</dt>
              <dd className="mt-1">{incident.response}</dd>
            </div>
          )}
        </dl>
      )}
      {incident.history && (
        <div className="mt-3 max-w-3xl font-serif text-ink-muted">
          <h5 className="font-semibold text-ink">History</h5>
          <p>{incident.history.text}</p>
          {incident.history.source && (
            <a href={incident.history.source.url} className="text-sm text-tile underline underline-offset-4">
              Historical source · {incident.history.source.label}
            </a>
          )}
        </div>
      )}
      <a href={incident.source.url} className="mt-3 inline-block text-sm font-semibold text-tile underline underline-offset-4">
        {incident.source.label}
      </a>
    </article>
  );
}

function CaseTicker() {
  const recent = incidentsByDate.slice(0, 6);

  return (
    <section data-case-ticker aria-label="Recent documented cases" className="border-y border-rule bg-paper-soft">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center px-4 sm:flex-nowrap">
        <div className="flex shrink-0 items-center gap-3 py-2 pr-4">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-widest text-gold-ink uppercase">
            <LuActivity className="h-4 w-4" aria-hidden="true" />
            <span data-watch-copy>Pulse</span>
          </span>
          <span className="border-l border-rule pl-3">
            <span className="block text-[10px] tracking-wide text-ink-muted uppercase" data-watch-copy>Cases</span>
            <span className="block font-serif text-xl leading-none">{worldwideIncidents.length}</span>
          </span>
        </div>
        <input id="pause-case-ticker" className="case-ticker-pause mr-1.5 accent-tile" type="checkbox" />
        <label htmlFor="pause-case-ticker" className="mr-3 cursor-pointer text-xs text-ink" data-watch-copy>Pause</label>
        <div className="case-ticker-window min-w-0 basis-full overflow-hidden border-t border-rule sm:basis-auto sm:flex-1 sm:border-t-0 sm:border-l">
          <div dir="ltr" className="case-ticker-track flex w-max">
            {[false, true].map((repeat) => (
              <ul key={String(repeat)} aria-hidden={repeat || undefined} className={`flex shrink-0 ${repeat ? "case-ticker-repeat" : ""}`}>
                {recent.map((incident) => (
                  <li key={incident.id} className="flex shrink-0 border-r border-rule">
                    <a href={`#incident-${incident.id}`} tabIndex={repeat ? -1 : undefined} className="flex items-center gap-3 px-4 py-2 text-sm hover:underline">
                      <span className="flex flex-col whitespace-nowrap">
                        <span className="font-semibold">{incident.title}</span>
                        <span className="text-xs text-ink-muted">{incident.place} · {incident.country}</span>
                      </span>
                      <span className={`rounded-sm px-2 py-1 text-[10px] font-semibold tracking-wide whitespace-nowrap uppercase ${incidentCondition[incident.category].loss ? "bg-danger text-white" : "bg-gold text-ink"}`}>
                        {incident.category}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const archiveShortcuts = [
  { href: "#world-heatmap", label: "World map" },
  { href: "#country-ind", label: "India cases" },
  { href: "#mosque-conversions", label: "Mosque conversions" },
  { href: "#india-disputes", label: "India threats and disputes" },
  { href: "#ancient-masjids", label: "Heritage" },
  { href: "/submit", label: "Report a mosque case" },
];

function ArchiveTicker() {
  return (
    <section data-archive-ticker aria-label="Archive shortcuts" className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center px-4 sm:flex-nowrap">
        <span data-watch-copy className="shrink-0 py-2 pr-4 text-xs font-semibold tracking-wide text-gold-ink uppercase">Browse the archive</span>
        <input id="pause-archive-ticker" type="checkbox" className="case-ticker-pause mr-1.5 accent-tile" />
        <label htmlFor="pause-archive-ticker" data-watch-copy className="mr-3 cursor-pointer text-xs text-ink">Pause</label>
        <div className="case-ticker-window min-w-0 basis-full overflow-hidden border-t border-rule sm:basis-auto sm:flex-1 sm:border-t-0 sm:border-l">
          <div dir="ltr" className="case-ticker-track flex w-max">
            {[false, true].map((repeat) => (
              <ul key={String(repeat)} aria-hidden={repeat || undefined} className={`flex shrink-0 lg:min-w-[72rem] ${repeat ? "case-ticker-repeat" : ""}`}>
                {archiveShortcuts.map(({ href, label }) => (
                  <li key={href} className="flex shrink-0 grow border-r border-rule">
                    <a href={href} dir="auto" tabIndex={repeat ? -1 : undefined} data-watch-copy className="px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-tile hover:underline">{label}</a>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const heroSlides = [
  {
    id: "babri-masjid",
    title: "Babri Masjid, Ayodhya",
    photo: {
      src: "/images/masjid-archive/babri-masjid-color.jpg",
      caption: "Babri Masjid before demolition",
    },
  },
  ...[
    { id: "karim-mosque", title: "Karim Mosque, Sambhal" },
    { id: "saharanpur-collectorate-mosque", title: "Collectorate mosque, Saharanpur" },
    { id: "madina-masjid-shalimar-bagh", title: "Madina Masjid, Delhi" },
    { id: "alamganj-rangamati-mosque", title: "Rangamati Moti Masjid, Dhubri" },
  ].flatMap((entry) => {
    const photo = getIncidentPhoto(entry.id);
    return photo ? [{ ...entry, photo }] : [];
  }),
];

const heroButtonClass = "pointer-events-auto absolute grid h-11 w-11 place-items-center rounded-full bg-ink/90 text-paper hover:bg-ink";

function HeroSlideshow() {
  return (
    <div data-hero-slideshow aria-label="Documented mosque cases" className="relative overflow-hidden rounded-sm border border-rule-on-ink bg-ink-soft">
      {heroSlides.map((slide, index) => (
        <figure key={slide.id} data-hero-slide hidden={index !== 0}>
          <Image
            src={slide.photo.src}
            alt={slide.photo.caption}
            width={1200}
            height={800}
            sizes="(min-width: 1024px) 42vw, 100vw"
            preload={index === 0}
            className="aspect-[3/2] w-full object-cover"
          />
          <figcaption className="px-3 py-2 text-sm text-paper-edge">
            <a href={`#incident-${slide.id}`} className="underline underline-offset-4">{slide.title}</a>
          </figcaption>
        </figure>
      ))}
      <div data-hero-controls hidden className="pointer-events-none absolute inset-x-0 top-0 aspect-[3/2]">
        <button type="button" data-hero-previous aria-label="Previous case" className={`${heroButtonClass} left-2 top-1/2 -translate-y-1/2`}>
          <LuChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" data-hero-next aria-label="Next case" className={`${heroButtonClass} right-2 top-1/2 -translate-y-1/2`}>
          <LuChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" data-hero-toggle aria-label="Pause slideshow" className={`${heroButtonClass} right-2 bottom-2 text-sm`}>⏸</button>
      </div>
      <Script src="/hero-slideshow.js" strategy="afterInteractive" />
    </div>
  );
}

export default function WorldwidePage() {
  const indiaDestructionCount = incidentsByCountry.get("IND")?.length ?? 0;

  return (
    <>
      <CaseTicker />
      <header data-worldwide-hero className="bg-ink text-paper">
        <div className="relative mx-auto max-w-6xl px-4 py-10 sm:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            <div>
              <p className="ornament text-xs font-semibold tracking-widest text-gold-soft uppercase" data-watch-copy>Civic archive</p>
              <h1 className="mt-4 font-display text-4xl leading-tight sm:text-6xl lg:text-7xl">
                <span data-watch-copy>Masjid Watch</span>{" "}<span className="block text-gold" data-watch-copy>Worldwide</span>
              </h1>
              <p className="mt-5 max-w-xl font-serif text-lg leading-relaxed text-paper-edge" data-watch-copy>
                A record of mosque demolitions, damage, and historical conversions worldwide, alongside documented threats and stories of mosques that still stand in India.
              </p>
              <nav aria-label="Masjid Watch actions" className="mt-6 flex flex-wrap gap-3">
                <a href="#world-heatmap" className="rounded-sm bg-gold px-5 py-3 text-center font-semibold text-ink hover:bg-gold-soft" data-watch-copy>Explore the world map</a>
                <a href="#raise-your-voice" className="rounded-sm border border-rule-on-ink px-5 py-3 text-center font-semibold text-paper hover:underline" data-watch-copy>Raise your voice</a>
                <a href="/submit" className="rounded-sm border border-rule-on-ink px-5 py-3 text-center font-semibold text-paper hover:underline" data-watch-copy>Report a mosque case</a>
              </nav>
            </div>
            <HeroSlideshow />
          </div>
          <dl className="mt-8 grid grid-cols-2 border-t border-rule-on-ink sm:mt-12 sm:grid-cols-4">
            {[
              { label: "Destruction cases", value: worldwideIncidents.length, href: "#world-heatmap" },
              { label: "Countries with cases", value: countries.length, href: "#world-heatmap" },
              { label: "Cases in India", value: indiaDestructionCount, href: "#country-ind" },
              { label: "India threats and disputes", value: indiaDisputeCount, href: "#india-disputes" },
            ].map(({ label, value, href }) => (
              <div key={label} className="border-b border-rule-on-ink px-3 py-4 sm:border-r sm:last:border-r-0">
                <dt className="text-xs font-semibold tracking-wider text-paper-edge uppercase"><a href={href} className="hover:underline" data-watch-copy>{label}</a></dt>
                <dd className="mt-1 font-display text-3xl text-gold sm:text-4xl">{value}</dd>
              </div>
            ))}
          </dl>

          <nav aria-label="More archive sections" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-paper">
            <a href="#mosque-conversions" className="py-1 underline underline-offset-4" data-watch-copy>Mosque conversions</a>
            <a href="#india-directory" className="py-1 underline underline-offset-4" data-watch-copy>India masjid directory</a>
          </nav>
        </div>
      </header>
      <ArchiveTicker />

      <div className="mx-auto max-w-6xl px-4 pb-10 sm:pb-14">
        <figure id="world-heatmap" className="mt-8 scroll-mt-4 overflow-hidden rounded-sm border border-rule bg-paper">
          <div className="px-5 pt-5 sm:px-7">
            <h2 id="map-heading" className="font-display text-2xl" data-watch-copy>World heatmap</h2>
            <p className="mt-2 max-w-3xl text-sm text-ink-muted">
              Hover or focus to see the archive’s destruction and conversion counts. Select a highlighted country to browse its records. Coverage varies by country and period.
            </p>
          </div>
          <div data-country-map className="relative mt-4">
            <svg
              viewBox="0 0 360 142"
              aria-labelledby="map-heading"
              className="block h-auto w-full bg-paper-soft"
            >
              {worldCountryPaths.map(({ code, name, path }) => {
                const incidents = incidentsByCountry.get(code);
                const count = incidents?.length ?? 0;
                const countryName = incidents?.[0].country ?? name;
                const conversions = conversionsByCountry.get(countryName)?.length ?? 0;
                const conversionLabel = conversions
                  ? ` · ${conversions} conversion ${conversions === 1 ? "record" : "records"}`
                  : "";
                const label = `${countryName} · ${count} destruction ${count === 1 ? "case" : "cases"} in the archive${conversionLabel}`;
                const destination = incidents
                  ? countryAnchor(code)
                  : conversions ? conversionCountryAnchor(countryName) : undefined;
                const fill = heatScale[count >= 6 ? 2 : Math.min(count + conversions, 1)].color;
                const shape = (
                  <path
                    d={path}
                    fill={fill}
                    fillRule="evenodd"
                    stroke="var(--paper)"
                    strokeWidth="0.32"
                    className={destination ? "group-hover:stroke-ink group-focus-visible:stroke-ink" : undefined}
                    data-country-label={label}
                    aria-hidden="true"
                  />
                );

                return destination ? (
                  <a
                    key={code}
                    href={`#${destination}`}
                    aria-label={label}
                    className="group"
                  >
                    {shape}
                  </a>
                ) : (
                  <g key={code}>{shape}</g>
                );
              })}
            </svg>
            <div
              data-country-tooltip
              aria-hidden="true"
              hidden
              className="pointer-events-none absolute z-10 max-w-[calc(100%-1rem)] rounded-sm bg-ink px-3 py-2 text-sm font-semibold text-paper shadow-md"
            />
          </div>
          <Script src="/country-map-tooltip.js" strategy="afterInteractive" />
          <figcaption className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs text-ink-muted sm:px-7">
            <ul aria-label="Heatmap legend" className="flex flex-wrap gap-x-4 gap-y-2">
              {heatScale.map(({ label, color }) => (
                <li key={label} className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="h-3 w-3 rounded-sm border border-rule" style={{ backgroundColor: color }} />
                  {label}
                </li>
              ))}
            </ul>
            <a href="https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/" className="underline underline-offset-2">
              Map boundaries by Natural Earth
            </a>
          </figcaption>
        </figure>

        <section aria-labelledby="recent-destruction" className="mt-10">
          <h2 id="recent-destruction" className="font-display text-3xl" data-watch-copy>Latest destruction cases by incident date</h2>
          <ul className="mt-4 grid gap-2">
            {incidentsByDate.slice(0, 6).map((incident) => (
              <li key={incident.id}>
                <a href={`#incident-${incident.id}`} className="font-semibold text-tile underline underline-offset-4">
                  {incident.title}
                </a>
                <span className="ml-2 text-sm text-ink-muted">
                  · {incident.country} · <time dateTime={incident.date}>{incidentDateLabel(incident)}</time>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="country-heading" className="mt-10">
          <h2 id="country-heading" className="font-display text-3xl" data-watch-copy>Destruction cases by country</h2>
          <nav aria-label="Jump to a country" className="mt-4">
            <ul className="flex flex-wrap gap-2">
              {countries.map(([code, incidents]) => (
                <li key={code}>
                  <a
                    href={`#${countryAnchor(code)}`}
                    className="inline-flex items-center gap-2 rounded-sm border border-rule bg-paper px-3 py-2 text-sm hover:border-tile"
                  >
                    {incidents[0].country}
                    <span className="font-semibold text-tile">({incidents.length})</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-7 grid gap-7">
            {countries.map(([code, incidents]) => (
              <section key={code} id={countryAnchor(code)} tabIndex={-1} aria-labelledby={`heading-${code}`} className="scroll-mt-4">
                <h3 id={`heading-${code}`} className="mb-3 flex flex-wrap items-baseline gap-x-3 border-b border-rule pb-2 font-display text-2xl">
                  {incidents[0].country}
                  <span className="font-sans text-xs font-semibold tracking-normal text-ink-muted">{countLabel(incidents.length)}</span>
                </h3>
                <DestructionActorAnalysis incidents={incidents} />
                {code === "IND" && (
                  <a href="#india-directory" className="mb-3 inline-block text-sm font-semibold text-tile underline underline-offset-4">
                    Browse the India masjid directory
                  </a>
                )}
                {code === "PSX" && (
                  <aside aria-labelledby="gaza-mosque-damage" className="mb-3 rounded-sm border border-rule bg-paper-soft p-5">
                    <h4 id="gaza-mosque-damage" className="font-serif text-xl font-semibold">Reported mosque destruction in Gaza</h4>
                    <p className="mt-2 max-w-3xl font-serif text-ink-muted">
                      Gaza’s Ministry of Awqaf reported that Israeli military operations had completely destroyed
                      <strong className="text-ink"> 1,076 mosques</strong> and partially damaged
                      <strong className="text-ink"> 166</strong>, out of 1,275 mosques in the Gaza Strip.
                      Reporting date: November 25, 2026. These figures cover the Gaza Strip. The heatmap total counts the individual cases listed below.
                    </p>
                    <a href="https://alquds.com/en/posts/278358-despite-the-destruction-of-mosques-and-the-targeting-of-scholars-how-has-gaza" className="mt-3 inline-block text-sm font-semibold text-tile underline underline-offset-4">
                      Al-Quds reporting on the ministry figures
                    </a>
                  </aside>
                )}
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {incidents.map((incident) => (
                    <li key={incident.id}><IncidentCard incident={incident} /></li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section id="raise-your-voice" aria-labelledby="raise-voice-heading" data-raise-voice className="mt-8 scroll-mt-4 rounded-sm bg-ink-soft p-5 text-paper sm:p-7">
          <h2 id="raise-voice-heading" className="font-display text-4xl leading-tight sm:text-5xl" data-watch-copy>Raise your voice against mosque destruction in India</h2>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-sm border border-rule bg-paper-soft p-4">
              <dt className="font-semibold text-ink-muted" data-watch-copy>Supporters</dt>
              <dd data-petition-count aria-live="polite" className="mt-1 font-display text-3xl text-tile">—</dd>
            </div>
            <div className="rounded-sm border border-rule bg-paper-soft p-4">
              <dt className="font-semibold text-ink-muted"><a href="#country-ind" className="underline underline-offset-4" data-watch-copy>Documented cases in India</a></dt>
              <dd className="mt-1 font-display text-3xl text-tile">{indiaDestructionCount}</dd>
            </div>
          </dl>
          <p className="mt-4 max-w-3xl text-paper-edge">
            Add your name to the statement of support calling on Indian authorities to protect mosques, investigate their destruction, and ensure due process for affected communities.
          </p>
          <div className="mt-3">
            <form data-petition-form hidden className="max-w-3xl rounded-sm border border-rule bg-paper-soft p-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block font-semibold text-ink">
                  Full name
                  <input name="name" autoComplete="name" required maxLength={80} className="mt-1 block w-full rounded-sm border border-rule bg-paper p-3" />
                </label>
                <label className="block font-semibold text-ink">
                  Email (optional)
                  <input name="email" type="email" autoComplete="email" maxLength={254} className="mt-1 block w-full rounded-sm border border-rule bg-paper p-3" />
                </label>
                <label className="block font-semibold text-ink">
                  Country (required)
                  <input name="country" autoComplete="country-name" required maxLength={80} className="mt-1 block w-full rounded-sm border border-rule bg-paper p-3" />
                </label>
                <label className="block font-semibold text-ink">
                  City (optional)
                  <input name="city" autoComplete="address-level2" maxLength={80} className="mt-1 block w-full rounded-sm border border-rule bg-paper p-3" />
                </label>
              </div>
              <p className="mt-3 text-sm text-ink-muted">Only the supporter count is displayed. Your name, email, country, and city stay private.</p>
              <button type="submit" data-petition-sign className="mt-3 rounded-sm bg-tile px-4 py-2 font-semibold text-paper">Add my name</button>
            </form>
            <a data-petition-fallback href="/voice" className="font-semibold text-tile underline underline-offset-4">Register your voice</a>
            <p data-petition-status role="status" className="mt-2 text-sm text-paper-edge" />
          </div>
          <p className="mt-2 max-w-3xl text-paper-edge">
            Edit this statement and share it with your community or send it to a representative.
          </p>
          <label htmlFor="voice-statement" className="mt-4 block font-semibold text-paper" data-watch-copy>Your statement</label>
          <textarea
            id="voice-statement"
            rows={4}
            maxLength={2000}
            className="mt-2 block w-full max-w-3xl rounded-sm border border-rule bg-paper-soft p-3 text-ink"
            defaultValue="I oppose the demolition and destruction of mosques in India. I urge Indian authorities to protect places of worship, investigate reported demolitions transparently, and ensure due process and meaningful consultation with affected communities."
          />
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" data-voice-copy hidden className="rounded-sm border border-rule bg-paper px-4 py-2 font-semibold text-tile" data-watch-copy>Copy statement</button>
            <button type="button" data-voice-share hidden className="rounded-sm border border-rule bg-paper px-4 py-2 font-semibold text-tile" data-watch-copy>Share statement</button>
            <a href="https://wa.me/" data-voice-social="whatsapp" target="_blank" rel="noopener noreferrer" hidden className="rounded-sm border border-rule bg-paper px-4 py-2 font-semibold text-tile" data-watch-copy>Share on WhatsApp</a>
            <a href="https://x.com/intent/tweet" data-voice-social="x" target="_blank" rel="noopener noreferrer" hidden className="rounded-sm border border-rule bg-paper px-4 py-2 font-semibold text-tile" data-watch-copy>Share on X</a>
            <a href="mailto:?subject=Protect%20mosques%20in%20India" data-voice-email className="rounded-sm border border-rule bg-paper px-4 py-2 font-semibold text-tile" data-watch-copy>Open email draft</a>
          </div>
          <p className="mt-3 text-sm text-paper-edge">Sharing or copying includes a link back to this page.</p>
          <textarea data-voice-copy-fallback aria-label="Statement and link to copy" readOnly hidden rows={4} className="mt-2 w-full max-w-3xl rounded-sm border border-rule bg-paper-soft p-3 text-ink" />
          <p data-voice-status role="status" className="text-sm text-paper-edge" />
        </section>
        <Script src="/raise-voice.js" strategy="afterInteractive" />

        <MasjidConversions />
        <IndiaMasjidDisputes />
        <section id="report-a-case" aria-labelledby="report-heading" className="mt-8 scroll-mt-4 rounded-sm border border-paper-edge bg-paper-soft p-5 sm:p-7">
          <h2 id="report-heading" className="font-display text-4xl leading-tight sm:text-5xl" data-watch-copy>Report a mosque case</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-ink">
            <li data-watch-copy>Include the mosque’s name, locality, city, and state.</li>
            <li data-watch-copy>Describe what happened and when, including any notices or court orders.</li>
            <li data-watch-copy>Provide a link to a photo, news report, or court document if available.</li>
          </ul>
          <a data-report-form href="/submit" className="mt-5 inline-block rounded-sm bg-ink px-5 py-3 font-semibold text-paper hover:bg-ink-soft" data-watch-copy>Open the form</a>
        </section>
        <IndiaMasjidDirectory />
      </div>
      <HeritagePreview />
      <NewsGrid />
      <WhatWeDocument />
      <Faq />
    </>
  );
}
