/** @jsxImportSource @nova_js/web */
import { createSignal, For, onSettled, Show, type Component } from "@nova_js/core";
import { render } from "@nova_js/web";
import { listen } from "./trace";
import * as counter from "./demos/counter.demo";
import * as tickets from "./demos/tickets.demo";
import * as rooms from "./demos/rooms.demo";

type Line = [kind: string, text: string][];
type Demo = { id: string; label: string; file: string; View: Component; lines: Line[] };

// The loader adds `lines` to every demo file.
const demo = (id: string, label: string, file: string, module: { default: Component }): Demo => ({
  id,
  label,
  file,
  View: module.default,
  lines: (module as unknown as { lines: Line[] }).lines
});

const DEMOS = [
  demo("counter", "One value", "Counter.tsx", counter),
  demo("tickets", "A value from a value", "Tickets.tsx", tickets),
  demo("rooms", "One row in a list", "Rooms.tsx", rooms)
];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Stage(props: { demo: Demo }) {
  const { View, lines, file } = props.demo;
  const [lit, setLit] = createSignal<ReadonlySet<number>>(new Set<number>());
  const [report, setReport] = createSignal<{ lines: number; texts: number }>();
  const [components, setComponents] = createSignal(1);

  let result!: HTMLDivElement;
  let watcher: MutationObserver | undefined;
  let linesRun = new Set<number>();
  let bodies = 0;
  let queued = 0;
  let fade: ReturnType<typeof setTimeout> | undefined;

  // The browser's own mutation records say which text changed.
  let textChanged = new Set<Element>();
  const collect = (records: MutationRecord[]) => {
    for (const { target } of records) {
      const el = target instanceof Element ? target : target.parentElement;
      if (el) textChanged.add(el);
    }
  };

  const settle = () => {
    queued = 0;
    collect(watcher!.takeRecords());
    const changed = textChanged;
    textChanged = new Set();
    setLit(linesRun);
    setComponents(bodies);
    setReport({ lines: linesRun.size, texts: changed.size });
    linesRun = new Set();
    for (const el of changed) {
      el.animate([{ color: "var(--nova)", textShadow: "0 0 .5em var(--nova-glow)" }, { offset: 0.35, color: "var(--nova)" }, {}], {
        duration: 1500,
        easing: "ease-out"
      });
    }
    clearTimeout(fade);
    fade = setTimeout(() => setLit(new Set<number>()), 550);
  };

  listen((line, componentBody) => {
    if (componentBody) bodies++;
    if (!watcher) return;
    linesRun.add(line);
    queued ||= requestAnimationFrame(settle);
  });

  onSettled(() => {
    watcher = new MutationObserver(collect);
    watcher.observe(result, { characterData: true, childList: true, subtree: true });
    return () => {
      watcher?.disconnect();
      clearTimeout(fade);
      cancelAnimationFrame(queued);
    };
  });

  return (
    <div class="stage" id="live-panel" role="tabpanel" aria-label={file}>
      <div class="stage-result">
       <div class="hud stage-hud">
        <div class="stage-demo" ref={result}>
          <View />
        </div>
        <p class="stage-report">
          <Show when={report()} fallback="Press a button. Watch the code.">
            {r => (
              <>
                {plural(r().lines, "line", "lines")} ran.{" "}
                {r().texts ? `${plural(r().texts, "piece", "pieces")} of text changed.` : "Nothing changed, so nothing updated."}
              </>
            )}
          </Show>
          <span>The component has run {plural(components(), "time", "times")}.</span>
        </p>
       </div>
      </div>
      <pre class="stage-code" tabindex="0" aria-label={`Source of ${file}`}>
        <code>
          <For each={lines}>
            {(line, i) => (
              <span class={["line", { lit: lit().has(i() + 1) }]}>
                <For each={line}>{([kind, text]) => <span class={`t-${kind}`}>{text}</span>}</For>
                {"\n"}
              </span>
            )}
          </For>
        </code>
      </pre>
    </div>
  );
}

function LiveCode() {
  const [current, setCurrent] = createSignal(DEMOS[0]);

  const onKeyDown = (event: KeyboardEvent & { currentTarget: HTMLElement }) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (DEMOS.indexOf(current()) + step + DEMOS.length) % DEMOS.length;
    setCurrent(DEMOS[next]);
    (event.currentTarget.children[next] as HTMLElement).focus();
  };

  return (
    <>
      <div class="tabs" role="tablist" aria-label="Examples" onKeyDown={onKeyDown}>
        <For each={DEMOS}>
          {item => (
            <button
              type="button"
              role="tab"
              aria-controls="live-panel"
              aria-selected={current() === item ? "true" : "false"}
              tabindex={current() === item ? 0 : -1}
              onClick={() => setCurrent(item)}
            >
              {item.label}
            </button>
          )}
        </For>
      </div>
      <Show when={current()} keyed>
        {item => <Stage demo={item} />}
      </Show>
    </>
  );
}

export function mount(el: HTMLElement) {
  return render(() => <LiveCode />, el);
}
