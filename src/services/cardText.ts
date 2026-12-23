/** Text on the shared pictures. A canvas neither wraps nor shrinks text by itself. */

/** Splits text over at most `maxLines` lines. What does not fit ends in an ellipsis. */
export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 2): string[] {
  const fits = (line: string) => ctx.measureText(line).width <= maxWidth;
  const lines: string[] = [];
  let current = '';
  for (const word of text.trim().split(/\s+/)) {
    const candidate = current ? `${current} ${word}` : word;
    if (!current || fits(candidate)) {
      current = candidate;
      continue;
    }
    if (lines.length === maxLines - 1) {
      while (current.includes(' ') && !fits(`${current}…`)) current = current.slice(0, current.lastIndexOf(' '));
      return [...lines, `${current}…`];
    }
    lines.push(current);
    current = word;
  }
  return [...lines, current];
}

/** Sets the largest font from `size` down to `smallest` in which the text fits, and cuts it only below that. */
export function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  size: number,
  smallest: number,
  font: (size: number) => string,
): string {
  for (let s = size; s >= smallest; s -= 2) {
    ctx.font = font(s);
    if (ctx.measureText(text).width <= maxWidth) return text;
  }
  const letters = [...text];
  while (letters.length > 1 && ctx.measureText(`${letters.join('').trimEnd()}…`).width > maxWidth) letters.pop();
  return `${letters.join('').trimEnd()}…`;
}
