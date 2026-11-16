/**
 * Pure readers for the My Yunedia dashboard (/my, Phase P2).
 *
 * The dashboard consolidates only what the portal origin itself
 * legitimately holds — the same sources the home page and the
 * workspace already use, no parallel storage:
 *
 * - favorites: localStorage "yt-workspace-favorites" (tool ids),
 *   written by the workspace star toggles;
 * - recents: the shared "yunedia-tools-recents" cookie (tool ids,
 *   written by every app via the shared chrome) merged with the
 *   workspace's own localStorage "yt-workspace-recent" entries;
 * - saved Workflow Studio workflows: localStorage
 *   "yt-workspace-workflows", read through studio-engine's
 *   validating reader.
 *
 * Data stored by tools on their own subdomains is NOT read here —
 * browser storage is per origin, so it cannot be, and the page
 * links to those tools instead of implying otherwise. The
 * "yt-search-misses" log is deliberately not surfaced: it is an
 * operator debugging aid, not user content.
 *
 * Everything in this module is a pure function of its inputs so it
 * can be unit-tested without a DOM.
 */
import type { SavedWorkflow } from "./studio-engine";

export const RECENTS_COOKIE = "yunedia-tools-recents";
export const FAVORITES_KEY = "yt-workspace-favorites";
export const WORKSPACE_RECENT_KEY = "yt-workspace-recent";
export const RECENT_MAX = 8;

/** Tool ids from the shared recents cookie header value. */
export function parseRecentsCookie(cookieHeader: string): string[] {
  try {
    const match = cookieHeader.match(
      new RegExp(`(?:^|; )${RECENTS_COOKIE}=([^;]*)`),
    );
    if (!match) return [];
    const parsed: unknown = JSON.parse(decodeURIComponent(match[1]));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((value): value is string => typeof value === "string")
      .slice(0, RECENT_MAX);
  } catch {
    return [];
  }
}

/** Tool ids from a JSON string-array storage value (favorites). */
export function parseIdList(raw: string | null): string[] {
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (value): value is string => typeof value === "string",
    );
  } catch {
    return [];
  }
}

/**
 * Tool ids from the workspace's recent list: an array of
 * { id, at } entries, most recent first. Malformed entries are
 * skipped, mirroring the workspace's own reader.
 */
export function parseStoredRecents(raw: string | null): string[] {
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const ids: string[] = [];
    for (const entry of parsed) {
      if (typeof entry !== "object" || entry === null) continue;
      const id = (entry as Record<string, unknown>).id;
      if (typeof id === "string") ids.push(id);
    }
    return ids;
  } catch {
    return [];
  }
}

/**
 * Merge two recent-id lists: primary entries first (they carry the
 * fresher, cross-subdomain signal), then secondary entries not
 * already present; duplicates removed, order preserved, capped.
 */
export function mergeRecentIds(
  primary: readonly string[],
  secondary: readonly string[],
  max: number = RECENT_MAX,
): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const id of [...primary, ...secondary]) {
    if (seen.has(id)) continue;
    seen.add(id);
    merged.push(id);
    if (merged.length >= max) break;
  }
  return merged;
}

export interface WorkflowSummary {
  name: string;
  stepCount: number;
}

/** Display summary for one saved workflow: its name and step count. */
export function workflowSummaries(
  workflows: readonly SavedWorkflow[],
): WorkflowSummary[] {
  return workflows.map((workflow) => ({
    name: workflow.name,
    stepCount: workflow.steps.length,
  }));
}
