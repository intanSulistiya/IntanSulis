"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUi } from "@/contexts/UiContext";
import { translations } from "@/locales/translations";
import { EASE, spawnHearts } from "@/lib/effects";

const SOCIALS = [
  { name: "TikTok", href: "https://www.tiktok.com/@intannsulis?_t=ZS-8xWyYOijh28&_r=1" },
  { name: "Instagram", href: "https://instagram.com/Thv.sulis" },
  { name: "GitHub", href: "https://github.com/intansulistiya" },
];

/** Kucing Bubu yang senang saat disentuh. Hiasan, jadi dilewati pembaca layar. */
function Bubu() {
  const { paused } = useUi();
  const [happy, setHappy] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className="apung3d"
      tabIndex={-1}
      aria-hidden="true"
      onClick={(e) => {
        const el = e.currentTarget;
        if (!paused)
          el.querySelector("img")?.animate(
            [{ rotate: "y 0deg", scale: 1 }, { rotate: "y 180deg", scale: 1.3 }, { rotate: "y 360deg", scale: 1 }],
            { duration: 800, easing: EASE },
          );
        const r = el.getBoundingClientRect();
        spawnHearts(r.left + r.width / 2, r.top);
        setHappy(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setHappy(false), 1500);
      }}
    >
      <Image src={`/play/${happy ? "bubuSenang" : "bubuBangun"}.webp`} alt="" width={280} height={280} unoptimized />
    </button>
  );
}

export default function ContactSection() {
  const { language } = useLanguage();
  const c = translations[language].contact;

  return (
    <section id="contact">
      <div>
        <h2>{c.title}</h2>
        <p className="besar">{c.subtitle}</p>
        <h3>{c.collaborate}</h3>
        <p>{c.collaborateDesc}</p>
      </div>
      <div>
        <div className="kontak">
          <a href="mailto:intansulistiyaja@gmail.com">
            <small>{c.email}</small>
            <span>intansulistiyaja@gmail.com</span>
          </a>
          <a href="https://wa.me/6281352556195" target="_blank" rel="noopener noreferrer">
            <small>{c.whatsapp}</small>
            <span>+62 813-5255-6195</span>
          </a>
          <div>
            <small>{c.location}</small>
            <span>Makassar, Indonesia</span>
          </div>
        </div>
        <h3 className="ikuti">{c.followMe}</h3>
        <div className="sosial">
          {SOCIALS.map((s) => (
            <a key={s.name} className="tombol garis magnet" href={s.href} target="_blank" rel="noopener noreferrer">
              {s.name}
            </a>
          ))}
        </div>
      </div>
      <Bubu />
    </section>
  );
}
