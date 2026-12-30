/** @jsxImportSource @nova_js/web */
import { createStore, For } from "@nova_js/core";

export default function Rooms() {
  const [rooms, setRooms] = createStore([
    { name: "Kitchen", degrees: 19 },
    { name: "Bedroom", degrees: 17 },
    { name: "Studio", degrees: 21 }
  ]);

  const warm = room => setRooms(() => { room.degrees++; });

  return (
    <ul class="demo">
      <For each={rooms}>
        {room => (
          <li>
            <span>{room.name}</span>
            <output>{room.degrees}</output>
            <button onClick={() => warm(room)}>Warm up</button>
          </li>
        )}
      </For>
    </ul>
  );
}
