"use client";

import { useLayoutEffect } from "react";

/**
 * Runs the page's scroll motion. `data-enter` elements get the class `in` once, when they come on screen.
 * `data-scroll` elements get `--p`, a number from 0 to 1 that follows the scroll while they cross the screen.
 * Nothing is hidden until this has run, so the page reads the same without it.
 */
export function Motion() {
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const enters = [...document.querySelectorAll<HTMLElement>("[data-enter]")];
    const scrolls = [...document.querySelectorAll<HTMLElement>("[data-scroll]")];

    const arrive = (el: HTMLElement) => {
      el.classList.add("in");
      for (const number of el.querySelectorAll<HTMLElement>("[data-count]")) count(number);
    };

    // What is already on screen, or above it, never plays.
    for (const el of enters) if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in");
    root.classList.add("motion");

    const entering = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entering.unobserve(entry.target);
          arrive(entry.target as HTMLElement);
        }
      },
      { rootMargin: "0px 0px -14% 0px" }
    );
    for (const el of enters) if (!el.classList.contains("in")) entering.observe(el);

    const visible = new Set<HTMLElement>();
    const last = new Map<HTMLElement, number>();
    let frame = 0;
    const measure = () => {
      frame = 0;
      for (const el of visible) {
        const span = Number(el.dataset.scroll) || 0.7;
        const p = Math.min(1, Math.max(0, (innerHeight - el.getBoundingClientRect().top) / (innerHeight * span)));
        if (Math.abs(p - (last.get(el) ?? -1)) < 0.002) continue;
        last.set(el, p);
        el.style.setProperty("--p", p.toFixed(3));
      }
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    const crossing = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) visible.add(el);
          else {
            visible.delete(el);
            // Left behind above the screen: it has finished. Still below: it has not started.
            const p = entry.boundingClientRect.top < 0 ? 1 : 0;
            last.set(el, p);
            el.style.setProperty("--p", String(p));
          }
        }
        ask();
      },
      { rootMargin: "10% 0px" }
    );
    for (const el of scrolls) crossing.observe(el);
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);

    // Wheel scrolling glides instead of stepping, so everything tied to the scroll moves evenly. Touch is left alone.
    let glide: { destroy(): void } | undefined;
    let gone = false;
    import("lenis").then(({ default: Lenis }) => {
      if (!gone) glide = new Lenis({ autoRaf: true, anchors: true, lerp: 0.12 });
    });

    return () => {
      entering.disconnect();
      crossing.disconnect();
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      cancelAnimationFrame(frame);
      gone = true;
      glide?.destroy();
      root.classList.remove("motion");
    };
  }, []);

  return null;
}

function count(el: HTMLElement) {
  const to = Number(el.dataset.count);
  const places = (el.dataset.count!.split(".")[1] ?? "").length;
  const start = performance.now();
  const step = (now: number) => {
    // The same time and curve as the line beside it (.lane i in globals.css).
    const t = Math.min(1, (now - start) / (1300 * Math.max(to, 0.2)));
    el.textContent = (to * t).toFixed(places);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
