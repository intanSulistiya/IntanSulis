"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import BlurText from "./BlurText";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUi } from "@/contexts/UiContext";
import { translations } from "@/locales/translations";

export default function HeroSection() {
  const { language } = useLanguage();
  const t = translations[language];
  const { paused } = useUi();
  const [greeting, setGreeting] = useState(0);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      if (!document.hidden) setGreeting((n) => n + 1);
    }, 2400);
    return () => window.clearInterval(id);
  }, [paused]);

  const greetings = t.hero.rotatingTexts;

  return (
    <section id="home">
      <div className="h-judul">
        <p className="sapa">
          {t.hero.hello}{" "}
          <span id="ganti" key={greeting}>
            {greetings[greeting % greetings.length].trim()}
          </span>
        </p>
        <h1 aria-label="Intan Sulistiya">
          <BlurText key={language} text="Intan Sulistiya" />
        </h1>
      </div>
      <figure className="foto miring" id="foto">
        <Image
          src="/image/intan-hero.webp"
          alt="Intan Sulistiya"
          width={840}
          height={980}
          sizes="(max-width: 599px) 92vw, (max-width: 899px) 42vw, 390px"
          priority
        />
      </figure>
      <div className="h-teks">
        <p className="peran">{t.about.role}</p>
        <p className="ketik">
          <BlurText key={language} text={t.hero.subtitle} delay={250} />
        </p>
        <div className="cta">
          <a className="tombol isi magnet" href="/pdf/CV-Intan-sulistiya.pdf" target="_blank" rel="noopener noreferrer">
            {t.hero.downloadCV}
          </a>
          <Link className="tombol garis magnet" href="#portfolio">
            {t.hero.myWork}
          </Link>
        </div>
      </div>
    </section>
  );
}
