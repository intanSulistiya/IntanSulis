/**
 * Gerak halaman porto: muncul saat digulir, kartu miring mengikuti kursor, sorotan,
 * tombol magnet, kata yang menyala saat dibaca, dan Bubu yang mengapung.
 * Bekerja langsung pada DOM; mengembalikan fungsi pembersih.
 */
const REVEAL = "h2, h3, .identitas, .pita, .fakta article, .layanan li, .kotak, .besar, .kontak > *, .sosial a";

export function startPageMotion(root: HTMLElement, paused: boolean): () => void {
  const cleanups: (() => void)[] = [];
  const listen = <K extends keyof WindowEventMap>(type: K, fn: (e: WindowEventMap[K]) => void) => {
    window.addEventListener(type, fn, { passive: true });
    cleanups.push(() => window.removeEventListener(type, fn));
  };

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const narrow = window.matchMedia("(max-width: 899px)");

  /* muncul saat digulir; di layar sentuh kartu di tengah layar ikut menyala */
  const timers: number[] = [];
  const reveal = new IntersectionObserver(
    (entries) => {
      let n = 0;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        reveal.unobserve(el);
        el.style.transitionDelay = `${n++ * 70}ms`;
        el.classList.add("ada");
        timers.push(
          window.setTimeout(() => {
            el.classList.remove("muncul", "ada");
            el.style.transitionDelay = "";
          }, 800 + n * 70),
        );
      });
    },
    { rootMargin: "0px 0px -6% 0px" },
  );
  const centre = window.matchMedia("(hover: none)").matches
    ? new IntersectionObserver(
        (entries) => entries.forEach((e) => e.target.classList.toggle("aktif", e.isIntersecting && !paused)),
        { rootMargin: "-38% 0px -38% 0px" },
      )
    : null;

  const seen = new WeakSet<Element>();
  const watch = () => {
    root.querySelectorAll<HTMLElement>(REVEAL).forEach((el) => {
      if (seen.has(el) || (el.closest(".kotak") && !el.classList.contains("kotak"))) return;
      seen.add(el);
      if (!paused && el.getBoundingClientRect().top > window.innerHeight * 0.9) {
        el.classList.add("muncul");
        reveal.observe(el);
      }
      if (centre && el.classList.contains("sorotan")) centre.observe(el);
    });
  };

  /* kata di bagian cerita menyala mengikuti gulir */
  const words = () => {
    root.querySelectorAll<HTMLElement>("#cerita p").forEach((p) => {
      const list = p.querySelectorAll(".w");
      const top = p.getBoundingClientRect().top;
      const ratio = Math.max(0, Math.min(1, (window.innerHeight * 0.92 - top) / (window.innerHeight * 0.3)));
      const n = Math.ceil(ratio * list.length);
      list.forEach((w, i) => w.classList.toggle("on", i < n));
    });
  };

  /* kemiringan kartu dan posisi Bubu */
  const pointer = { x: 0, y: 0, px: 0, py: 0, card: null as Element | null };
  let frame = 0;
  const update = () => {
    frame = 0;
    const height = window.innerHeight;
    root.querySelectorAll<HTMLElement>(".miring").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -50 || r.top > height + 50) return;
      let rx = 0;
      let ry = el.id === "foto" && !narrow.matches ? -5 : 0;
      if (el === pointer.card) {
        ry = ((pointer.px - r.left) / r.width - 0.5) * 7;
        rx = -((pointer.py - r.top) / r.height - 0.5) * 7;
      }
      el.style.setProperty("--rx", paused ? "0deg" : `${rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", paused ? "0deg" : `${ry.toFixed(2)}deg`);
    });
    root.querySelectorAll<HTMLElement>(".apung3d").forEach((el) => {
      const r = (el.parentElement as HTMLElement).getBoundingClientRect();
      if (r.bottom < 0 || r.top > height) return;
      const depth = 10;
      const still = paused || calm;
      el.style.setProperty("--px", `${(still ? 0 : pointer.x * depth).toFixed(1)}px`);
      el.style.setProperty("--py", `${(still ? 0 : pointer.y * depth * 0.6 + (r.top / height) * depth * 1.6).toFixed(1)}px`);
    });
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  listen("scroll", () => {
    words();
    request();
  });
  listen("resize", request);
  listen("pointermove", (e) => {
    const target = e.target instanceof Element ? e.target : null;
    const spot = target?.closest<HTMLElement>(".sorotan");
    if (spot) {
      const r = spot.getBoundingClientRect();
      spot.style.setProperty("--x", `${e.clientX - r.left}px`);
      spot.style.setProperty("--y", `${e.clientY - r.top}px`);
    }
    if (e.pointerType !== "mouse") return;
    pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    pointer.px = e.clientX;
    pointer.py = e.clientY;
    pointer.card = target?.closest(".miring") ?? null;
    request();
    if (!fine || paused) return;
    root.querySelectorAll<HTMLElement>(".magnet").forEach((m) => {
      const r = m.getBoundingClientRect();
      const dx = e.clientX - r.left - r.width / 2;
      const dy = e.clientY - r.top - r.height / 2;
      const near = Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40;
      m.style.transform = near ? `translate(${dx * 0.18}px, ${dy * 0.25}px)` : "";
    });
  });

  /* kartu baru (ganti filter atau bahasa) ikut dipantau */
  const added = new MutationObserver(() => {
    watch();
    words();
    request();
  });
  added.observe(root, { childList: true, subtree: true });

  watch();
  words();
  request();

  return () => {
    cleanups.forEach((fn) => fn());
    added.disconnect();
    reveal.disconnect();
    centre?.disconnect();
    timers.forEach((t) => window.clearTimeout(t));
    cancelAnimationFrame(frame);
    root.querySelectorAll(".muncul, .ada, .aktif").forEach((el) => el.classList.remove("muncul", "ada", "aktif"));
  };
}
