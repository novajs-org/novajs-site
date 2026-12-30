"use client";

import { useEffect, useRef } from "react";

const NIGHT = "#0a1a3a";

/** The night breaks into squares over the sunrise, and more of them fall away as the page scrolls. */
export function Dissolve() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const block = canvas.parentElement!;
    const paint = canvas.getContext("2d");
    if (!paint) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let drawn = -1;

    // The same square always gets the same number, so nothing flickers between frames.
    const chance = (x: number, y: number) => {
      const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return n - Math.floor(n);
    };

    const draw = () => {
      frame = 0;
      const box = block.getBoundingClientRect();
      const p = still ? 0.45 : Math.min(1, Math.max(0, (innerHeight - box.top) / (innerHeight + box.height * 0.4)));
      if (Math.abs(p - drawn) < 0.004 && canvas.width) return;
      drawn = p;
      const ratio = Math.min(devicePixelRatio, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (canvas.width !== Math.round(width * ratio)) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
      }
      const cell = Math.min(30, Math.max(17, width / 54));
      const columns = Math.ceil(width / cell);
      const rows = Math.ceil(height / cell);
      paint.setTransform(ratio, 0, 0, ratio, 0, 0);
      paint.clearRect(0, 0, width, height);
      paint.fillStyle = NIGHT;
      for (let row = 0; row < rows; row++) {
        const down = row / rows;
        const cut = Math.min(down * 1.25 - 0.2 + (p - 0.3) * 0.75, (down - 0.05) * 9);
        for (let column = 0; column < columns; column++) {
          const left = chance(column, row) - cut;
          if (left <= 0) continue;
          paint.globalAlpha = left > 0.14 ? 1 : 0.5;
          paint.fillRect(column * cell, row * cell, cell + 0.5, cell + 0.5);
        }
      }
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    block.setAttribute("data-dissolve", "");
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        addEventListener("scroll", ask, { passive: true });
        ask();
      } else removeEventListener("scroll", ask);
    });
    seen.observe(block);
    const resize = () => {
      drawn = -1;
      ask();
    };
    addEventListener("resize", resize);
    return () => {
      seen.disconnect();
      removeEventListener("scroll", ask);
      removeEventListener("resize", resize);
      cancelAnimationFrame(frame);
      block.removeAttribute("data-dissolve");
    };
  }, []);

  return <canvas ref={ref} className="dissolve" aria-hidden="true" />;
}
