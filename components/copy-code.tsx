"use client";

import { useEffect, useState } from "react";

/** A code block's copy button. */
export function CopyCode({ text }: { text: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => setState("copied"),
      () => setState("failed")
    );

  return (
    <button type="button" className="copy-code" onClick={copy} data-state={state} aria-live="polite">
      {state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}
    </button>
  );
}
