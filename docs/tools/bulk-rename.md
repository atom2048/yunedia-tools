# Bulk Rename

- **URL**: https://image.yunedia.com/bulk-rename (ja: /ja/bulk-rename)
- **Purpose**: Rename many files at once — prefix/suffix, find-and-replace, sequential numbering — preview every new name, then download a ZIP with the renamed copies and a mapping CSV. (Hosted on the image subdomain because the media app's deploy prefix set is fixed to pdf/image/closet; the tool itself works with any file type.)
- **Inputs**: Any number of files of any type, plus the pattern options.
- **Processing**: The pure planner `src/lib/bulk-rename.ts` (unit-tested) computes the plan. Find-and-replace is literal, replaces every occurrence, and applies to the base name only — the extension (after the last dot; dotfiles have none) is never touched. Numbering inserts `NNN-` before the base name or `-NNN` after it, zero-padded to the chosen width, starting from the chosen start value. A pattern that would erase the whole base name falls back to the original base name.
- **Collision rule (deterministic, stated on the page)**: Files whose names do not change reserve their names first and are never suffixed. A changed file whose planned name is taken — by an unchanged file or by an earlier file's final name — gets ` (2)`, ` (3)`, … appended before the extension until the name is free, in input order. The preview always shows the final names, so what you see is exactly what lands in the ZIP.
- **Output**: A ZIP built with the media app's STORE writer (`src/lib/zip.ts`) containing the renamed copies (bytes read locally via `arrayBuffer()`) plus `rename-map.csv` with `old_name,new_name` rows, serialized with the formula-injection guard (a name starting with `=`, `+`, `-`, `@` gets an apostrophe prefix in the CSV only — the file names themselves are unchanged).
- **Limits**: Everything is held in memory; extremely large file sets can exhaust browser memory, and the page reports a generic error if the ZIP cannot be built. The tool cannot rename files in place — browsers cannot modify files on the device — so it delivers renamed copies.
- **Storage**: None. File bodies are never persisted; the page warns before leaving with files selected.
- **Privacy**: Files are read locally and never uploaded.
- **Ads**: Disabled on this page (registry `ads: false`).

```mermaid
flowchart LR
  A[Files + pattern options] --> B[planRenames: pure planner]
  B --> C[Live preview: old name to new name]
  C --> D[Read file bytes locally]
  D --> E[buildZip: renamed copies + rename-map.csv]
  E --> F[Download renamed-files.zip]
```
