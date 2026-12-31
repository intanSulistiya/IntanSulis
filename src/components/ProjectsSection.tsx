"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import ImageSlider from "./ImageSlider";
import { categories, getProjects, Project } from "./const";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUi } from "@/contexts/UiContext";
import { translations } from "@/locales/translations";

/** Gambar asli proyek, kalau sudah ada. Alamat "/api/placeholder/…" di const.tsx bukan gambar. */
const screenshots = (p: Project) =>
  [p.image, ...(p.images ?? [])].filter(
    (src, i, all): src is string => !!src && !src.startsWith("/api/placeholder") && all.indexOf(src) === i,
  );

function Badges({ project, online, offline }: { project: Project; online: string; offline: string }) {
  return (
    <div className="atas">
      <span className="label">{project.category}</span>
      <span className={`label ${project.status}`}>{project.status === "online" ? online : offline}</span>
    </div>
  );
}

export default function ProjectsSection() {
  const { language } = useLanguage();
  const t = translations[language];
  const p = t.projects;
  const { toast } = useUi();
  const [category, setCategory] = useState("All");
  const [all, setAll] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const projects = getProjects(language);
  const matching = category === "All" ? projects : projects.filter((x) => x.category === category);
  const shown = all ? matching : matching.slice(0, 3);
  const detail = projects.find((x) => x.id === detailId);

  useEffect(() => {
    if (detailId !== null && !dialog.current?.open) {
      dialog.current?.showModal();
      // Fokus di dialog, bukan di tombol slider, supaya geser otomatis tidak langsung tertahan.
      dialog.current?.focus();
    }
  }, [detailId]);

  return (
    <>
      <section id="portfolio">
        <h2>{p.title}</h2>
        <p>
          {p.subtitle} <b className="sorot">{p.subtitle2}</b> {p.subtitle3}
        </p>
        <div className="filter">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === category}
              onClick={() => {
                setCategory(c);
                setAll(false);
              }}
            >
              {p.categories[c as keyof typeof p.categories] ?? c}
            </button>
          ))}
        </div>

        <div className="proyek">
          {shown.map((project) => {
            const shot = screenshots(project)[0];
            return (
              <article key={`${category}-${project.id}`} className="kotak sorotan miring">
                <div className="bingkai" aria-hidden="true">
                  <i />
                  {shot ? (
                    <Image src={shot} alt="" width={640} height={360} />
                  ) : (
                    <div>
                      <b>
                        {project.title
                          .split(/\s+/)
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")
                          .toUpperCase()}
                      </b>
                      <small>{t.ui.screenshotSoon}</small>
                    </div>
                  )}
                </div>
                <Badges project={project} online={p.online} offline={p.offline} />
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <ul className="tek">
                  {project.technologies.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>
                <div className="aksi">
                  {project.status === "online" &&
                    project.url &&
                    (project.url === "#" ? (
                      <button type="button" onClick={() => toast(t.ui.noUrl)}>
                        {p.visitWebsite}
                      </button>
                    ) : (
                      <a className="tombol isi" href={project.url} target="_blank" rel="noopener noreferrer">
                        {p.visitWebsite}
                      </a>
                    ))}
                  <button type="button" onClick={() => setDetailId(project.id)}>
                    {p.viewDetails}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {matching.length === 0 && (
          <div className="kosong">
            <h3>{p.noProjects}</h3>
            <p>{p.noProjectsDesc}</p>
          </div>
        )}
        {matching.length > 3 && (
          <div className="lagi">
            <button type="button" className="tombol isi" onClick={() => setAll(!all)}>
              {all ? p.showLess : `${p.showMore} (${matching.length})`}
            </button>
          </div>
        )}
      </section>

    {/* Di luar <section> supaya posisi modal tidak terkena gaya isi section. */}
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-labelledby="judul-detail"
      onClose={() => setDetailId(null)}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
    >
      {detail && (
        <>
          <Badges project={detail} online={p.online} offline={p.offline} />
          <h3 className="judul-detail" id="judul-detail">{detail.title}</h3>
          {screenshots(detail).length > 0 && (
            <ImageSlider key={detail.id} images={screenshots(detail)} title={detail.title} label={t.ui.gallery} />
          )}
          <p>{detail.detailDescription ?? detail.description}</p>
          <h4>{p.technologiesUsed}</h4>
          <ul className="tek">
            {detail.technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
          <form method="dialog">
            <button className="tombol isi">{p.close}</button>
          </form>
        </>
      )}
    </dialog>
    </>
  );
}
