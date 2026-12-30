import type { View } from "./observatory";

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The opening screen. Wide screens see the lake and the hill, phones close in on the dome. */
export function openingView(aspect: number): View {
  const wide = Math.min(1, Math.max(0, (aspect - 0.5) / 1.1));
  return {
    position: [mix(4.6, 0.2, wide), mix(5, 4.6, wide), mix(33, 29, wide)],
    target: [mix(6.2, 1.1, wide), mix(9.6, 8.5, wide), 0],
    fov: mix(52, 42, wide)
  };
}

export const views = {
  opening: openingView,
  hill: (): View => ({ position: [1, 4.4, 20], target: [5.4, 5.9, -2], fov: 38 }),
  dome: (): View => ({ position: [2.4, 6.6, 9.5], target: [7.6, 7.3, -2], fov: 40 }),
  lake: (): View => ({ position: [-15, 2.4, 19], target: [-1, 4.4, -6], fov: 42 }),
  wide: (): View => ({ position: [-3, 5.5, 32], target: [2, 6.4, 0], fov: 34 }),
  control: (aspect: number): View => ({
    position: [mix(8, 0, Math.min(1, aspect / 1.6)), 6.2, aspect < 1 ? 27 : 23],
    target: [aspect < 1 ? 7.6 : 3, aspect < 1 ? 5.4 : 5.6, -2],
    fov: 40
  })
};
