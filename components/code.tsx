type Lines = [kind: string, text: string][][];

export function Code({ lines, label }: { lines: Lines; label?: string }) {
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
