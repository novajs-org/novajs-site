/** @jsxImportSource @nova_js/web */
import { createStore, For } from "@nova_js/core";

export default function Rooms() {
  const [rooms, setRooms] = createStore([
    { name: "Kitchen", degrees: 19 },
    { name: "Bedroom", degrees: 17 },
    { name: "Studio", degrees: 21 }
  ]);

  return (
    <ul class="demo">
      <For each={rooms}>
        {room => (
          <li>
            <span>{room.name}</span>
            <output>{room.degrees}</output>
            <button
              aria-label={"Warm up " + room.name}
              onClick={() => setRooms(() => { room.degrees++; })}
            >
              Warm up
            </button>
          </li>
        )}
      </For>
    </ul>
  );
}
