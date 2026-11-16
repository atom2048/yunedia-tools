/** Pure helpers that turn parser errors into 1-based line/column
 * locations, so code inputs can point at the offending line.
 *
 * Sources of position data, in priority order:
 * 1. A `linePos` array on the error object — the `yaml` package's
 *    YAMLParseError carries `linePos: [{ line, col }, ...]`.
 * 2. A "line N column M" phrase in the message — Firefox's JSON.parse
 *    errors ("... at line 1 column 7 ...") and newer V8 messages
 *    ("... at position 34 (line 2 column 3)").
 * 3. A "position N" phrase in the message — classic V8/Chrome/Node
 *    JSON.parse errors ("... in JSON at position 34"). The offset is a
 *    UTF-16 code-unit index into the source text, converted here.
 */

export interface ErrorLocation {
  /** 1-based line number. */
  line: number;
  /** 1-based column number, in UTF-16 code units from the line start. */
  column: number;
}

/** Convert a 0-based character offset in `text` to a 1-based line/column. */
export function positionToLineCol(text: string, position: number): ErrorLocation {
  const pos = Math.max(0, Math.min(position, text.length));
  let line = 1;
  let lineStart = 0;
  for (let i = 0; i < pos; i++) {
    if (text.charCodeAt(i) === 10 /* \n */) {
      line++;
      lineStart = i + 1;
    }
  }
  return { line, column: pos - lineStart + 1 };
}

/**
 * Best-effort location of a parse failure. `error` may be an Error, a
 * YAMLParseError-like object, or a bare message string. Returns null
 * when the error carries no usable position.
 */
export function locateError(text: string, error: unknown): ErrorLocation | null {
  if (error !== null && typeof error === "object") {
    const linePos = (error as { linePos?: unknown }).linePos;
    if (Array.isArray(linePos) && linePos.length > 0) {
      const first = linePos[0] as { line?: unknown; col?: unknown } | null;
      if (first && typeof first.line === "number" && typeof first.col === "number") {
        return { line: first.line, column: first.col };
      }
    }
  }
  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  if (message === "") return null;
  const lineCol = /line (\d+) column (\d+)/i.exec(message);
  if (lineCol) return { line: Number(lineCol[1]), column: Number(lineCol[2]) };
  const pos = /position (\d+)/i.exec(message);
  if (pos) return positionToLineCol(text, Number(pos[1]));
  return null;
}
