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

let ran: number[] = [];

function Star({ index, bright }: { index: number; bright: boolean }) {
  ran.push(index);
  return <i data-bright={bright ? "" : undefined} />;
}

// memo here keeps the readout below from re-rendering the chart, so only the chart's own work is counted.
const ReactChart = memo(function ReactChart({ connect }: { connect: (change: (index: number) => void) => void }) {
  ran.push(-1);
  const [bright, setBright] = useState<boolean[]>(() => Array(STARS).fill(false));
  useEffect(() => connect(index => setBright(all => all.map((on, i) => (i === index ? !on : on)))), [connect]);
  return bright.map((on, i) => <Star key={i} index={i} bright={on} />);
});

function flash(chart: HTMLElement, indexes: number[]) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const index of indexes)
    chart.children[index]?.animate(
      [{ backgroundColor: "var(--nova)", offset: 0 }, { backgroundColor: "var(--nova)", offset: still ? 0.99 : 0.3 }, {}],
      { duration: 1300, easing: "ease-out" }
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

function Outcome({ result }: { result?: Result }) {
  return (
    <p className="chart-outcome">
      {result ? (
        <>
          <b>{plural(result.components, "component", "components")}</b> ran to change {plural(result.changed, "star", "stars")}.
        </>
      ) : (
        "Waiting for a change."
      )}
    </p>
  );
}

export function Compare() {
  const reactRef = useRef<HTMLDivElement>(null);
  const novaRef = useRef<HTMLDivElement>(null);
  const changeReact = useRef<(index: number) => void>(undefined);
  const changeNova = useRef<(index: number) => Report>(undefined);
  const watchers = useRef<ReturnType<typeof watch>[]>([]);
  const [results, setResults] = useState<{ react: Result; nova: Result }>();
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
    setResults({ react, nova });
    flash(reactRef.current!, react.ran);
    flash(novaRef.current!, nova.ran);
  };

  return (
    <div className="compare">
      <figure>
        <figcaption>React</figcaption>
        <div className="chart" ref={reactRef} aria-hidden="true">
          <ReactChart connect={connect} />
        </div>
        <Outcome result={results?.react} />
      </figure>
      <figure>
        <figcaption>NovaJS</figcaption>
        <div className="chart" ref={novaRef} aria-hidden="true" />
        <Outcome result={results?.nova} />
      </figure>
      <button type="button" className="main-button" onClick={change}>
        Change one star in both
      </button>
    </div>
  );
}
