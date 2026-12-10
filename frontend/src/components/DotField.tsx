import { useEffect, useRef } from 'react';

const SPACING = 24;
const RADIUS = 115; // cursor influence, px
const PUSH = 5; // max displacement, px
const RIPPLE_SPEED = 0.9; // px per ms
const RIPPLE_WIDTH = 70;
const RIPPLE_LIFE = 1600; // ms

type Ripple = { x: number; y: number; start: number; strength: number };

function readColor(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number);
}

/**
 * A fixed, full-screen field of dots that swell, glow and part around the cursor,
 * with ripples on click. It idles (no animation frames) when nothing is happening.
 */
export function DotField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0, h = 0, dpr = 1;
    let ink = readColor('--ink');
    let leaf = readColor('--leaf');
    const target = { x: -9999, y: -9999 };
    const cursor = { x: -9999, y: -9999 };
    let presence = 0; // 0..1, fades the cursor effect in and out
    let inside = false;
    const ripples: Ripple[] = [];
    let frame = 0;
    let lastActive = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now());
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, w, h);
      const live = ripples.filter((r) => now - r.start < RIPPLE_LIFE);
      ripples.length = 0;
      ripples.push(...live);

      const offset = (SPACING / 2) | 0;
      for (let gy = offset; gy < h + SPACING; gy += SPACING) {
        for (let gx = offset; gx < w + SPACING; gx += SPACING) {
          let x = gx, y = gy, energy = 0;

          if (presence > 0.01) {
            const dx = gx - cursor.x, dy = gy - cursor.y;
            const d = Math.hypot(dx, dy);
            if (d < RADIUS) {
              const t = 1 - d / RADIUS;
              const e = t * t * (3 - 2 * t) * presence; // smoothstep
              energy = Math.max(energy, e);
              const k = (e * PUSH) / (d || 1);
              x += dx * k;
              y += dy * k;
            }
          }

          for (const r of live) {
            const age = now - r.start;
            const ringR = age * RIPPLE_SPEED;
            const d = Math.hypot(gx - r.x, gy - r.y);
            const band = 1 - Math.abs(d - ringR) / RIPPLE_WIDTH;
            if (band > 0) {
              const fade = 1 - age / RIPPLE_LIFE;
              const e = band * band * fade * r.strength;
              energy = Math.max(energy, e);
              const k = (e * 3) / (d || 1);
              x += (gx - r.x) * k;
              y += (gy - r.y) * k;
            }
          }

          const radius = 0.85 + energy * 1.25;
          const a = 0.11 + energy * 0.42;
          const c = energy > 0.02
            ? [0, 1, 2].map((i) => Math.round(ink[i] + (leaf[i] - ink[i]) * Math.min(1, energy * 1.2)))
            : ink;
          ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a})`;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      return live.length > 0;
    };

    const tick = (now: number) => {
      frame = 0;
      cursor.x += (target.x - cursor.x) * 0.18;
      cursor.y += (target.y - cursor.y) * 0.18;
      presence += ((inside ? 1 : 0) - presence) * 0.08;
      const rippling = draw(now);
      const settling = Math.abs(target.x - cursor.x) + Math.abs(target.y - cursor.y) > 0.5 || (presence > 0.01 && presence < 0.99);
      if (rippling || settling || now - lastActive < 400) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      lastActive = performance.now();
      if (!frame && !reduced) frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (!inside) {
        cursor.x = e.clientX;
        cursor.y = e.clientY;
      }
      inside = true;
      target.x = e.clientX;
      target.y = e.clientY;
      wake();
    };
    const onLeave = () => { inside = false; wake(); };
    const onDown = (e: PointerEvent) => {
      ripples.push({ x: e.clientX, y: e.clientY, start: performance.now(), strength: 0.35 });
      wake();
    };
    const onRipple = (e: Event) => {
      const { x, y, strength } = (e as CustomEvent).detail;
      ripples.push({ x, y, start: performance.now(), strength });
      wake();
    };
    const onTheme = () => {
      // Read colors after the theme attribute and any view transition settle.
      requestAnimationFrame(() => {
        ink = readColor('--ink');
        leaf = readColor('--leaf');
        draw(performance.now());
      });
    };
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('trashform:ripple', onRipple);
    window.addEventListener('trashform:theme', onTheme);
    mq.addEventListener('change', onTheme);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('trashform:ripple', onRipple);
      window.removeEventListener('trashform:theme', onTheme);
      mq.removeEventListener('change', onTheme);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10" />;
}
