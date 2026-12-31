export const EASE = "cubic-bezier(0.23,1,0.32,1)";

/** Teks "purr…" atau hujan hati yang naik dari titik yang disentuh. */
export function spawnHearts(x: number, y: number, count = 1) {
  for (let i = 0; i < count; i++) {
    window.setTimeout(() => {
      const el = document.createElement("span");
      el.className = "hati";
      el.textContent = count > 1 ? "♥" : "purr…";
      el.style.left = `${x + (i ? (Math.random() - 0.5) * 90 : 0)}px`;
      el.style.top = `${y}px`;
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 950);
    }, i * 70);
  }
}
