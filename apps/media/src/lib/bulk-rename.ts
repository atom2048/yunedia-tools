/**
 * Pure rename planning for the Bulk File Rename tool.
 *
 * Given the original file names and the pattern options, computes
 * the new name of every file without touching the file system (the
 * tool delivers the renamed copies in a ZIP download; originals are
 * never modified).
 *
 * Collision rule (deterministic, applied in input order): a file
 * whose name does not change keeps its name and can never be pushed
 * aside. For files that do change, if the planned name is already
 * taken — by an unchanged file or by an earlier file's final name —
 * " (2)", " (3)", … is appended before the extension until the name
 * is free.
 */

export interface RenameOptions {
  /** Text prepended to every base name. */
  prefix: string;
  /** Text appended to every base name (before the extension). */
  suffix: string;
  /** Literal text to find in the base name (empty = no replacement). */
  find: string;
  /** Replacement for every occurrence of `find`. */
  replace: string;
  /** Whether to add a sequential number. */
  numbering: boolean;
  /** First sequence number. */
  numberStart: number;
  /** Zero-pad width for the number (0 or 1 = no padding). */
  numberPadding: number;
  /** Where the number goes: before the name or after it. */
  numberPosition: "prefix" | "suffix";
}

export const DEFAULT_RENAME_OPTIONS: RenameOptions = {
  prefix: "",
  suffix: "",
  find: "",
  replace: "",
  numbering: false,
  numberStart: 1,
  numberPadding: 3,
  numberPosition: "prefix",
};

export interface RenamePlanItem {
  oldName: string;
  newName: string;
  changed: boolean;
}

/** Splits "report.final.pdf" into ["report.final", ".pdf"]. */
export function splitName(name: string): [base: string, ext: string] {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ""];
}

function plannedName(name: string, index: number, options: RenameOptions): string {
  const [rawBase, ext] = splitName(name);
  let base = rawBase;
  if (options.find) {
    base = base.split(options.find).join(options.replace);
  }
  base = `${options.prefix}${base}${options.suffix}`;
  if (options.numbering) {
    const num = String(options.numberStart + index).padStart(
      Math.max(0, options.numberPadding),
      "0",
    );
    base =
      options.numberPosition === "prefix" ? `${num}-${base}` : `${base}-${num}`;
  }
  // A pattern that erases the whole base (e.g. find = the entire
  // name) falls back to the original base rather than producing a
  // nameless file.
  if (!base) base = rawBase;
  return `${base}${ext}`;
}

/** Computes the rename plan for `names`, in input order. */
export function planRenames(names: string[], options: RenameOptions): RenamePlanItem[] {
  const planned = names.map((name, i) => plannedName(name, i, options));
  // Unchanged files reserve their names first and are never suffixed.
  const used = new Set<string>();
  names.forEach((name, i) => {
    if (planned[i] === name) used.add(name);
  });
  return names.map((oldName, i) => {
    let candidate = planned[i]!;
    if (candidate !== oldName) {
      if (used.has(candidate)) {
        const [base, ext] = splitName(candidate);
        let n = 2;
        while (used.has(`${base} (${n})${ext}`)) n++;
        candidate = `${base} (${n})${ext}`;
      }
      used.add(candidate);
    }
    return { oldName, newName: candidate, changed: candidate !== oldName };
  });
}
