import { CopyCode } from "./copy-code";

type Lines = [kind: string, text: string][][];

export function Code({ lines, label, copy }: { lines: Lines; label?: string; copy?: boolean }) {
  if (copy)
    return (
      <div className="code-frame">
        <Code lines={lines} label={label} />
        <CopyCode text={lines.map(line => line.map(([, text]) => text).join("")).join("\n")} />
      </div>
    );
  return (
    <pre className="code" tabIndex={0} aria-label={label ?? "Code"}>
      <code>
        {lines.map((line, i) => (
          <span className="line" key={i}>
            {line.map(([kind, text], k) => (
              <span className={`t-${kind}`} key={k}>
                {text}
              </span>
            ))}
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  );
}
