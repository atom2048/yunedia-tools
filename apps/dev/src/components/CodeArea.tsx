import { useMemo, useRef, type CSSProperties } from "react";

/**
 * Drop-in replacement for the plain `<textarea className="yt-textarea
 * yt-code">` used across the dev tools, adding a line-number gutter and
 * optional error-line highlighting while keeping the textarea itself as
 * the real input (all existing onChange handlers and shortcuts keep
 * working unchanged).
 *
 * How it works:
 * - The wrapper carries the border/background; the textarea inside is
 *   transparent so an absolutely-positioned backdrop can show through.
 * - The gutter and the backdrop are decorative overlays whose inner
 *   content is translated by the textarea's scrollTop on every scroll
 *   event (direct DOM writes, no re-render).
 * - The textarea uses `white-space: pre` (no soft wrapping) so logical
 *   lines always line up with gutter numbers — the standard code-editor
 *   trade-off; long lines scroll horizontally.
 * - Tab inserts two spaces, matching the `.yt-code` tab-size of 2 and
 *   the tools' default indent. A multi-line selection is replaced by
 *   the two spaces (no block-indent), deliberately kept simple.
 *
 * Styles live in apps/dev/src/styles.css (`.yt-codearea*`).
 */
export interface CodeAreaProps {
  id?: string;
  value: string;
  onChange?: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  rows?: number;
  placeholder?: string;
  readOnly?: boolean;
  /** 1-based line to highlight (gutter number + line background). */
  errorLine?: number | null;
  ariaInvalid?: boolean;
  ariaDescribedBy?: string;
}

export default function CodeArea({
  id,
  value,
  onChange,
  rows = 10,
  placeholder,
  readOnly = false,
  errorLine = null,
  ariaInvalid,
  ariaDescribedBy,
}: CodeAreaProps) {
  const gutterScrollRef = useRef<HTMLDivElement>(null);
  const backdropScrollRef = useRef<HTMLDivElement>(null);

  const lineCount = useMemo(() => value.split("\n").length, [value]);
  const numbers = useMemo(
    () => Array.from({ length: lineCount }, (_, i) => i + 1),
    [lineCount],
  );
  const digits = Math.max(2, String(lineCount).length);

  const syncScroll = (scrollTop: number) => {
    const transform = `translateY(${-scrollTop}px)`;
    if (gutterScrollRef.current) gutterScrollRef.current.style.transform = transform;
    if (backdropScrollRef.current) backdropScrollRef.current.style.transform = transform;
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab" || readOnly || !onChange) return;
    e.preventDefault();
    const ta = e.currentTarget;
    const insert = "  ";
    const start = ta.selectionStart;
    const next = ta.value.slice(0, start) + insert + ta.value.slice(ta.selectionEnd);
    // Go through the prototype setter so React's value tracker notices
    // the change when the synthetic input event reaches onChange.
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value",
    )?.set;
    if (setter) setter.call(ta, next);
    else ta.value = next;
    const caret = start + insert.length;
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.setSelectionRange(caret, caret);
  };

  return (
    <div
      className="yt-codearea"
      style={{ "--yt-codearea-gutter": `calc(${digits}ch + 24px)` } as CSSProperties}
    >
      {errorLine !== null && errorLine >= 1 && (
        <div className="yt-codearea-backdrop" aria-hidden="true">
          <div className="yt-codearea-backdrop-scroll" ref={backdropScrollRef}>
            <div
              className="yt-codearea-errorline"
              style={{ top: `calc(10px + ${(errorLine - 1) * 1.55}em)` }}
            />
          </div>
        </div>
      )}
      <div className="yt-codearea-gutter yt-code" aria-hidden="true">
        <div className="yt-codearea-gutter-scroll" ref={gutterScrollRef}>
          {numbers.map((n) => (
            <div
              key={n}
              className={
                n === errorLine ? "yt-codearea-num yt-codearea-num-error" : "yt-codearea-num"
              }
            >
              {n}
            </div>
          ))}
        </div>
      </div>
      <textarea
        id={id}
        className="yt-codearea-text yt-code"
        rows={rows}
        value={value}
        placeholder={placeholder}
        readOnly={readOnly}
        onChange={onChange}
        onScroll={(e) => syncScroll(e.currentTarget.scrollTop)}
        onKeyDown={onKeyDown}
        spellCheck={false}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
      />
    </div>
  );
}
