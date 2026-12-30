/** @jsxImportSource @nova_js/web */
import { createSignal, flush, Repeat } from "@nova_js/core";
import { render } from "@nova_js/web";
import { STARS, spot, type Report } from "../components/chart";

/** The NovaJS half of the comparison. It counts component functions and bindings as they run. */
export function mount(el: HTMLElement) {
  let components: number[] = [];
  let bindings: number[] = [];
  const signals = Array.from({ length: STARS }, () => createSignal(false));

  function Star(props: { index: number }) {
    components.push(-1);
    const bright = () => {
      bindings.push(props.index);
      return signals[props.index][0]();
    };
    const at = spot(props.index);
    return <i data-bright={bright() ? "" : undefined} style={`left:${at.left};top:${at.top};--s:${at["--s"]}`} />;
  }

  function Chart() {
    components.push(-1);
    return <Repeat count={STARS}>{index => <Star index={index} />}</Repeat>;
  }

  const dispose = render(() => <Chart />, el);

  return {
    dispose,
    change(index: number): Report {
      components = [];
      bindings = [];
      signals[index][1](on => !on);
      flush();
      return { components: components.length, ran: [...new Set([...components, ...bindings])] };
    }
  };
}
