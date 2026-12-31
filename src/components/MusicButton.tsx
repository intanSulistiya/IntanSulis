"use client";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUi } from "@/contexts/UiContext";
import { translations } from "@/locales/translations";

/* Melodi contoh buatan sendiri (WebAudio). Playlist Spotify belum tersambung. */
const MELODY = [523, 659, 784, 880, 784, 659, 587, 698, 880, 1047, 880, 698, 659, 784, 659, 523];

export default function MusicButton() {
  const { language } = useLanguage();
  const ui = translations[language].ui;
  const { toast } = useUi();
  const [playing, setPlaying] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const step = useRef(0);

  useEffect(
    () => () => {
      window.clearInterval(timer.current);
      audio.current?.close();
    },
    [],
  );

  const toggle = () => {
    if (playing) {
      window.clearInterval(timer.current);
      setPlaying(false);
      return;
    }
    try {
      const ctx = (audio.current ??= new AudioContext());
      ctx.resume();
      timer.current = window.setInterval(() => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime;
        osc.type = "triangle";
        osc.frequency.value = MELODY[step.current++ % MELODY.length];
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.6);
      }, 300);
    } catch {
      toast("Audio");
      return;
    }
    setPlaying(true);
    toast(`${ui.musicTitle}. ${ui.musicNote}`);
  };

  return (
    <div className={playing ? "musik main" : "musik"}>
      <button
        type="button"
        className="piring"
        aria-pressed={playing}
        aria-label={playing ? ui.pauseMusic : ui.playMusic}
        onClick={toggle}
      >
        <i />
        <i />
        <i />
        <i />
      </button>
    </div>
  );
}
