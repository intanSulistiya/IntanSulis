"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

const INTERVAL = 4000;
/** Jarak seret mouse (px) sebelum pindah gambar. */
const DRAG = 40;

/**
 * Gambar detail proyek: berganti otomatis, bisa digeser jari atau diseret mouse, tanpa tombol.
 * Berhenti sebentar selama disorot, disentuh, atau difokus lewat keyboard.
 */
export default function ImageSlider({ images, title, label }: { images: string[]; title: string; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const start = useRef<number | null>(null);
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [touch, setTouch] = useState(false);
  const [focus, setFocus] = useState(false);
  const count = images.length;

  const go = (next: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: ((next + count) % count) * el.clientWidth, behavior: "smooth" });
  };

  // Tanpa daftar dependensi: hitungan diulang setiap render, termasuk setelah geser manual.
  useEffect(() => {
    if (hover || touch || focus || count < 2) return;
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
      aria-label={`${label}: ${title}`}
      tabIndex={0}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        start.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={(e) => {
        if (start.current === null) return;
        const moved = e.clientX - start.current;
        start.current = null;
        if (Math.abs(moved) > DRAG) go(index + (moved < 0 ? 1 : -1));
      }}
      onPointerCancel={() => (start.current = null)}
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
      <div
        ref={track}
        className="geser-rel"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {images.map((src, i) => (
          <div key={src} role="group" aria-label={`${i + 1} / ${count}`} aria-hidden={i !== index}>
            <Image src={src} alt={`${title} (${i + 1}/${count})`} width={960} height={540} loading="eager" draggable={false} />
          </div>
        ))}
      </div>
    </div>
  );
}
