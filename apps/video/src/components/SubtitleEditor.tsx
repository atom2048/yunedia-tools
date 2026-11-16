import { useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { usePersistentState } from "@yunedia/state/react";
import {
  parseSubtitles,
  serializeSrt,
  serializeVtt,
  shiftCues,
  sortCues,
  toTranscript,
  validateCues,
  type Cue,
} from "../lib/subtitles";
import { formatSrtTime, parseTimecode } from "../lib/time";
import { downloadBlob } from "../lib/files";
import { SUB_STR } from "./native-strings";

/**
 * Subtitle editor/converter. The raw text is kept as a session-storage
 * draft (per the registry's storage declaration); parsed cues live in
 * memory only. All parsing/shift/validation logic is in lib/subtitles.
 */
export default function SubtitleEditor({ locale }: { locale: Locale }) {
  const t = SUB_STR[locale] ?? SUB_STR.en;
  const [raw, setRaw] = usePersistentState<string>("subtitle-editor", "draft", "", { backend: "session" });
  const [cues, setCues] = useState<Cue[] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [shift, setShift] = useState("1");
  const [error, setError] = useState<string | null>(null);

  const issues = useMemo(() => (cues ? validateCues(cues) : []), [cues]);

  function parse() {
    if (raw.trim() === "") {
      setError(t.emptyError);
      return;
    }
    setError(null);
    const result = parseSubtitles(raw);
    setCues(result.cues);
    setWarnings(result.warnings);
  }

  async function loadFile(file: File) {
    const text = await file.text();
    setRaw(text);
    setError(null);
    const result = parseSubtitles(text);
    setCues(result.cues);
    setWarnings(result.warnings);
  }

  function updateCue(index: number, patch: Partial<Cue>) {
    setCues((prev) => (prev ? prev.map((c, i) => (i === index ? { ...c, ...patch } : c)) : prev));
  }

  function updateCueTime(index: number, field: "start" | "end", value: string) {
    const seconds = parseTimecode(value);
    if (seconds == null) return;
    updateCue(index, { [field]: seconds });
  }

  function applyShift() {
    if (!cues) return;
    const seconds = Number.parseFloat(shift);
    if (!Number.isFinite(seconds)) return;
    setCues(shiftCues(cues, seconds));
  }

  function addCue() {
    setCues((prev) => {
      const base = prev ?? [];
      const lastEnd = base.length > 0 ? base[base.length - 1].end : 0;
      return [...base, { start: lastEnd, end: lastEnd + 2, text: "" }];
    });
  }

  function download(kind: "srt" | "vtt" | "txt") {
    if (!cues) return;
    const sorted = sortCues(cues);
    if (kind === "srt") downloadBlob(new Blob([serializeSrt(sorted)], { type: "text/plain" }), "subtitles.srt");
    else if (kind === "vtt") downloadBlob(new Blob([serializeVtt(sorted)], { type: "text/vtt" }), "subtitles.vtt");
    else downloadBlob(new Blob([toTranscript(sorted)], { type: "text/plain" }), "transcript.txt");
  }

  return (
    <div>
      <div className="yt-field">
        <label htmlFor="se-input">{t.inputLabel}</label>
        <textarea
          id="se-input"
          rows={10}
          value={raw}
          placeholder={t.inputPlaceholder}
          onChange={(e) => setRaw(e.target.value)}
          style={{ fontFamily: "ui-monospace, monospace" }}
        />
        <span className="yt-note">{t.draftNote}</span>
      </div>
      <div className="yt-row">
        <label className="yt-btn yt-btn-ghost" style={{ cursor: "pointer" }}>
          {t.loadFile}
          <input
            type="file"
            accept=".srt,.vtt,.txt,text/plain"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void loadFile(f);
              e.target.value = "";
            }}
          />
        </label>
        <button type="button" className="yt-btn" onClick={parse}>
          {t.parseButton}
        </button>
      </div>
      {error ? (
        <p role="alert" style={{ color: "var(--yt-danger, #c0392b)" }}>
          {error}
        </p>
      ) : null}
      {warnings.length > 0 ? (
        <div className="yt-card" style={{ marginTop: "0.75rem" }}>
          <p style={{ fontWeight: 600, margin: "0 0 0.35rem" }}>{t.warningsLabel}</p>
          <ul style={{ margin: 0 }}>
            {warnings.map((w, i) => (
              <li key={i} className="yt-note">
                {w}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {cues ? (
        <div style={{ marginTop: "1rem" }}>
          <p style={{ fontWeight: 600 }}>
            {cues.length} {t.parsedLabel}
          </p>
          <div className="yt-row">
            <div className="yt-field" style={{ margin: 0 }}>
              <label htmlFor="se-shift">{t.shiftLabel}</label>
              <input id="se-shift" type="number" step={0.1} value={shift} onChange={(e) => setShift(e.target.value)} />
            </div>
            <button type="button" className="yt-btn yt-btn-ghost" onClick={applyShift}>
              {t.shiftButton}
            </button>
            <button type="button" className="yt-btn yt-btn-ghost" onClick={addCue}>
              {t.addCue}
            </button>
          </div>

          <div style={{ overflowX: "auto", marginTop: "0.75rem" }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>{t.startLabel}</th>
                  <th>{t.endLabel}</th>
                  <th>{t.textLabel}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cues.map((cue, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>
                      <input
                        type="text"
                        defaultValue={formatSrtTime(cue.start)}
                        key={`s-${i}-${cue.start}`}
                        onBlur={(e) => updateCueTime(i, "start", e.target.value)}
                        aria-label={`${t.startLabel} ${i + 1}`}
                        style={{ width: "7.5rem" }}
                      />
                    </td>
                    <td>
                      <input
                        type="text"
                        defaultValue={formatSrtTime(cue.end)}
                        key={`e-${i}-${cue.end}`}
                        onBlur={(e) => updateCueTime(i, "end", e.target.value)}
                        aria-label={`${t.endLabel} ${i + 1}`}
                        style={{ width: "7.5rem" }}
                      />
                    </td>
                    <td>
                      <textarea
                        rows={2}
                        value={cue.text}
                        onChange={(e) => updateCue(i, { text: e.target.value })}
                        aria-label={`${t.textLabel} ${i + 1}`}
                        style={{ minWidth: "16rem" }}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="yt-btn yt-btn-ghost"
                        onClick={() => setCues((prev) => (prev ? prev.filter((_, j) => j !== i) : prev))}
                      >
                        {t.deleteCue}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="yt-card" style={{ marginTop: "0.75rem" }}>
            <p style={{ fontWeight: 600, margin: "0 0 0.35rem" }}>{t.issuesLabel}</p>
            {issues.length === 0 ? (
              <p className="yt-note" style={{ margin: 0 }}>
                {t.noIssues}
              </p>
            ) : (
              <ul style={{ margin: 0 }}>
                {issues.map((issue, i) => (
                  <li key={i} className="yt-note">
                    {issue.message}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="yt-row" style={{ marginTop: "0.75rem" }}>
            <button type="button" className="yt-btn" onClick={() => download("srt")}>
              {t.exportSrt}
            </button>
            <button type="button" className="yt-btn" onClick={() => download("vtt")}>
              {t.exportVtt}
            </button>
            <button type="button" className="yt-btn yt-btn-ghost" onClick={() => download("txt")}>
              {t.exportTxt}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
