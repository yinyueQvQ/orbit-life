"use client";
import { useEffect, useRef, useState } from "react";

type Star = {
  x: number;
  y: number;
  r: number;
  depth: number;
  phase: number;
  speed: number;
  hue: number;
  bright: boolean;
  collected: boolean;
};

const PHRASES = [
  "这颗星替你把今天记住了。",
  "你触到了一束 2026 年的星光。",
  "把它放进你的星图里，今天就有了坐标。",
  "有些小事，也值得被一颗星命名。",
];

function gaussian() {
  let u = 0;
  let v = 0;
  while (!u) u = Math.random();
  while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export default function NightSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const pointer = useRef({ x: 0, y: 0 });
  const raf = useRef(0);
  const shooting = useRef<any[]>([]);
  const rings = useRef<any[]>([]);
  const [note, setNote] = useState("");
  const [count, setCount] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setActive(root.dataset.theme === "night");
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const compact = window.matchMedia("(pointer: coarse)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frameInterval = reducedMotion ? 200 : compact ? 48 : 24;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let last = performance.now();
    let nextShooting = 2200 + Math.random() * 3000;
    const nebula = document.createElement("canvas");

    const makeStars = () => {
      const count = compact ? 270 : Math.min(950, Math.max(380, Math.round((width * height) / 2200)));
      const list: Star[] = [];
      for (let i = 0; i < count; i++) {
        const inBand = Math.random() < 0.74;
        const x = Math.random() * width;
        const center = height * (0.7 - 0.34 * (x / width));
        const y = inBand
          ? center + gaussian() * height * 0.13
          : Math.random() * height;
        const depth = 0.35 + Math.random() * 0.65;
        const bright = Math.random() < 0.12;
        list.push({
          x: Math.max(0, Math.min(width, x)),
          y: Math.max(0, Math.min(height, y)),
          r: (bright ? 1.1 + Math.random() * 1.1 : 0.35 + Math.random() * 0.85) * (0.8 + depth * 0.4),
          depth,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.3,
          hue: Math.random(),
          bright,
          collected: false,
        });
      }
      starsRef.current = list;
      const saved = new Set<string>();
      try {
        const raw = localStorage.getItem("orbit.stars.collected");
        if (raw) for (const k of JSON.parse(raw)) saved.add(String(k));
      } catch {}
      list.forEach((star, i) => {
        if (saved.has(`${Math.round(star.x)}:${Math.round(star.y)}`)) star.collected = true;
      });
      setCount(list.filter((s) => s.collected).length);
    };

    const buildNebula = () => {
      nebula.width = width;
      nebula.height = height;
      const nctx = nebula.getContext("2d");
      if (!nctx) return;
      nctx.fillStyle = "#030711";
      nctx.fillRect(0, 0, width, height);
      const base = nctx.createLinearGradient(0, 0, width, height);
      base.addColorStop(0, "#050d20");
      base.addColorStop(0.38, "#081331");
      base.addColorStop(0.62, "#0a1230");
      base.addColorStop(1, "#030711");
      nctx.fillStyle = base;
      nctx.fillRect(0, 0, width, height);
      const palette = [[58, 88, 200], [112, 92, 210], [210, 166, 206], [250, 215, 200], [38, 70, 166], [88, 126, 208]];
      nctx.globalCompositeOperation = "lighter";
      const bandGlow = nctx.createLinearGradient(0, height, width, 0);
      bandGlow.addColorStop(0, "rgba(18,32,86,0)");
      bandGlow.addColorStop(0.22, "rgba(42,64,170,.15)");
      bandGlow.addColorStop(0.4, "rgba(70,92,218,.26)");
      bandGlow.addColorStop(0.52, "rgba(144,126,236,.24)");
      bandGlow.addColorStop(0.58, "rgba(252,218,205,.16)");
      bandGlow.addColorStop(0.7, "rgba(70,84,190,.16)");
      bandGlow.addColorStop(1, "rgba(8,16,48,0)");
      nctx.fillStyle = bandGlow;
      nctx.fillRect(0, 0, width, height);
      for (let i = 0; i < (compact ? 150 : 450); i++) {
        const t = Math.random();
        const bx = t * width + gaussian() * width * 0.045;
        const by = height * (0.76 - 0.46 * t) + gaussian() * height * 0.14;
        const r = (0.024 + Math.random() * 0.13) * width;
        const c = palette[Math.floor(Math.random() * palette.length)];
        const a = 0.04 + Math.random() * 0.15;
        const glow = nctx.createRadialGradient(bx, by, 0, bx, by, r);
        glow.addColorStop(0, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")");
        glow.addColorStop(0.5, "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a * 0.42 + ")");
        glow.addColorStop(1, "rgba(" + c[0] + "," + c[1] + "," + c[2] + ",0)");
        nctx.fillStyle = glow;
        nctx.beginPath();
        nctx.arc(bx, by, r, 0, Math.PI * 2);
        nctx.fill();
      }
      for (let i = 0; i < (compact ? 24 : 80); i++) {
        const bx = width * (0.56 + gaussian() * 0.07);
        const by = height * (0.4 + gaussian() * 0.08);
        const r = width * (0.025 + Math.random() * 0.09);
        const glow = nctx.createRadialGradient(bx, by, 0, bx, by, r);
        glow.addColorStop(0, "rgba(255,235,220," + (0.05 + Math.random() * 0.1) + ")");
        glow.addColorStop(1, "rgba(255,220,205,0)");
        nctx.fillStyle = glow;
        nctx.beginPath();
        nctx.arc(bx, by, r, 0, Math.PI * 2);
        nctx.fill();
      }
      nctx.globalCompositeOperation = "source-over";
      for (let i = 0; i < (compact ? 24 : 80); i++) {
        const t = Math.random();
        const bx = t * width + gaussian() * width * 0.05;
        const by = height * (0.76 - 0.46 * t) + gaussian() * height * 0.09;
        const r = width * (0.01 + Math.random() * 0.06);
        const dark = nctx.createRadialGradient(bx, by, 0, bx, by, r);
        dark.addColorStop(0, "rgba(2,5,14," + (0.03 + Math.random() * 0.06) + ")");
        dark.addColorStop(1, "rgba(2,5,14,0)");
        nctx.fillStyle = dark;
        nctx.beginPath();
        nctx.arc(bx, by, r, 0, Math.PI * 2);
        nctx.fill();
      }
      const vignette = nctx.createRadialGradient(width * 0.55, height * 0.43, width * 0.05, width * 0.55, height * 0.43, width * 0.82);
      vignette.addColorStop(0, "rgba(1,3,9,0)");
      vignette.addColorStop(1, "rgba(1,3,9,.52)");
      nctx.fillStyle = vignette;
      nctx.fillRect(0, 0, width, height);
    };

    const resize = () => {
      dpr = Math.min(compact ? 1 : 1.5, window.devicePixelRatio || 1);
      if (width === window.innerWidth && height === window.innerHeight) return;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeStars();
      buildNebula();
    };
    resize();
    window.addEventListener("resize", resize);

    const save = () => {
      const keys = starsRef.current
        .filter((s) => s.collected)
        .slice(0, 80)
        .map((s) => `${Math.round(s.x)}:${Math.round(s.y)}`);
      try {
        localStorage.setItem("orbit.stars.collected", JSON.stringify(keys));
      } catch {}
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch" || reducedMotion) return;
      pointer.current.x = (event.clientX / width - 0.5) * 2;
      pointer.current.y = (event.clientY / height - 0.5) * 2;
    };
    const onClick = (event: MouseEvent) => {
      const el = event.target as HTMLElement;
      if (el.closest("button,a,input,textarea,select,[role='button'],.sky-note,.alm-plate,.orbit-dialog-layer")) return;
      const mx = event.clientX;
      const my = event.clientY;
      let best: Star | null = null;
      let distance = 22;
      ctx.globalCompositeOperation = "lighter";
      for (const star of starsRef.current) {
        const dx = star.x + pointer.current.x * 14 * star.depth - mx;
        const dy = star.y + pointer.current.y * 9 * star.depth - my;
        const d = Math.hypot(dx, dy);
        if (d < distance) {
          distance = d;
          best = star;
        }
      }
      if (!best) return;
      best.collected = !best.collected;
      rings.current.push({ x: best.x, y: best.y, born: performance.now() });
      setCount(starsRef.current.filter((s) => s.collected).length);
      setNote(PHRASES[Math.floor(Math.random() * PHRASES.length)]);
      save();
      window.setTimeout(() => setNote(""), 2600);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("click", onClick);

    const drawStar = (star: Star, time: number, x: number, y: number) => {
      const twinkle = 0.48 + 0.52 * (0.5 + 0.5 * Math.sin(time * 0.001 * star.speed + star.phase));
      const alpha = (star.bright ? 0.95 : 0.66) * twinkle;
      const warm = star.hue > 0.86;
      const color = star.collected
        ? "211,164,108"
        : warm
          ? "255,224,190"
          : star.hue > 0.55
            ? "190,211,255"
            : "232,240,255";
      if (star.bright) {
        ctx.shadowBlur = 12;
        ctx.shadowColor = `rgba(${color},.8)`;
      }
      ctx.beginPath();
      ctx.fillStyle = `rgba(${color},${alpha})`;
      ctx.arc(x, y, star.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const frame = (now: number) => {
      raf.current = requestAnimationFrame(frame);
      if (document.hidden || now - last < frameInterval) return;
      const delta = Math.min(frameInterval * 2, now - last);
      last = now;
      ctx.clearRect(0, 0, width, height);
      const px = pointer.current.x;
      const py = pointer.current.y;
      ctx.drawImage(nebula, -10 + px * 5, -10 + py * 3, width + 20, height + 20);

      for (const star of starsRef.current) {
        const drift = Math.sin(now * 0.00002 + star.phase) * 0.8;
        const x = star.x + px * 14 * star.depth + drift;
        const y = star.y + py * 9 * star.depth + Math.cos(now * 0.000015 + star.phase) * 0.5;
        drawStar(star, now, x, y);
      }

      ctx.globalCompositeOperation = "source-over";
      for (const ring of rings.current) {
        const age = (now - ring.born) / 900;
        if (age > 1) continue;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(211,164,108,${(1 - age) * 0.65})`;
        ctx.lineWidth = 1;
        ctx.arc(ring.x, ring.y, 4 + age * 26, 0, Math.PI * 2);
        ctx.stroke();
      }
      rings.current = rings.current.filter((r) => now - r.born < 900);

      nextShooting -= delta;
      if (!reducedMotion && nextShooting <= 0 && shooting.current.length < 2) {
        const fromLeft = Math.random() > 0.3;
        shooting.current.push({
          x: fromLeft ? width * (0.08 + Math.random() * 0.3) : width * (0.7 + Math.random() * 0.2),
          y: height * (0.08 + Math.random() * 0.35),
          vx: fromLeft ? 520 + Math.random() * 260 : -(520 + Math.random() * 260),
          vy: 190 + Math.random() * 140,
          born: now,
          life: 900 + Math.random() * 500,
        });
        nextShooting = 5000 + Math.random() * 7000;
      }
      for (const s of shooting.current) {
        const age = now - s.born;
        if (age > s.life) continue;
        const p = age / s.life;
        const x = s.x + s.vx * p;
        const y = s.y + s.vy * p;
        const trail = ctx.createLinearGradient(x, y, x - s.vx * 0.14, y - s.vy * 0.14);
        trail.addColorStop(0, `rgba(235,242,255,${0.9 * (1 - p)})`);
        trail.addColorStop(1, "rgba(160,190,255,0)");
        ctx.strokeStyle = trail;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - s.vx * 0.14, y - s.vy * 0.14);
        ctx.stroke();
      }
      shooting.current = shooting.current.filter((s) => now - s.born < s.life);
    };
    raf.current = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("click", onClick);
    };
  }, [active]);

  return (
    <div className="night-sky" aria-hidden="true">
      <canvas ref={canvasRef} />
      {note && <div className="sky-note">✦ {note}</div>}
      {count > 0 && <div className="sky-count">已收藏 {count} 颗星</div>}
    </div>
  );
}
