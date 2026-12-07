"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import countryCodes from "@/data/country-codes.json";
import { useLang } from "@/context/LanguageContext";
import { fetchVoices, registerVoice } from "@/lib/api";
import type { VoiceRoll } from "@/lib/types";
import { LuCircleCheck } from "react-icons/lu";

export function VoiceForm() {
  const { lang } = useLang();
  const countryNames = new Intl.DisplayNames([lang], { type: "region" });
  const countryLabel = (code: string | null) =>
    code ? countryNames.of(code) : lang === "en" ? "Country not recorded" : "देश दर्ज नहीं है";
  const countries = countryCodes.map((code) => ({ code, name: countryNames.of(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, lang));
  const [roll, setRoll] = useState<VoiceRoll | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const lastRoll = useRef<VoiceRoll | null>(null);
  const [newVoices, setNewVoices] = useState<VoiceRoll["recent"]>([]);

  const refreshRoll = useCallback(async () => {
    const next = await fetchVoices().catch(() => null);
    const previous = lastRoll.current;
    if (!next || (previous && next.count < previous.count)) return;

    lastRoll.current = next;
    setRoll((current) => current && current.count > next.count ? current : next);

    if (previous && next.count > previous.count) {
      const additions = next.recent.filter((voice) => !previous.recent.some(
        (entry) => entry.name === voice.name && entry.createdAt === voice.createdAt,
      ));
      if (additions.length) setNewVoices(additions);
    }
  }, []);

  useEffect(() => {
    void refreshRoll();
    const poll = window.setInterval(() => {
      if (document.visibilityState === "visible") void refreshRoll();
    }, 10_000);
    return () => window.clearInterval(poll);
  }, [refreshRoll]);

  useEffect(() => {
    if (!newVoices.length) return;
    const dismiss = window.setTimeout(() => setNewVoices([]), 7_000);
    return () => window.clearTimeout(dismiss);
  }, [newVoices]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const country = String(data.get("country") || "");
    const phone = String(data.get("phone") || "").trim();
    const note = String(data.get("note") || "").trim();
    if (!name || !email) {
      setError(lang === "en" ? "Name and email are required." : "नाम और ईमेल आवश्यक हैं।");
      return;
    }
    try {
      const result = await registerVoice({ name, email, country, phone, note });
      setDone(true);
      setRoll((current) => ({
        count: Math.max(current?.count ?? 0, result.count),
        recent: current?.recent ?? [],
        countries: current?.countries ?? [],
      }));
      void refreshRoll();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not register");
    }
  };

  const field = "w-full border border-rule-strong bg-paper px-3 py-3";

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
      <div role="status" className="pointer-events-none fixed bottom-24 right-4 z-40 w-72 max-w-[calc(100vw-2rem)] sm:bottom-6">
        {newVoices.length > 0 && (
          <div className="rounded-sm border border-rule bg-paper p-4 text-ink shadow-lg">
            <p className="text-sm font-semibold">
              {lang === "en" ? "New on the voice roll" : "पंजी में नए नाम"}
            </p>
            <ul className="mt-1 break-words text-sm">
              {newVoices.map((voice) => (
                <li key={`${voice.name}-${voice.createdAt}`}>{voice.name}{voice.country && <> · {countryLabel(voice.country)}</>}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {done ? (
        <div className="border border-rule bg-paper-soft p-8">
          <LuCircleCheck className="h-10 w-10 text-ok" aria-hidden />
          <h2 className="mt-4 font-display text-3xl">
            {lang === "en" ? "Your name is on the roll." : "आपका नाम पंजी पर है।"}
          </h2>
          <p className="mt-3 font-serif text-lg text-ink-muted">
            {lang === "en"
              ? "This is a public count of people who want this archive to stand. We do not publish your email or phone."
              : "यह उन लोगों की सार्वजनिक गिनती है जो इस अभिलेख को खड़ा रखना चाहते हैं। ईमेल या फ़ोन प्रकाशित नहीं होते।"}
          </p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
              {lang === "en" ? "Your name" : "आपका नाम"} *
            </span>
            <input name="name" required maxLength={80} className={`${field} mt-2`} />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
              {lang === "en" ? "Email" : "ईमेल"} *
            </span>
            <input name="email" type="email" required className={`${field} mt-2`} />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
              {lang === "en" ? "Country" : "देश"} *
            </span>
            <select name="country" autoComplete="country" required defaultValue="" className={`${field} mt-2`}>
              <option value="" disabled>{lang === "en" ? "Select your country" : "अपना देश चुनें"}</option>
              {countries.map(({ code, name }) => <option key={code} value={code}>{name}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
              {lang === "en" ? "Phone (optional)" : "फ़ोन (वैकल्पिक)"}
            </span>
            <input name="phone" type="tel" maxLength={24} className={`${field} mt-2`} />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
              {lang === "en" ? "A note, if you wish" : "एक नोट, यदि चाहें"}
            </span>
            <textarea name="note" rows={4} maxLength={1000} className={`${field} mt-2`} />
          </label>
          <p className="text-sm text-ink-muted">
            {lang === "en" ? "Your name and country may appear publicly." : "आपका नाम और देश सार्वजनिक रूप से दिख सकते हैं।"}
          </p>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button
            type="submit"
            className="bg-gold px-6 py-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-ink"
          >
            {lang === "en" ? "Add my voice" : "मेरी आवाज़ जोड़ें"}
          </button>
        </form>
      )}

      <aside className="h-fit border border-rule bg-paper-soft p-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-ink">
          {lang === "en" ? "The roll" : "पंजी"}
        </p>
        <p aria-live="polite" className="mt-2 font-display text-5xl text-tile">{roll?.count ?? "—"}</p>
        <p className="mt-1 text-sm text-ink-muted">
          {lang === "en" ? "voices registered" : "आवाज़ें दर्ज"}
        </p>
        <ul className="mt-6 divide-y divide-rule border-t border-rule">
          {roll?.recent.map((item) => (
            <li key={`${item.name}-${item.createdAt}`} className="py-3">
              <p className="font-medium">{item.name}{item.country && <> · {countryLabel(item.country)}</>}</p>
              <p className="text-[11px] uppercase tracking-[0.14em] text-ink-muted">
                {new Date(item.createdAt).toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
        {!!roll?.countries?.length && (
          <div className="mt-6 border-t border-rule pt-4">
            <h3 className="text-sm font-semibold">{lang === "en" ? "Responses by country" : "देश के अनुसार प्रतिक्रियाएँ"}</h3>
            <dl className="mt-2 divide-y divide-rule text-sm">
              {roll.countries.map(({ country, count }) => (
                <div key={country ?? "unknown"} className="flex justify-between gap-4 py-2">
                  <dt>{countryLabel(country)}</dt>
                  <dd className="tabular-nums">{count}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
        <Link href="/voice/supporters" className="mt-5 inline-flex min-h-11 items-center rounded-sm border border-rule-strong bg-paper px-4 text-sm font-semibold text-tile hover:underline">
          {lang === "en" ? "View all supporters" : "सभी समर्थक देखें"}
        </Link>
      </aside>
    </div>
  );
}
