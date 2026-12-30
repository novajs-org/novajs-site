/** @jsxImportSource @nova_js/web */
import { createSignal, flush, For, onSettled, type Accessor } from "@nova_js/core";
import { render } from "@nova_js/web";
import type { Observatory } from "../scene/observatory";
import { openingView } from "../scene/views";
import { MARK } from "./mark";

const MOST = 2000;
// Moving 2,000 elements at once ran at about 12 frames a second on a slowed-down phone.
const FEWER = 900;
const TILT = (-20 * Math.PI) / 180;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

type Spot = { x: number; y: number };
type Star = {
  sky: Spot;
  logo: Spot;
  skyStyle: string;
  logoStyle: string;
  lit: Accessor<boolean>;
  setLit: (lit: boolean) => void;
  place: Accessor<string>;
  setPlace: (style: string) => void;
  on: boolean;
};

/** A sunflower spiral, flattened and tilted like the ring in the logo. x and y run 0 to 1. */
function galaxy(i: number, count: number) {
  const radius = Math.pow((i + 0.5) / count, 0.6) / 2;
  const angle = i * GOLDEN_ANGLE;
  const flatX = Math.cos(angle) * radius;
  const flatY = Math.sin(angle) * radius * 0.52;
  const near = Math.sin(angle) * radius + 0.5;
  return {
    x: 0.5 + flatX * Math.cos(TILT) - flatY * Math.sin(TILT),
    y: 0.5 + flatX * Math.sin(TILT) + flatY * Math.cos(TILT),
    size: 1.3 + near * 1.7,
    glow: 0.28 + near * 0.55
  };
}

function createStars(count: number, small: boolean): Star[] {
  const bytes = Uint8Array.from(atob(MARK), c => c.charCodeAt(0));
  const mark = Array.from({ length: count }, (_, i) => {
    const at = Math.floor((i * MOST) / count) * 2;
    return { x: bytes[at] / 255, y: bytes[at + 1] / 255 };
  });
  const across = (a: Spot, b: Spot) => a.x + a.y * 0.4 - (b.x + b.y * 0.4);
  mark.sort(across);
  return Array.from({ length: count }, (_, i) => galaxy(i, count))
    .sort(across)
    .map((sky, i) => {
      // Phones have no empty sky, so there the logo takes the place of the headline.
      const [x, y, scale] = small ? [0.47, 0.485, 0.44] : [0.46, 0.52, 0.33];
      const logo = { x: x + (mark[i].x - 0.5) * scale, y: y + (mark[i].y - 0.55) * scale };
      const style = ({ x, y }: Spot, size: number, glow: number) =>
        `--x:${(x * 100).toFixed(2)};--y:${(y * 100).toFixed(2)};--s:${size.toFixed(2)}px;--o:${glow.toFixed(2)}`;
      const skyStyle = style(sky, sky.size, sky.glow);
      const [lit, setLit] = createSignal(false);
      const [place, setPlace] = createSignal(skyStyle);
      return { sky, logo, skyStyle, logoStyle: style(logo, 2.6, 0.95), lit, setLit, place, setPlace, on: false };
    });
}

