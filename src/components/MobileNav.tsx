"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/context/LanguageContext";
import { LuClipboardPen, LuMic } from "react-icons/lu";

export function MobileNav() {
  const { lang } = useLang();
  const pathname = usePathname();
  const isWorldwide = pathname === "/" || pathname === "/worldwide";
  const actions = [
    { href: "/submit", label: lang === "hi" ? "मामला दर्ज करें" : "Report a case", icon: LuClipboardPen },
    { href: isWorldwide ? "#raise-your-voice" : "/voice", label: lang === "hi" ? "आवाज़ उठाएँ" : "Raise your voice", icon: LuMic },
  ];

  return (
    <nav aria-label="Mobile actions" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 divide-x divide-rule border-t border-rule bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
      {actions.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={`flex min-h-12 items-center justify-center gap-2 px-2 py-2 text-center text-xs font-semibold ${active ? "bg-ink text-paper" : "text-ink"}`}>
            <Icon className={`h-4 w-4 shrink-0 ${active ? "" : "text-gold-ink"}`} aria-hidden />
            <span data-watch-copy={isWorldwide || undefined}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
