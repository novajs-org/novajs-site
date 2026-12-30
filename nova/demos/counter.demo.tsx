/** @jsxImportSource @nova_js/web */
import { createSignal } from "@nova_js/core";

export default function Counter() {
  const [count, setCount] = createSignal(0);

  return (
    <div class="demo">
      <p>Stars counted tonight</p>
      <output>{count()}</output>
      <button onClick={() => setCount(n => n + 1)}>
        Count one more
      </button>
    </div>
  );
}
