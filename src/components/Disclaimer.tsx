"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { disclaimer } from "@/data/copy";
import { useLang } from "@/context/LanguageContext";
import { LuArrowUpRight, LuChevronRight } from "react-icons/lu";

export function Disclaimer() {
  const { lang } = useLang();
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/worldwide") return null;

  const copy = disclaimer[lang];

  return (
    <aside className="border-b border-rule bg-paper-soft" aria-label={copy.label}>
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-4 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <div className="flex flex-wrap items-baseline gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-ink">
              {copy.label}
            </p>
            <p className="max-w-3xl font-serif text-[15px] leading-6 text-ink-soft">
              {copy.body}
            </p>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            {copy.chips.map((chip) => (
              <li
                key={chip}
                className="rounded-sm border border-rule-strong px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted"
              >
                {chip}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-3 text-[12px] font-semibold uppercase tracking-[0.14em]">
          <Link href="/about#method" className="inline-flex items-center gap-1 text-ink">
            {copy.method}
            <LuArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
          <Link href="/legal" className="inline-flex items-center gap-1 text-gold-ink">
            {copy.legal}
            <LuChevronRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>
      </div>
    </aside>
  );
}
