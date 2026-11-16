# Subtitle Editor & Converter

- **URL**: https://video.yunedia.com/subtitles (ja: /ja/subtitles)
- **Purpose**: Edit subtitle cues and convert between SRT and WebVTT, shift all cue timings, validate the cue list, and export a plain-text transcript.
- **Inputs**: Pasted subtitle text or a `.srt` / `.vtt` / `.txt` file; per-cue start/end/text edits; a shift amount in seconds.
- **Processing**: All logic is pure and unit-tested in `lib/subtitles.ts` (parse SRT/VTT with tolerance for cue identifiers, NOTE/STYLE/REGION blocks and cue settings; malformed blocks become warnings, never guesses; serialize SRT/VTT; `shiftCues` drops cues ending at or before 0 and clamps cues crossing 0; `validateCues` reports end-before-start, empty text, and overlaps by start order without auto-fixing) and `lib/time.ts` (timecode parse/format incl. >99 hours).
- **Limits**: VTT-only features (styling, positioning settings) are parsed past but not preserved on export. Cue time fields commit on blur and ignore unparseable input rather than corrupting the cue.
- **Storage**: Session storage only — the raw input text is kept as a draft via `@yunedia/state` (`yt-state:subtitle-editor:draft`, session backend), matching the registry's `SS` declaration. Parsed cues are never persisted.
- **Privacy**: Subtitle text never leaves the device; no network calls after page load.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[SRT / VTT text or file] --> B[parseSubtitles - cues + warnings]
  B --> C[Edit cues / shift all]
  C --> D[validateCues - issues list]
  D --> E[Download SRT / VTT / transcript .txt]
```
