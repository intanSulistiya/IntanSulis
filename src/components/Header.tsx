"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
import MusicButton from "./MusicButton";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUi } from "@/contexts/UiContext";
import { translations } from "@/locales/translations";

export default function Header() {
  const { language } = useLanguage();
  const t = translations[language];
  const { theme, toggleTheme, paused, togglePaused } = useUi();
  const onPlay = usePathname() === "/play";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent) {
        if (e.key === "Escape") setOpen(false);
      } else if (!(e.target as Element).closest("header")) setOpen(false);
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const links = [
    { href: "/#about", label: t.nav.about },
    { href: "/#portfolio", label: t.nav.portfolio },
    { href: "/#contact", label: t.nav.contact },
  ];

  return (
    <header className={open ? "menu-buka" : undefined}>
      <div className="bar">
        <Link className="logo" href="/" aria-label="Intan Sulistiya">
          <strong>
            i<span>S</span>
          </strong>
          <span className="nama">
            Intan
            <br />
            <em>Sulistiya</em>
          </span>
        </Link>
        <nav id="nav" onClick={(e) => (e.target as Element).closest("a") && setOpen(false)}>
          {links.map((l) => (
            <Link key={l.href} className="tautan" href={l.href}>
              {l.label}
            </Link>
          ))}
          <span className="kontrol">
            <button
              type="button"
              className="tema gerak"
              aria-pressed={!paused}
              aria-label={t.ui.animations}
              onClick={togglePaused}
            >
              <svg className="jeda-ikon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
              <svg className="main-ikon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
            <button
              type="button"
              className="tema"
              aria-pressed={theme === "dark"}
              aria-label={t.ui.darkMode}
              onClick={toggleTheme}
            >
              <svg className="matahari" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
              </svg>
              <svg className="bulan" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" />
              </svg>
            </button>
            <LanguageSwitcher />
          </span>
          <Link className="tombol isi" href="/#contact">
            {t.nav.hireMe}
          </Link>
        </nav>
        <Link className="tombol garis ke-main" href="/play" aria-current={onPlay ? "page" : undefined}>
          {t.ui.play}
        </Link>
        <MusicButton />
        <button
          type="button"
          className="tema"
          id="menu"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen(!open)}
        >
          <span />
        </button>
      </div>
    </header>
  );
}
