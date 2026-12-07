"use client";

import { useState } from "react";
import { FaFacebookF, FaInstagram, FaTelegram, FaWhatsapp, FaXTwitter } from "react-icons/fa6";

const archiveUrl = "https://www.masjidwatch.com/worldwide";
const url = encodeURIComponent(archiveUrl);
const title = encodeURIComponent("Masjid Watch Worldwide");
const platforms = [
  { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${url}`, Icon: FaFacebookF },
  { label: "X", href: `https://x.com/intent/tweet?url=${url}&text=${title}`, Icon: FaXTwitter },
  { label: "WhatsApp", href: `https://wa.me/?text=${title}%20${url}`, Icon: FaWhatsapp },
  { label: "Telegram", href: `https://t.me/share/url?url=${url}&text=${title}`, Icon: FaTelegram },
];

const controlClass = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-rule-on-ink text-paper hover:bg-paper/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

export function ArchiveShare() {
  const [instagram, setInstagram] = useState<"copied" | "manual" | null>(null);

  async function copyForInstagram() {
    try {
      await navigator.clipboard.writeText(archiveUrl);
      setInstagram("copied");
    } catch {
      setInstagram("manual");
    }
  }

  return (
    <div className="mt-5">
      <nav aria-label="Share the archive" className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold text-paper-edge" data-watch-copy>Share</span>
        {platforms.map(({ label, href, Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer"
            aria-label={`Share on ${label}`} title={label} className={controlClass}>
            <Icon className="h-4 w-4" aria-hidden />
          </a>
        ))}
        <button type="button" onClick={copyForInstagram} aria-label="Copy link for Instagram"
          title="Copy link for Instagram" className={controlClass}>
          <FaInstagram className="h-4 w-4" aria-hidden />
        </button>
      </nav>
      <p role="status" className={instagram ? "mt-2 text-sm text-paper-edge" : "sr-only"}>
        {instagram === "copied" && "Link copied. Paste it in an Instagram message or Story link sticker."}
        {instagram === "manual" && "Copy the archive link below to share it on Instagram."}
      </p>
      {instagram === "manual" && (
        <input aria-label="Archive link" readOnly value={archiveUrl} onFocus={(event) => event.currentTarget.select()}
          className="mt-2 w-full max-w-sm rounded-sm bg-paper p-2 text-sm text-ink" />
      )}
    </div>
  );
}
