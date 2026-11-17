import { useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

/**
 * Whether a file matches an `accept` list. Supports the three
 * token forms the attribute itself allows: extensions (".pdf"),
 * wildcard media types ("image/*") and exact media types
 * ("application/pdf"). Pure — exported for unit tests.
 */
export function fileMatchesAccept(
  file: { name: string; type: string },
  accept: string,
): boolean {
  const tokens = accept
    .split(",")
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) return name.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
}

export interface FileDropzoneProps {
  /** Called with the accepted files only. */
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  /** Main call to action, e.g. "Drop files here or click to choose". */
  label: ReactNode;
  /** Constraints line, e.g. "PDF or images, up to 50 MB". */
  hint?: string;
  /** External error (e.g. processing failed), shown under the zone. */
  error?: string;
  /**
   * Per-file validation beyond `accept`; return an error message
   * to reject the file, null to accept. Messages are the caller's
   * copy, so they localize with the tool.
   */
  validate?: (file: File) => string | null;
  /** Message prefix for files rejected by `accept`. */
  unsupportedMessage?: string;
  className?: string;
}

/**
 * The one file-intake surface (UX_AUDIT §4 #6: the .yt-dropzone
 * class was shared but the drag logic was hand-rolled per tool
 * and the drag-active style existed in exactly one app's
 * stylesheet). Drag, paste-by-click and keyboard all go through
 * the real file input, which covers the whole zone: clicking
 * anywhere opens the picker, Tab reaches the input, and the
 * zone's :focus-within ring shows where focus is. Rejections are
 * surfaced by name with role="alert" — never silently dropped.
 */
export function FileDropzone({
  onFiles,
  accept,
  multiple = true,
  disabled = false,
  label,
  hint,
  error,
  validate,
  unsupportedMessage = "Unsupported file type",
  className,
}: FileDropzoneProps) {
  const inputId = useId();
  const labelId = `${inputId}-label`;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [internalError, setInternalError] = useState<string | null>(null);

  const shownError = error ?? internalError;

  const handleFiles = (list: FileList | File[]) => {
    const files = Array.from(list);
    if (files.length === 0) return;
    const accepted: File[] = [];
    const problems: string[] = [];
    for (const file of files) {
      if (accept && !fileMatchesAccept(file, accept)) {
        problems.push(`${file.name} — ${unsupportedMessage}`);
        continue;
      }
      const problem = validate?.(file) ?? null;
      if (problem) {
        problems.push(`${file.name} — ${problem}`);
        continue;
      }
      accepted.push(file);
    }
    setInternalError(problems.length > 0 ? problems.join("; ") : null);
    if (accepted.length > 0) {
      onFiles(multiple ? accepted : accepted.slice(0, 1));
    }
  };

  const classes = [
    "yt-dropzone",
    "ytui-dropzone",
    dragActive ? "ytui-dropzone--active" : "",
    disabled ? "ytui-dropzone--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <div
        className={classes}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragActive(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget === event.target) setDragActive(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragActive(false);
          if (!disabled) handleFiles(event.dataTransfer.files);
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          className="ytui-dropzone-input"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-labelledby={labelId}
          aria-describedby={
            [hint ? hintId : null, shownError ? errorId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
          onChange={(event) => {
            handleFiles(event.target.files ?? []);
            // Reset so choosing the same file again re-fires change.
            event.target.value = "";
          }}
        />
        <span className="ytui-dropzone-icon" aria-hidden="true">
          <Icon name="upload" size={28} />
        </span>
        <span className="ytui-dropzone-label" id={labelId}>
          {label}
        </span>
        {hint ? (
          <span className="ytui-dropzone-hint" id={hintId}>
            {hint}
          </span>
        ) : null}
      </div>
      {shownError ? (
        <p role="alert" className="ytui-dropzone-error" id={errorId}>
          <Icon name="alert" size={14} className="ytui-field-msg-icon" />
          <span>{shownError}</span>
        </p>
      ) : null}
    </div>
  );
}
