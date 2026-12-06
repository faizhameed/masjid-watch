"use client";

import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { nav } from "@/data/copy";
import { useLang } from "@/context/LanguageContext";
import { LuLanguages, LuMenu } from "react-icons/lu";

const links = [
  { href: "/", key: "home" as const },
  { href: "/registry", key: "registry" as const },
  { href: "/india", key: "india" as const },
  { href: "/heritage", key: "heritage" as const },
  { href: "/submit", key: "submit" as const },
  { href: "/voice", key: "voice" as const },
  { href: "/about", key: "about" as const },
];

const worldwideLinks = [
  { href: "/", label: "Home" },
  { href: "#world-heatmap", label: "World map" },
  { href: "#country-ind", label: "India cases" },
  { href: "/heritage", label: "Heritage" },
  { href: "/submit", label: "Report" },
  { href: "#raise-your-voice", label: "Raise your voice" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const { lang, toggle } = useLang();
  const pathname = usePathname();
  const labels = nav[lang];
  const isWorldwide = pathname === "/" || pathname === "/worldwide";

  const menu = useRef<HTMLDetailsElement>(null);
  const [hash, setHash] = useState("");
  const desktopLinks = isWorldwide ? worldwideLinks : links.map(({ href, key }) => ({ href, label: labels[key] }));
  const mobileLinks = [
    { href: "/", label: labels.home, active: isWorldwide && !["#world-heatmap", "#country-ind"].includes(hash) },
    { href: isWorldwide ? "#world-heatmap" : "/#world-heatmap", label: lang === "hi" ? "विश्व मानचित्र" : "World map", active: isWorldwide && hash === "#world-heatmap" },
    { href: isWorldwide ? "#country-ind" : "/india", label: lang === "hi" ? "भारत के मामले" : "India cases", active: pathname === "/india" || (isWorldwide && hash === "#country-ind") },
    { href: "/heritage", label: labels.heritage, active: pathname.startsWith("/heritage") },
  ];
  const menuLinks = [
    ...mobileLinks,
    { href: "/registry", label: labels.registry },
    { href: "/submit", label: lang === "hi" ? "मामला दर्ज करें" : "Report a case" },
    { href: isWorldwide ? "#raise-your-voice" : "/voice", label: lang === "hi" ? "आवाज़ उठाएँ" : "Raise your voice" },
    { href: "/about", label: labels.about },
    { href: "/legal", label: labels.legal },
  ];

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    if (!isWorldwide) {
      const main = document.getElementById("main-content");
      main?.removeAttribute("lang");
      main?.removeAttribute("dir");
    }
  }, [isWorldwide]);

  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-4 sm:py-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-3">
          <Image
            src="/emblem.jpg"
            alt="Masjid Watch emblem"
            width={56}
            height={56}
            className="h-9 w-9 rounded-full border border-tile/50 object-cover sm:h-14 sm:w-14"
            priority
          />
          <span className="leading-none">
            <span className="block font-display text-[15px] tracking-[0.12em] sm:tracking-[0.18em] text-ink sm:text-[24px]">
              MASJID
            </span>
            <span className="block font-display text-[15px] tracking-[0.12em] sm:tracking-[0.18em] text-tile sm:text-[24px]">
              WATCH
            </span>
            <span className="mt-1 hidden font-deva sm:block text-[11px] tracking-wide text-ink-muted">
              मस्जिद वॉच · Est. 2026
            </span>
          </span>
        </Link>

        <nav
          key={isWorldwide ? "worldwide" : "registry"}
          className="hidden items-center gap-1 lg:flex"
          aria-label="Primary"
        >
          {desktopLinks.map(({ href, label }) => {
            const active = href === "/" ? isWorldwide : !href.startsWith("#") && pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`rounded-sm px-2.5 py-2 text-xs font-semibold tracking-wider uppercase ${active ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"}`}
              >
                <span data-watch-copy={isWorldwide || undefined}>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {isWorldwide ? (
            <label className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-paper-soft px-1.5 py-2 text-xs sm:px-3 sm:text-sm font-semibold">
              <LuLanguages className="h-4 w-4 text-gold-ink" aria-hidden />
              <span className="sr-only">Page language / भाषा / اللغة</span>
              <select data-watch-language className="bg-transparent">
                <option value="en" lang="en">English</option>
                <option value="hi" lang="hi">हिन्दी</option>
                <option value="ar" lang="ar">العربية</option>
              </select>
              <Script
                key={pathname}
                src="/watch-language.js"
                strategy="afterInteractive"
                onReady={() => { window.dispatchEvent(new Event("masjid-watch:language-ready")); }}
              />
            </label>
          ) : (
            <button
              type="button"
              onClick={toggle}
              className="inline-flex items-center gap-2 rounded-sm border border-rule-strong bg-paper-soft px-1.5 py-2 text-[12px] sm:px-3 font-semibold uppercase tracking-[0.16em] text-ink"
              aria-label={lang === "en" ? "Switch to Hindi" : "अंग्रेज़ी पर जाएँ"}
            >
              <LuLanguages className="h-4 w-4 text-gold-ink" aria-hidden />
              {lang === "en" ? "English" : "हिन्दी"}
            </button>
          )}
          <details ref={menu} className="relative lg:hidden" onKeyDown={(event) => {
            if (event.key === "Escape" && menu.current?.open) {
              menu.current.open = false;
              menu.current.querySelector("summary")?.focus();
            }
          }}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 rounded-sm border border-rule-strong px-2 text-xs font-semibold [&::-webkit-details-marker]:hidden">
              <LuMenu className="h-4 w-4" aria-hidden />
              <span data-watch-copy={isWorldwide || undefined}>{lang === "hi" ? "मेनू" : "Menu"}</span>
            </summary>
            <nav aria-label="Mobile menu" className="absolute right-0 z-50 mt-2 grid max-h-[65dvh] w-48 overflow-auto rounded-sm border border-rule bg-paper p-1 shadow-lg">
              {menuLinks.map(({ href, label }) => (
                <Link key={href} href={href} onClick={() => { if (menu.current) menu.current.open = false; if (href.startsWith("#")) setHash(href); }}
                  className="rounded-sm px-3 py-2.5 text-sm font-medium text-ink hover:bg-paper-soft">
                  <span data-watch-copy={isWorldwide || undefined}>{label}</span>
                </Link>
              ))}
            </nav>
          </details>
        </div>
        <nav aria-label="Main pages" className="flex w-full min-w-0 items-center gap-1 overflow-x-auto border-t border-rule pt-2 lg:hidden">
          {mobileLinks.map(({ href, label, active }) => (
            <Link key={href} href={href} onClick={() => { if (href.startsWith("#")) setHash(href); }}
              aria-current={active ? (href.startsWith("#") ? "location" : "page") : undefined}
              className={`flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-sm px-2.5 text-xs font-semibold ${active ? "bg-ink text-paper" : "text-ink-muted hover:text-ink"}`}>
              <span data-watch-copy={isWorldwide || undefined}>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
