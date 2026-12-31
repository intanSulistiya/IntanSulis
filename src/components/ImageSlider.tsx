"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useUi } from "@/contexts/UiContext";

const INTERVAL = 4000;

interface Labels {
  gallery: string;
  prevImage: string;
  nextImage: string;
  playSlides: string;
  pauseSlides: string;
}

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" style={flip ? { rotate: "180deg" } : undefined}>
    <path d="M9 5l7 7-7 7" />
  </svg>
);

/**
 * Gambar detail proyek: digeser manual (swipe, panah, titik) dan berganti otomatis.
 * Otomatis berhenti selama disorot, disentuh, atau difokus lewat keyboard.
 */
export default function ImageSlider({ images, title, labels }: { images: string[]; title: string; labels: Labels }) {
  const { paused } = useUi();
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(false);
  const [hover, setHover] = useState(false);
  const [touch, setTouch] = useState(false);
  const [focus, setFocus] = useState(false);
  const count = images.length;

  const calm = () => paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Tidak mulai sendiri kalau animasi dijeda atau perangkat meminta kurangi gerakan.
  useEffect(() => {
    setAuto(!calm());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused]);

  const go = (next: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: ((next + count) % count) * el.clientWidth, behavior: calm() ? "auto" : "smooth" });
  };

  // Bergantung pada `index`, jadi hitungan diulang setiap kali gambar berganti, termasuk geser manual.
  useEffect(() => {
    if (!auto || hover || touch || focus || count < 2) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) go(index + 1);
    }, INTERVAL);
    return () => window.clearTimeout(timer);
  });

  if (count === 1) return <Image className="gambar-detail" src={images[0]} alt={title} width={960} height={540} />;

  return (
    <div
      className="geser"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${labels.gallery}: ${title}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onTouchStart={() => setTouch(true)}
      onTouchEnd={() => setTouch(false)}
      onTouchCancel={() => setTouch(false)}
      onFocus={(e) => setFocus(e.target.matches(":focus-visible"))}
      onBlur={() => setFocus(false)}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        go(index + (e.key === "ArrowRight" ? 1 : -1));
      }}
    >
      <div className="geser-layar">
        <div
          ref={track}
          className="geser-rel"
          onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {images.map((src, i) => (
            <div key={src} role="group" aria-label={`${i + 1} / ${count}`} aria-hidden={i !== index}>
              <Image src={src} alt={`${title} (${i + 1}/${count})`} width={960} height={540} loading="eager" />
            </div>
          ))}
        </div>
        <button type="button" className="geser-panah kiri" aria-label={labels.prevImage} onClick={() => go(index - 1)}>
          <Arrow flip />
        </button>
        <button type="button" className="geser-panah kanan" aria-label={labels.nextImage} onClick={() => go(index + 1)}>
          <Arrow />
        </button>
      </div>
      <div className="geser-bawah">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            className="geser-titik"
            aria-label={`${i + 1} / ${count}`}
            aria-current={i === index}
            onClick={() => go(i)}
          />
        ))}
        <button
          type="button"
          className="geser-jeda"
          aria-label={auto ? labels.pauseSlides : labels.playSlides}
          onClick={() => setAuto(!auto)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={auto ? "M9 6v12M15 6v12" : "M8 5l11 7-11 7z"} />
          </svg>
        </button>
      </div>
    </div>
  );
}
