"use client";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useUi } from "@/contexts/UiContext";
import { translations } from "@/locales/translations";
import { createStrawberryGame } from "./strawberryGame";

interface GameState {
  running: boolean;
  score: number;
  time: number;
  result: number | null;
}

export default function GameTab({ hidden }: { hidden: boolean }) {
  const { language } = useLanguage();
  const ui = translations[language].ui;
  const { paused } = useUi();
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<ReturnType<typeof createStrawberryGame> | null>(null);
  const pausedRef = useRef(paused);
  const [state, setState] = useState<GameState>({ running: false, score: 0, time: 30, result: null });

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (!canvas.current) return;
    game.current = createStrawberryGame({
      canvas: canvas.current,
      isPaused: () => pausedRef.current,
      onState: setState,
    });
    return () => {
      game.current?.dispose();
      game.current = null;
    };
  }, []);

  // Berpindah tab menghentikan permainan yang sedang berjalan.
  useEffect(() => {
    if (hidden) game.current?.stop();
    else game.current?.resize();
  }, [hidden]);

  return (
    <div className="game" hidden={hidden}>
      <h2>{ui.gameTitle}</h2>
      <p>{ui.gameHint}</p>
      <div className="arena">
        <canvas ref={canvas} id="game" tabIndex={0} aria-label={ui.gameTitle} />
        <div className="layar" hidden={state.running}>
          <h3>{state.result === null ? ui.ready : ui.scored.replace("{n}", String(state.result))}</h3>
          <div>
            <button type="button" className="tombol isi" id="mulai" onClick={() => game.current?.start()}>
              {state.result === null ? ui.start : ui.again}
            </button>
          </div>
        </div>
      </div>
      <div className="skor">
        <span>
          {ui.score}
          {state.score}
        </span>
        <span id="waktu" className={state.running && state.time <= 5 ? "genting" : undefined}>
          {ui.time}
          {state.time}
        </span>
      </div>
    </div>
  );
}
