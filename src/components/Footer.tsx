"use client";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { translations } from "@/locales/translations";
import { spawnHearts } from "@/lib/effects";

export default function Footer() {
  const { language } = useLanguage();
  if (usePathname() === "/play") return null;

  return (
    <footer>
      Made with{" "}
      <button
        type="button"
        id="cinta"
        aria-label={translations[language].ui.loveLabel}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          spawnHearts(r.left + r.width / 2, r.top - 10, 10);
        }}
      >
        ♥
      </button>
      , lots of <b className="sorot">coffee</b> &amp; a little <b className="sorot">mood swing</b> ☕
    </footer>
  );
}
