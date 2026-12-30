"use client";

import { memo, useEffect, useRef, useState } from "react";

export const STARS = 96;

export type Report = {
  /** How many component functions ran. */
  components: number;
  /** The stars whose code ran. -1 is the chart itself. */
  ran: number[];
};

type Result = Report & { changed: number };

/** Where star `index` sits in the round chart, and how big it is. Both charts use it, so the two skies match. */
export function spot(index: number) {
  const chance = (seed: number) => {
    const n = Math.sin(index * 127.1 + seed * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const angle = index * 2.39996 + (chance(1) - 0.5) * 0.9;
  const reach = Math.sqrt((index + 0.6) / STARS) * 41 + (chance(2) - 0.5) * 5;
  return {
    left: `${(50 + Math.cos(angle) * reach).toFixed(2)}%`,
    top: `${(50 + Math.sin(angle) * reach).toFixed(2)}%`,
    "--s": (0.55 + chance(3) * 0.75).toFixed(2)
  };
}

let ran: number[] = [];

function Star({ index, bright }: { index: number; bright: boolean }) {
  ran.push(index);
  return <i data-bright={bright ? "" : undefined} style={spot(index) as React.CSSProperties} />;
}

// memo here keeps the readout below from re-rendering the chart, so only the chart's own work is counted.
const ReactChart = memo(function ReactChart({ connect }: { connect: (change: (index: number) => void) => void }) {
  ran.push(-1);
  const [bright, setBright] = useState<boolean[]>(() => Array(STARS).fill(false));
  useEffect(() => connect(index => setBright(all => all.map((on, i) => (i === index ? !on : on)))), [connect]);
  return bright.map((on, i) => <Star key={i} index={i} bright={on} />);
});

// Violet reaches each star in the order its code ran, so React's work is seen crossing the whole sky.
function flash(chart: HTMLElement, indexes: number[]) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lit = { backgroundColor: "var(--nova)", boxShadow: "0 0 14px 3px var(--glow)" };
  indexes
    .filter(index => index >= 0)
    .forEach((index, order) =>
      chart.children[index]?.animate(
        [
          { ...lit, scale: still ? 1 : 1.7, offset: 0 },
          { ...lit, scale: 1, offset: still ? 0.99 : 0.35 },
          {}
        ],
        { duration: 1500, delay: still ? 0 : order * 7, easing: "ease-out", fill: "backwards" }
      )
    );
}

function watch(chart: HTMLElement) {
  const changed = new Set<Node>();
  const collect = (records: MutationRecord[]) => records.forEach(record => changed.add(record.target));
  const observer = new MutationObserver(collect);
  observer.observe(chart, { attributes: true, childList: true, subtree: true });
  return {
    count() {
      collect(observer.takeRecords());
      const { size } = changed;
      changed.clear();
      return size;
    },
    stop: () => observer.disconnect()
  };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

type Total = { components: number; changed: number };

function Outcome({ name, total }: { name: string; total: Total }) {
  const number = useRef<HTMLElement>(null);
  const before = useRef(0);
  useEffect(() => {
    if (total.components > before.current)
      number.current?.animate([{ color: "var(--nova)" }, { color: "var(--nova)", offset: 0.4 }, {}], { duration: 1400 });
    before.current = total.components;
  }, [total.components]);
  return (
    <figcaption>
      <span>{name}</span>
      <b ref={number}>{total.components.toLocaleString("en")}</b>
      <p aria-live="polite">
        {total.changed
          ? `${plural(total.components, "component", "components")} ran to change ${plural(total.changed, "star", "stars")}.`
          : "No changes yet."}
      </p>
    </figcaption>
  );
}

export function Compare() {
  const reactRef = useRef<HTMLDivElement>(null);
  const novaRef = useRef<HTMLDivElement>(null);
  const changeReact = useRef<(index: number) => void>(undefined);
  const changeNova = useRef<(index: number) => Report>(undefined);
  const watchers = useRef<ReturnType<typeof watch>[]>([]);
  const [totals, setTotals] = useState<{ react: Total; nova: Total }>({
    react: { components: 0, changed: 0 },
    nova: { components: 0, changed: 0 }
  });
  const [connect] = useState(() => (change: (index: number) => void) => {
    changeReact.current = change;
  });

  useEffect(() => {
    let gone = false;
    let dispose: (() => void) | undefined;
    import("../nova/chart.nova").then(({ mount }) => {
      if (gone || !novaRef.current || !reactRef.current) return;
      const nova = mount(novaRef.current);
      dispose = nova.dispose;
      changeNova.current = nova.change;
      watchers.current = [watch(reactRef.current), watch(novaRef.current)];
    });
    return () => {
      gone = true;
      dispose?.();
      watchers.current.forEach(watcher => watcher.stop());
    };
  }, []);

  const change = async () => {
    if (!changeReact.current || !changeNova.current) return;
    const { flushSync } = await import("react-dom");
    const index = Math.floor(Math.random() * STARS);
    const [reactWatch, novaWatch] = watchers.current;
    ran = [];
    flushSync(() => changeReact.current!(index));
    const react = { components: ran.length, ran, changed: reactWatch.count() };
    const nova = { ...changeNova.current(index), changed: novaWatch.count() };
    const add = (total: Total, result: Result) => ({
      components: total.components + result.components,
      changed: total.changed + result.changed
    });
    setTotals(totals => ({ react: add(totals.react, react), nova: add(totals.nova, nova) }));
    flash(reactRef.current!, react.ran);
    flash(novaRef.current!, nova.ran);
  };

  return (
    <div className="compare">
      <figure>
        <div className="chart" ref={reactRef} aria-hidden="true">
          <ReactChart connect={connect} />
        </div>
        <Outcome name="React" total={totals.react} />
      </figure>
      <figure>
        <div className="chart" ref={novaRef} aria-hidden="true" />
        <Outcome name="NovaJS" total={totals.nova} />
      </figure>
      <button type="button" className="main-button" onClick={change}>
        Change one star in both
      </button>
    </div>
  );
}
