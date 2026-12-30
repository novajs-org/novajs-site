"use client";

import { useEffect, useRef } from "react";

const islands = {
  opening: () => import("../nova/opening.nova"),
  liveCode: () => import("../nova/live-code.nova"),
  control: () => import("../nova/control.nova"),
  telescope: () => import("../nova/telescope.nova")
};

/** Hands an element to a NovaJS component when it comes near the screen. React never touches what is inside it. */
export function Island({ name, className }: { name: keyof typeof islands; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    let gone = false;
    let dispose: (() => void) | undefined;
    const near = new IntersectionObserver(
      entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        near.disconnect();
        islands[name]().then(({ mount }) => {
          if (!gone) dispose = mount(el);
        });
      },
      { rootMargin: "900px 0px" }
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      dispose?.();
    };
  }, [name]);

  return <div ref={ref} className={className} />;
}
