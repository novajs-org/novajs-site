/** @jsxImportSource @nova_js/web */
import { createSignal } from "@nova_js/core";

export default function Tickets() {
  const [seats, setSeats] = createSignal(2);
  const total = () => seats() * 14;

  const add = () => setSeats(n => n + 1);
  const remove = () => setSeats(n => Math.max(1, n - 1));

  return (
    <div class="demo">
      <p>Seats for tonight, $14 each</p>
      <output>{seats()}</output>
      <p>Total to pay</p>
      <output>${total()}</output>
      <button onClick={remove}>Remove a seat</button>
      <button onClick={add}>Add a seat</button>
    </div>
  );
}
