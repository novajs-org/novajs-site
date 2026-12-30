/** @jsxImportSource @nova_js/web */
import { action, createMemo, createOptimistic, createSignal, Errored, flush, For, isPending, latest, Loading, Show } from "@nova_js/core";
import { render } from "@nova_js/web";

const DOTS = 320;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SLOW = 700;

type Dot = [x: number, y: number, size: number];
type Target = { name: string; fact: string; dot: (i: number) => Dot };

const disc = (i: number, n: number, r: number): [number, number] => {
  const radius = Math.sqrt((i + 0.5) / n) * r;
  return [Math.cos(i * GOLDEN_ANGLE) * radius, Math.sin(i * GOLDEN_ANGLE) * radius];
};

const TARGETS: Record<string, Target> = {
  saturn: {
    name: "Saturn",
    fact: "Its light takes more than an hour to reach us.",
    dot(i) {
      if (i < 170) {
        const [x, y] = disc(i, 170, 21);
        return [x, y, 3];
      }
      const lane = (i - 170) % 3;
      const angle = ((i - 170) / 150) * Math.PI * 2;
      const x = Math.cos(angle) * (31 + lane * 5);
      const y = Math.sin(angle) * (8 + lane * 1.5);
      return [x * 0.94 + y * 0.34, y * 0.94 - x * 0.34, 2.2];
    }
  },
  moon: {
    name: "The Moon",
    fact: "Close by: its light arrives in about 1.3 seconds.",
    dot(i) {
      const v = ((i + 0.5) / DOTS) * 2 - 1;
      const edge = Math.sqrt(1 - v * v) * 36;
      const across = (i * 0.618034) % 1;
      return [-edge + across * edge * 0.72, v * 36, 3];
    }
  },
  andromeda: {
    name: "Andromeda",
    fact: "This light left about 2.5 million years ago.",
    dot(i) {
      const t = i / DOTS;
      const arm = (i % 2) * Math.PI;
      const angle = arm + t * 8.5;
      const r = 4 + t * 40;
      const x = Math.cos(angle) * r + Math.sin(i * 7.7) * 2;
      const y = Math.sin(angle) * r * 0.42 + Math.cos(i * 5.1) * 1.6;
      return [x * 0.92 - y * 0.38, x * 0.38 + y * 0.92, 3.4 - t * 1.6];
    }
  }
};

function Telescope() {
  const [target, setTarget] = createSignal("saturn");
  const [offline, setOffline] = createSignal(false);
  const [logbook, setLogbook] = createSignal<string[]>([]);
  const [shown, setShown] = createOptimistic(() => logbook());
  const [saving, setSaving] = createOptimistic(false);
  const [problem, setProblem] = createSignal("");

  let cut = false;
  const slowly = <T,>(answer: T) =>
    new Promise<T>((resolve, reject) =>
      setTimeout(() => (cut ? reject(new Error("The line is down")) : resolve(answer)), SLOW)
    );

  const save = action(function* (name: string) {
    setProblem("");
    setShown(names => [...names, name]);
    setSaving(true);
    try {
      yield slowly(name);
      setLogbook(names => [...names, name]);
    } catch {
      setProblem(`${name} was not saved, so it has been taken off the list. Reconnect the line and save it again.`);
    }
  });

  const toggleLine = () => {
    cut = !cut;
    if (!cut) setProblem("");
    setOffline(cut);
  };

  function Picture() {
    const view = createMemo(() => slowly(TARGETS[target()]));
    return (
      <div class={["sighting", { waiting: isPending(() => view()) }]}>
        <div class="sighting-dots" aria-hidden="true">
          <For each={Array.from({ length: DOTS }, (_, i) => i)}>
            {i => {
              const at = () => {
                const [x, y, size] = view().dot(i);
                return `left:${50 + x}%;top:${50 + y}%;--s:${size}px`;
              };
              return <i style={at()} />;
            }}
          </For>
        </div>
        <h3>{view().name}</h3>
        <p>{isPending(() => view()) ? `Turning to ${TARGETS[latest(target)].name}. You can keep looking at this.` : view().fact}</p>
        <button type="button" disabled={saving() || shown().includes(view().name)} onClick={() => save(view().name)}>
          {shown().includes(view().name) ? "In the logbook" : "Save to logbook"}
        </button>
      </div>
    );
  }

  return (
    <div class="telescope">
      <div class="telescope-view">
        <Errored
          fallback={(_, reset) => {
            const [trying, setTrying] = createSignal(false);
            const retry = () => {
              setTrying(true);
              flush();
              setTimeout(() => setTrying(false), SLOW + 200);
              reset();
            };
            return (
              <div class="sighting-message" role="alert">
                <h3>The telescope didn't answer.</h3>
                <p>{offline() ? "The line is down. Reconnect it, then try again." : "The line is back. Try the telescope again."}</p>
                <button type="button" disabled={trying()} onClick={retry}>
                  {trying() ? "Trying" : "Try again"}
                </button>
              </div>
            );
          }}
        >
          <Loading fallback={<div class="sighting-message"><h3>Opening the dome</h3><p>The first picture is on its way.</p></div>}>
            <Picture />
          </Loading>
        </Errored>
      </div>
      <div class="hud telescope-desk">
        <h3>Point it at</h3>
        <div class="buttons" role="group" aria-label="Point the telescope at">
          <For each={Object.keys(TARGETS)}>
            {key => (
              <button type="button" aria-pressed={latest(target) === key ? "true" : "false"} onClick={() => setTarget(key)}>
                {TARGETS[key].name}
              </button>
            )}
          </For>
        </div>
        <h3>
          Logbook <span aria-live="polite">{saving() ? "Saving" : ""}</span>
        </h3>
        <Show when={shown().length} fallback={<p>Nothing saved yet.</p>}>
          <ul>
            <For each={shown()}>{name => <li class={{ waiting: !logbook().includes(name) }}>{name}</li>}</For>
          </ul>
        </Show>
        <Show when={problem()}>
          <p class="telescope-problem" role="alert">
            {problem()}
          </p>
        </Show>
        <h3>The line to the telescope</h3>
        <button type="button" onClick={toggleLine}>
          {offline() ? "Reconnect the line" : "Cut the line"}
        </button>
      </div>
    </div>
  );
}

export function mount(el: HTMLElement) {
  return render(() => <Telescope />, el);
}
