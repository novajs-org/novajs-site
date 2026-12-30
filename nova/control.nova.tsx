/** @jsxImportSource @nova_js/web */
import { createSignal, onSettled } from "@nova_js/core";
import { render } from "@nova_js/web";
import type { Observatory } from "../scene/observatory";
import { views } from "../scene/views";

function clock(time: number) {
  const minutes = Math.round((20 * 60 + time * 600) / 5) * 5;
  return `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function ControlRoom() {
  const [time, setTime] = createSignal(0.5);
  const [turn, setTurn] = createSignal(20);
  const [lamps, setLamps] = createSignal(true);
  const [counts, setCounts] = createSignal({ frames: 0, changes: 0 });
  const [failed, setFailed] = createSignal(false);
  let canvas!: HTMLCanvasElement;
  let scene: Observatory | undefined;
  let frames = 0;
  let changes = 0;

  const changed = () => setCounts({ frames, changes: ++changes });

  onSettled(() => {
    let gone = false;
    import("../scene/observatory").then(({ createObservatory }) => {
      if (gone) return;
      try {
        scene = createObservatory(canvas, { time: 0.5, view: views.control, sky: true, onFrame: n => (frames = n) });
        scene.aim(0.35);
      } catch {
        setFailed(true);
      }
    });
    return () => {
      gone = true;
      scene?.dispose();
    };
  });

  let from: { x: number; orbit: number } | undefined;
  let orbit = 0;
  const grab = (event: PointerEvent) => {
    from = { x: event.clientX, orbit };
    canvas.setPointerCapture(event.pointerId);
  };
  const drag = (event: PointerEvent) => {
    if (!from) return;
    orbit = Math.max(-0.75, Math.min(0.75, from.orbit - (event.clientX - from.x) * 0.0035));
    scene?.orbit(orbit);
  };
  const release = () => (from = undefined);

  return (
    <>
      <canvas
        class="control-scene"
        ref={canvas}
        role="img"
        aria-label="A 3D observatory on a hill by a lake"
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={release}
        onPointerCancel={release}
      />
      <div class="panel control-panel">
        <label>
          <span>
            Time <output>{clock(time())}</output>
          </span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.005"
            value={time()}
            aria-valuetext={clock(time())}
            onInput={event => {
              const next = event.currentTarget.valueAsNumber;
              setTime(next);
              scene?.setTime(next);
              canvas.closest("section")?.toggleAttribute("data-daylight", next > 0.72);
              changed();
            }}
          />
        </label>
        <label>
          <span>
            Dome <output>{turn()}°</output>
          </span>
          <input
            type="range"
            min="-90"
            max="90"
            step="1"
            value={turn()}
            onInput={event => {
              const next = event.currentTarget.valueAsNumber;
              setTurn(next);
              scene?.aim((next * Math.PI) / 180);
              changed();
            }}
          />
        </label>
        <button
          type="button"
          aria-pressed={lamps() ? "true" : "false"}
          onClick={() => {
            const next = !lamps();
            setLamps(next);
            scene?.setLamps(next);
            changed();
          }}
        >
          {lamps() ? "Lamps on" : "Lamps off"}
        </button>
        <p>
          {failed()
            ? "This browser can't draw 3D here, but the controls still update."
            : counts().changes
              ? `The scene has drawn ${counts().frames.toLocaleString("en")} frames. This panel has updated ${counts().changes.toLocaleString("en")} ${counts().changes === 1 ? "time" : "times"}.`
              : "Move a control, or drag the scene to look around."}
        </p>
      </div>
    </>
  );
}

export function mount(el: HTMLElement) {
  return render(() => <ControlRoom />, el);
}
