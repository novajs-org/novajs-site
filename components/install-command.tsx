"use client";

import { useEffect, useState } from "react";

const COMMAND = "npm create novajs@latest my-app";

export function InstallCommand() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () =>
    navigator.clipboard.writeText(COMMAND).then(
      () => setState("copied"),
      () => setState("failed")
    );

  return (
    <div className="install">
      <code>{COMMAND}</code>
      <button type="button" onClick={copy} data-state={state} aria-live="polite">
        {state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}
      </button>
    </div>
  );
}
