"use client";
import { useEffect } from "react";
import { useUi } from "@/contexts/UiContext";
import { EASE } from "@/lib/effects";

export default function ClickSpark() {
  const { paused } = useUi();
  useEffect(() => {
    if (paused) return;
    const onClick = (e: MouseEvent) => {
      if (!e.clientX || (e.target as Element).closest("dialog")) return;
      for (let i = 0; i < 8; i++) {
        const spark = document.createElement("i");
        spark.className = "percik";
        spark.style.left = `${e.clientX}px`;
        spark.style.top = `${e.clientY}px`;
        document.body.appendChild(spark);
        const angle = i * 45;
        spark.animate(
          [
            { transform: `rotate(${angle}deg) translateY(-8px) scaleY(1)`, opacity: 1 },
            { transform: `rotate(${angle}deg) translateY(-24px) scaleY(.2)`, opacity: 0 },
          ],
          { duration: 400, easing: EASE },
        ).onfinish = () => spark.remove();
      }
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [paused]);
  return null;
}