function Opening(props: { hero: HTMLElement; tally: { components: number } }) {
  props.tally.components++;

  const small = matchMedia("(max-width: 600px)").matches;
  const count = small ? FEWER : MOST;
  const stars = createStars(count, small);
  const [gathered, setGathered] = createSignal(false);
  const [lamps, setLamps] = createSignal(true);
  const [readout, setReadout] = createSignal({ updated: 0, components: 1 });
  let sky!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;
  let flight!: HTMLCanvasElement;
  let nightSky!: HTMLDivElement;
  let nightFade!: HTMLDivElement;
  let night = 0;

  // Set on three elements directly: a CSS variable on the hero would restyle every star on each scroll frame.
  const shade = () => {
    const dim = small ? 0.5 : 0.62;
    nightSky.style.opacity = nightFade.style.opacity = String(night);
    sky.parentElement!.style.opacity = String(small && gathered() ? 1 : dim + (1 - dim) * night);
  };
  let observatory: Observatory | undefined;

  // A star is added here whenever its binding runs again, so the readout is measured.
  const touched = new Set<Star>();
  const isLit = (star: Star) => {
    touched.add(star);
    return star.lit();
  };
  const place = (star: Star) => {
    touched.add(star);
    return star.place();
  };

  const change = (write: () => void) => {
    touched.clear();
    write();
    flush();
    if (touched.size) setReadout({ updated: touched.size, components: props.tally.components });
  };

  const shape = () => (gathered() ? "logo" : "sky");
  const onScreen = (star: Star, box: DOMRect) => ({
    x: box.left + star[shape()].x * box.width,
    y: box.top + star[shape()].y * box.height
  });

  const light = (wanted: Set<Star>) =>
    change(() => {
      for (const star of stars) {
        const on = wanted.has(star);
        if (on !== star.on) {
          star.on = on;
          star.setLit(on);
        }
      }
    });

  /** Turns the dome towards a place on the screen. */
  const aim = (x: number, y: number) => {
    const frame = props.hero.getBoundingClientRect();
    const across = (x - frame.left) / frame.width - 0.67;
    const up = 0.55 - (y - frame.top) / frame.height;
    observatory?.aim(Math.atan2(across, 0.3), 0.35 + Math.min(0.75, Math.hypot(across, 0.2) / (0.35 + Math.max(0, up))));
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  let quietUntil = 0;
  const changeOne = () => {
    clearTimeout(timer);
    const box = sky.getBoundingClientRect();
    const frame = props.hero.getBoundingClientRect();
    const visible = stars.filter(star => {
      const { x, y } = onScreen(star, box);
      return !star.on && x > frame.left + 12 && x < frame.right - 12 && y > frame.top + 80 && y < frame.top + frame.height * 0.42;
    });
    const pick = visible[Math.floor(Math.random() * visible.length)];
    if (!pick) return;
    const { x, y } = onScreen(pick, box);
    aim(x, y);
    light(new Set([pick]));
    timer = setTimeout(() => light(new Set()), 900);
  };

  // NovaJS moves every star once. This canvas draws the way there, which 2,000 CSS transitions can't do smoothly.
  let flying = 0;
  const fly = (from: "sky" | "logo", to: "sky" | "logo") => {
    cancelAnimationFrame(flying);
    const frame = flight.getBoundingClientRect();
    const box = sky.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio, 2);
    flight.width = frame.width * ratio;
    flight.height = frame.height * ratio;
    const paint = flight.getContext("2d")!;
    paint.scale(ratio, ratio);
    paint.fillStyle = "#fff";
    sky.style.visibility = "hidden";
    const start = performance.now();
    const step = (now: number) => {
      const passed = (now - start) / 1000;
      paint.clearRect(0, 0, frame.width, frame.height);
      stars.forEach((star, i) => {
        const t = Math.min(1, Math.max(0, (passed - (i % 23) * 0.014) / 1.2));
        const eased = t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2;
        const x = box.left - frame.left + (star[from].x + (star[to].x - star[from].x) * eased) * box.width;
        const y = box.top - frame.top + (star[from].y + (star[to].y - star[from].y) * eased) * box.height;
        paint.globalAlpha = 0.75;
        paint.fillRect(x - 1.1, y - 1.1, 2.2, 2.2);
      });
      if (passed < 1.55) flying = requestAnimationFrame(step);
      else {
        paint.clearRect(0, 0, frame.width, frame.height);
        sky.style.visibility = "";
      }
    };
    flying = requestAnimationFrame(step);
  };

  const toggleShape = () => {
    const next = !gathered();
    clearTimeout(timer);
    quietUntil = performance.now() + 9000;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) fly(next ? "sky" : "logo", next ? "logo" : "sky");
    props.hero.toggleAttribute("data-gathered", next);
    change(() => {
      setGathered(next);
      for (const star of stars) star.setPlace(next ? star.logoStyle : star.skyStyle);
    });
    shade();
  };

  const toggleLamps = () => {
    const next = !lamps();
    setLamps(next);
    observatory?.setLamps(next);
  };

  onSettled(() => {
    const { hero } = props;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let gone = false;
    let pointer: Spot | undefined;
    let frame = 0;
    let visible = true;

    import("../scene/observatory").then(({ createObservatory }) => {
      if (gone) return;
      try {
        observatory = createObservatory(canvas, {
          time: 0,
          view: openingView,
          onFrame: frames => frames === 1 && hero.setAttribute("data-scene", "live")
        });
        nightAt = -1;
        fall();
      } catch {
        // No WebGL: the still picture behind the canvas stays.
      }
    });

    const follow = () => {
      frame = 0;
      clearTimeout(timer);
      const under = new Set<Star>();
      if (pointer) {
        const box = sky.getBoundingClientRect();
        const reach = Math.min(42, box.width * 0.034);
        const frame = hero.getBoundingClientRect();
        const horizon = frame.top + frame.height * 0.62;
        for (const star of stars) {
          const at = onScreen(star, box);
          if (at.y < horizon && (at.x - pointer.x) ** 2 + (at.y - pointer.y) ** 2 < reach * reach) under.add(star);
        }
        aim(pointer.x, pointer.y);
      }
      light(under);
    };
    const move = (event: PointerEvent) => {
      if ((event.target as Element).closest(".panel")) {
        if (pointer) leave();
        return;
      }
      pointer = { x: event.clientX, y: event.clientY };
      frame ||= requestAnimationFrame(follow);
    };
    const leave = () => {
      pointer = undefined;
      frame ||= requestAnimationFrame(follow);
    };
    const lift = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") leave();
    };

    // Scrolling past the opening screen turns dusk into night.
    const track = hero.parentElement!;
    let nightAt = -1;
    const fall = () => {
      const box = track.getBoundingClientRect();
      night = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
      if (Math.abs(night - nightAt) < 0.004) return;
      nightAt = night;
      shade();
      observatory?.setTime(night * 0.46);
    };

    const watcher = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    watcher.observe(hero);
    const idle = setInterval(() => {
      if (!pointer && visible && performance.now() > quietUntil && !document.hidden && !still.matches) changeOne();
    }, 2600);

    const listening = new AbortController();
    const { signal } = listening;
    addEventListener("scroll", fall, { passive: true, signal });
    hero.addEventListener("pointermove", move, { signal });
    hero.addEventListener("pointerdown", move, { signal });
    hero.addEventListener("pointerup", lift, { signal });
    hero.addEventListener("pointercancel", leave, { signal });
    hero.addEventListener("pointerleave", leave, { signal });

    return () => {
      gone = true;
      listening.abort();
      watcher.disconnect();
      clearInterval(idle);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(flying);
      observatory?.dispose();
    };
  });

  return (
    <>
      <div class="night-sky" ref={nightSky} />
      <div class="stars" aria-hidden="true">
        <div class="stars-box" ref={sky}>
          <For each={stars}>{star => <i style={place(star)} class={{ lit: isLit(star) }} />}</For>
        </div>
        <canvas class="flight" ref={flight} />
      </div>
      <canvas class="land" ref={canvas} aria-hidden="true" />
      <div class="night-fade" ref={nightFade} />
      <div class="panel opening-panel">
        <p class="opening-count">
          <b>{readout().updated.toLocaleString("en")}</b> of {count.toLocaleString("en")} stars updated
        </p>
        <p class="opening-note">
          Each star is a real element. The component ran {readout().components} {readout().components === 1 ? "time" : "times"}.
        </p>
        <div class="buttons">
          <button type="button" onClick={changeOne}>
            Change one
          </button>
          <button type="button" onClick={toggleShape}>
            {gathered() ? "Scatter all" : "Gather all"}
          </button>
          <button type="button" aria-pressed={lamps() ? "true" : "false"} onClick={toggleLamps}>
            {lamps() ? "Lamps on" : "Lamps off"}
          </button>
        </div>
      </div>
    </>
  );
}

export function mount(el: HTMLElement) {
  const tally = { components: 0 };
  return render(() => <Opening hero={el.closest<HTMLElement>("[data-hero]")!} tally={tally} />, el);
}
