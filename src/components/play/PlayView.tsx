"use client";
import { useState } from "react";
import Link from "next/link";
import DeskTab from "./DeskTab";
import GameTab from "./GameTab";
import { useLanguage } from "@/contexts/LanguageContext";
import { translations } from "@/locales/translations";

export default function PlayView() {
  const { language } = useLanguage();
  const ui = translations[language].ui;
  const [tab, setTab] = useState<"desk" | "game">("desk");
  const [gameOpened, setGameOpened] = useState(false);

  return (
    <main className="play">
      <div className="play-atas">
        <Link className="kembali" href="/">
          ← {ui.back}
        </Link>
        <div className="tab" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "desk"} data-tab="meja" onClick={() => setTab("desk")}>
            {ui.tabDesk}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "game"}
            data-tab="game"
            onClick={() => {
              setTab("game");
              setGameOpened(true);
            }}
          >
            {ui.tabGame}
          </button>
        </div>
      </div>
      {/* Kedua tab tetap terpasang agar keadaan meja dan skor tidak hilang saat berpindah. */}
      <DeskTab hidden={tab !== "desk"} />
      {gameOpened && <GameTab hidden={tab !== "game"} />}
    </main>
  );
}
