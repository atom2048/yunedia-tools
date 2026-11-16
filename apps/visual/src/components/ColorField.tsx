import { useEffect, useState } from "react";
import { hexToRgb } from "@yunedia/core-color";

interface Props {
  id: string;
  label: string;
  /** Current color as #rrggbb. */
  value: string;
  onChange: (hex: string) => void;
}

/**
 * Compact color field: a native color swatch input plus an editable hex
 * text field, kept in sync. Invalid hex text is flagged but not applied.
 */
export default function ColorField({ id, label, value, onChange }: Props) {
  const [text, setText] = useState(value);
  const [invalid, setInvalid] = useState(false);
  const [focused, setFocused] = useState(false);

  // Sync from outside only while the user is not typing: a valid partial
  // value (e.g. the "#f80" shorthand) normalizes to a different string, and
  // overwriting the text mid-typing would corrupt further keystrokes.
  useEffect(() => {
    if (!focused) {
      setText(value);
      setInvalid(false);
    }
  }, [value, focused]);

  const commitText = (raw: string) => {
    setText(raw);
    const rgb = hexToRgb(raw);
    if (rgb) {
      setInvalid(false);
      onChange(
        `#${[rgb.r, rgb.g, rgb.b]
          .map((v) => Math.round(v).toString(16).padStart(2, "0"))
          .join("")}`,
      );
    } else {
      setInvalid(raw.trim() !== "");
    }
  };

  return (
    <div>
      <label className="yt-label" htmlFor={id}>
        {label}
      </label>
      <div className="yt-row" style={{ flexWrap: "nowrap" }}>
        <input
          type="color"
          aria-label={label}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "52px",
            height: "42px",
            padding: "2px",
            border: "1px solid var(--yt-border)",
            borderRadius: "8px",
            background: "var(--yt-surface)",
            cursor: "pointer",
            flexShrink: 0,
          }}
        />
        <input
          id={id}
          className="yt-input"
          type="text"
          value={text}
          spellCheck={false}
          autoComplete="off"
          onChange={(e) => commitText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            setText(value);
            setInvalid(false);
          }}
          style={{ fontFamily: "var(--yt-font-mono)" }}
        />
      </div>
      {invalid && (
        <p className="yt-error" role="alert" style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>
          #rrggbb
        </p>
      )}
    </div>
  );
}
