/** @jsxImportSource @nova_js/web */
import { createSignal, flush, For, onSettled, type Accessor } from "@nova_js/core";
import { render } from "@nova_js/web";

const COUNT = 2000;
const TILT = (-20 * Math.PI) / 180;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

type Point = {
  x: number;
  y: number;
  style: string;
  lit: Accessor<boolean>;
  setLit: (lit: boolean) => void;
  on: boolean;
};

/** A sunflower spiral, flattened and tilted like the ring in the logo. x and y run 0 to 1. */
function place(i: number) {
  const radius = Math.pow((i + 0.5) / COUNT, 0.6) / 2;
  const angle = i * GOLDEN_ANGLE;
  const flatX = Math.cos(angle) * radius;
  const flatY = Math.sin(angle) * radius * 0.52;
  const near = Math.sin(angle) * radius + 0.5;
  return {
    x: 0.5 + flatX * Math.cos(TILT) - flatY * Math.sin(TILT),
    y: 0.5 + flatX * Math.sin(TILT) + flatY * Math.cos(TILT),
    size: 1.4 + near * 1.8,
    glow: 0.2 + near * 0.5
  };
}

function createPoint(i: number): Point {
  const { x, y, size, glow } = place(i);
  const [lit, setLit] = createSignal(false);
  const style = `left:${(x * 100).toFixed(3)}%;top:${(y * 100).toFixed(3)}%;--s:${size.toFixed(2)}px;--o:${glow.toFixed(2)}`;
  return { x, y, style, lit, setLit, on: false };
}

function Field(props: { hero: HTMLElement; tally: { components: number } }) {
  props.tally.components++;

  const points = Array.from({ length: COUNT }, (_, i) => createPoint(i));
  const [readout, setReadout] = createSignal({ updated: 0, components: 1 });
  let disc!: HTMLDivElement;

  // Counts every time a point's class is worked out again, so the readout is measured.
  let updates = 0;
  const isLit = (point: Point) => {
    updates++;
    return point.lit();
  };

  const show = (wanted: Set<Point>) => {
    updates = 0;
    for (const point of points) {
      const on = wanted.has(point);
      if (on !== point.on) {
        point.on = on;
        point.setLit(on);
      }
    }
    flush();
    if (updates) setReadout({ updated: updates, components: props.tally.components });
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const flareOne = () => {
    clearTimeout(timer);
    const box = disc.getBoundingClientRect();
    const frame = props.hero.getBoundingClientRect();
    const visible = points.filter(p => {
      const x = box.left + p.x * box.width;
      const y = box.top + p.y * box.height;
      return !p.on && x > frame.left + 8 && x < frame.right - 8 && y > frame.top + 80 && y < frame.bottom - 90;
    });
    const pick = visible[Math.floor(Math.random() * visible.length)];
    if (!pick) return;
    show(new Set([pick]));
    timer = setTimeout(() => show(new Set()), 650);
  };

  onSettled(() => {
    const { hero } = props;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: { x: number; y: number } | undefined;
    let frame = 0;
    let onScreen = true;

    const follow = () => {
      frame = 0;
      clearTimeout(timer);
      const under = new Set<Point>();
      if (pointer) {
        const box = disc.getBoundingClientRect();
        const reach = Math.min(40, box.width * 0.032);
        for (const point of points) {
          const dx = box.left + point.x * box.width - pointer.x;
          const dy = box.top + point.y * box.height - pointer.y;
          if (dx * dx + dy * dy < reach * reach) under.add(point);
        }
      }
      show(under);
    };
    const move = (event: PointerEvent) => {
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

    const watcher = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
    watcher.observe(hero);
    const idle = setInterval(() => {
      if (!pointer && onScreen && !document.hidden && !still.matches) flareOne();
    }, 1800);

    const listening = new AbortController();
    const { signal } = listening;
    hero.addEventListener("pointermove", move, { signal });
    hero.addEventListener("pointerdown", move, { signal });
    hero.addEventListener("pointerup", lift, { signal });
    hero.addEventListener("pointercancel", leave, { signal });
    hero.addEventListener("pointerleave", leave, { signal });

    return () => {
      listening.abort();
      watcher.disconnect();
      clearInterval(idle);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  });

  return (
    <>
      <div class="field" aria-hidden="true">
        <div class="field-disc" ref={disc}>
          <For each={points}>
            {point => {
              const { style } = point;
              return <i style={style} class={{ lit: isLit(point) }} />;
            }}
          </For>
        </div>
      </div>
      <div class="readout">
        <p>
          <b>{readout().updated}</b> of {COUNT.toLocaleString("en")} updated
        </p>
        <p>
          component ran <b>{readout().components}</b> {readout().components === 1 ? "time" : "times"}
        </p>
        <button type="button" class="quiet-button" onClick={flareOne}>
          Change one
        </button>
      </div>
    </>
  );
}

export function mount(el: HTMLElement) {
  const tally = { components: 0 };
  return render(() => <Field hero={el.closest<HTMLElement>("[data-hero]")!} tally={tally} />, el);
}
