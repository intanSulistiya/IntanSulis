"use client";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUi } from "@/contexts/UiContext";
import { translations } from "@/locales/translations";

const YEARS = 3;
const STACK = ["Laravel", "JavaScript", "Bootstrap", "Tailwind"];

const FACT_ICONS = [
  <path key="0" d="M5 9 4 3l5 3a8 8 0 0 1 6 0l5-3-1 6a7 7 0 0 1 1 4c0 4-4 7-8 7s-8-3-8-7a7 7 0 0 1 1-4zM9 12h.01M15 12h.01M11 15l1 1 1-1" />,
  <g key="1"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M12 3v18M5 9h14M5 15h14" /></g>,
  <path key="2" d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1a3 3 0 0 1 0 6h-2M8 3v3M12 3v3" />,
  <g key="3"><path d="M3 20h18M4 20V11l16 3v6M4 11l10-5 6 8" /><circle cx="12" cy="5" r="2" /></g>,
];
const SERVICE_ICONS = [
  <path key="0" d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14" />,
  <path key="1" d="M12 3a9 9 0 1 0 0 18c2 0 1-3 3-3h2a4 4 0 0 0 4-4c0-6-4-11-9-11zM7 11h.01M10 7h.01M15 7h.01" />,
  <g key="2"><rect x="7" y="2" width="10" height="20" rx="2" /><path d="M11 18h2" /></g>,
  <path key="3" d="M13 2 4 14h6l-1 8 9-12h-6z" />,
];

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

/** Kalimat dipecah per kata supaya bisa menyala mengikuti gulir. */
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((part, i) =>
        part.trim() ? (
          <span key={i} className="w">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

function Years() {
  const { paused } = useUi();
  const [value, setValue] = useState(YEARS);
  const ref = useRef<HTMLElement>(null);
  const done = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || paused || done.current) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || done.current) return;
      done.current = true;
      const start = performance.now();
      const count = (now: number) => {
        const p = Math.max(0, Math.min(1, (now - start) / 900));
        setValue(Math.round(YEARS * p));
        if (p < 1) frame = requestAnimationFrame(count);
      };
      frame = requestAnimationFrame(count);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [paused]);

  return <b ref={ref}>{value}</b>;
}

export default function AboutSection() {
  const { language } = useLanguage();
  const a = translations[language].about;

  return (
    <section id="about">
      <h2>{a.title}</h2>
      <div className="identitas">
        <p className="angka">
          <Years />
          <span>{a.experience}</span>
        </p>
        <p>
          <strong>Intan Sulistiya</strong>
          <br />
          <span>{a.role}</span>
        </p>
      </div>
      <div id="cerita" key={language}>
        <p>
          <Words text={a.description1} />{" "}
          <b className="sorot"><Words text={a.description2} /></b>
          <Words text={a.description3} />{" "}
          <b className="sorot"><Words text={a.description4} /></b>{" "}
          <Words text={a.description5} />
        </p>
        <p>
          <Words text={a.description6} />{" "}
          <b className="sorot"><i><Words text={a.description7} /></i></b>{" "}
          <Words text={a.description8} />
        </p>
        <p>
          <Words text={a.description9} />{" "}
          <b className="sorot"><Words text={a.description10} /></b>
        </p>
      </div>

      <div className="pita" aria-label={STACK.join(", ")}>
        <div aria-hidden="true">
          {Array.from({ length: 6 }, () => STACK)
            .flat()
            .map((name, i) => (
              <span key={i}>{name}</span>
            ))}
        </div>
      </div>

      <h3>{a.funFacts}</h3>
      <div className="fakta">
        {a.funFactsItems.map((item, i) => (
          <article key={i} className="sorotan miring">
            <Icon>{FACT_ICONS[i]}</Icon>
            <h4>{item.title}</h4>
            <p>{item.desc}</p>
          </article>
        ))}
      </div>

      <h3>{a.services}</h3>
      <ul className="layanan">
        {a.servicesItems.map((item, i) => (
          <li key={i} className="sorotan">
            <Icon>{SERVICE_ICONS[i]}</Icon>
            <div>
              <h4>{item.title}</h4>
              <p>{item.desc}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
