"use client";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUi } from "@/contexts/UiContext";
import { translations } from "@/locales/translations";
import { spawnHearts } from "@/lib/effects";

type Desk = ReturnType<typeof import("./deskScene").createDeskScene>;
type ObjectKey = keyof (typeof translations)["en"]["ui"]["objects"];
type ReactionKey = keyof (typeof translations)["en"]["ui"]["reactions"];

export default function DeskTab({ hidden }: { hidden: boolean }) {
  const { language } = useLanguage();
  const ui = translations[language].ui;
  const { paused } = useUi();
  const canvas = useRef<HTMLCanvasElement>(null);
  const desk = useRef<Desk | null>(null);
  const pausedRef = useRef(paused);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [angle, setAngle] = useState(0);
  const [color, setColor] = useState<"kayu" | "marun">("kayu");
  const [said, setSaid] = useState<ReactionKey | null>(null);
  const sayTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    let cancelled = false;
    // three.js hanya diunduh saat halaman Play dibuka.
    import("./deskScene")
      .then(({ createDeskScene }) => {
        if (cancelled || !canvas.current) return;
        desk.current = createDeskScene({
          canvas: canvas.current,
          isPaused: () => pausedRef.current,
          isCalm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onSay: (key: ReactionKey) => {
            setSaid(key);
            window.clearTimeout(sayTimer.current);
            sayTimer.current = window.setTimeout(() => setSaid(null), 1600);
          },
          onHearts: spawnHearts,
          onAngle: (deg: number) => setAngle(Math.round(deg)),
        });
        setState("ready");
      })
      .catch((error) => {
        console.warn(error);
        if (!cancelled) setState("failed");
      });
    return () => {
      cancelled = true;
      window.clearTimeout(sayTimer.current);
      desk.current?.dispose();
      desk.current = null;
    };
  }, []);

  return (
    <div className="meja" hidden={hidden}>
      <div className="meja-judul">
        <h2>
          <span>{ui.desk1}</span> <span>{ui.desk2}</span>
        </h2>
        <p>{ui.deskHint}</p>
      </div>
      <div className="layar3d">
        <canvas ref={canvas} id="kanvas" tabIndex={0} aria-label={ui.tabDesk} />
        {state !== "ready" && <p id="muat">{state === "failed" ? ui.deskFailed : ui.deskLoading}</p>}
        <div id="ucap" role="status" className={said ? "on" : undefined}>
          {said ? ui.reactions[said] : ""}
        </div>
      </div>
      <div className="alat">
        <label className="putar">
          <span>{ui.rotateDesk}</span>
          <input
            type="range"
            min={-50}
            max={50}
            value={angle}
            onChange={(e) => {
              const deg = Number(e.target.value);
              setAngle(deg);
              desk.current?.setAngle(deg);
            }}
          />
        </label>
        <div className="warna" role="group">
          {(["kayu", "marun"] as const).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={color === name}
              style={{ "--c": name === "kayu" ? "#b57c4e" : "#a52a2a" } as React.CSSProperties}
              onClick={() => {
                setColor(name);
                desk.current?.setColors(name);
              }}
            >
              <i />
              {name === "kayu" ? ui.woodDesk : ui.maroonDesk}
            </button>
          ))}
        </div>
        <div className="benda">
          {(Object.keys(ui.objects) as ObjectKey[]).map((key) => (
            <button key={key} type="button" onClick={() => desk.current?.act(key)}>
              {ui.objects[key]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
