"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav } from "@/data/copy";
import { useLang } from "@/context/LanguageContext";
import { HiOutlineHome } from "react-icons/hi2";
import { LuBookOpen, LuClipboardPen, LuGlobe, LuLandmark, LuMenu, LuMic, LuScale, LuX } from "react-icons/lu";

export function MobileNav() {
  const { lang } = useLang();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const labels = nav[lang];

  if (pathname === "/" || pathname === "/worldwide") return null;

  const tabs = [
    { href: "/", label: labels.home, icon: HiOutlineHome },
    { href: "/registry", label: labels.registry, icon: LuLandmark },
    { href: "/heritage", label: labels.heritage, icon: LuBookOpen },
    { href: "/submit", label: labels.submit, icon: LuClipboardPen },
  ];

  return (
    <div className="lg:hidden">
      {open ? (
        <div className="fixed inset-x-0 bottom-20 z-40 mx-4 rounded-sm border border-rule bg-paper p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-ink">
              {labels.more}
            </p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close">
              <LuX className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-3 grid gap-2">
            <Link href="/india" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2">
              <LuGlobe className="h-4 w-4 text-gold-ink" aria-hidden />
              {labels.india}
            </Link>
            <Link href="/voice" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2">
              <LuMic className="h-4 w-4 text-gold-ink" aria-hidden />
              {labels.voice}
            </Link>
            <Link href="/about" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2">
              <LuScale className="h-4 w-4 text-gold-ink" aria-hidden />
              {labels.about}
            </Link>
            <Link href="/legal" onClick={() => setOpen(false)} className="flex items-center gap-2 py-2">
              <LuScale className="h-4 w-4 text-gold-ink" aria-hidden />
              {labels.legal}
            </Link>
          </div>
        </div>
      ) : null}

      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t border-rule bg-paper/95 backdrop-blur"
        aria-label="Mobile"
      >
        <ul className="grid grid-cols-5">
          {tabs.map((tab) => {
            const active =
              tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href);
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  className={`flex flex-col items-center gap-1 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                    active ? "text-ink" : "text-ink-muted"
                  }`}
                >
                  <tab.icon className={`h-5 w-5 ${active ? "text-gold-ink" : ""}`} aria-hidden />
                  {tab.label}
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="flex w-full flex-col items-center gap-1 py-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted"
            >
              <LuMenu className="h-5 w-5" aria-hidden />
              {labels.more}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
