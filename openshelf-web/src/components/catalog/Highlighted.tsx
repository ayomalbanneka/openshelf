const MARK = /<mark class="search-highlight">([\s\S]*?)<\/mark>/g;

/**
 * Renders search-engine highlighting without injecting HTML. The engine wraps
 * matches in <mark> but does not escape the rest of the text, so a title
 * containing markup would otherwise run as HTML. Here only the marks become
 * elements and everything else stays plain text.
 */
export function Highlighted({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(MARK)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    out.push(<mark key={at}>{m[1]}</mark>);
    last = at + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}
