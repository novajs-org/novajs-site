/** A heading whose words rise into place one after another. */
export function Words({ children }: { children: string }) {
  return children.split(" ").map((word, i) => (
    <span key={i}>
      <span className="word" style={{ "--i": i } as React.CSSProperties}>
        <span>{word}</span>
      </span>{" "}
    </span>
  ));
}
