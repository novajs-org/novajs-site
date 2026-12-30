type Listener = (line: number, componentBody: boolean) => void;

let listener: Listener | undefined;

/** Called by the lines of a *.demo.tsx file as they run. The loader adds the calls. */
export function ran(line: number, componentBody = false) {
  listener?.(line, componentBody);
}

export function listen(next: Listener) {
  listener = next;
}
