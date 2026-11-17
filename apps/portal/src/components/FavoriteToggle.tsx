import { useEffect, useState } from "react";
import { iconSvgMarkup } from "@yunedia/ui/icons";
import { FAVORITES_KEY, parseIdList } from "../lib/my-yunedia";

/**
 * The favourite star toggle for React-rendered tool cards
 * (ToolSearch results, /my cards) — the same control
 * ToolCard.astro renders statically on the Astro pages.
 *
 * Storage contract (shared with the Workspace page, which owns
 * the store): localStorage "yt-workspace-favorites" holds a JSON
 * array of tool-id strings; adding appends, removing filters —
 * the exact read/write shape Workspace.tsx uses. No second
 * store, no migration: a star set here is the same favourite the
 * Workspace, the home rail and /my all read.
 *
 * The button carries the shared .yt-icon-btn + .yt-fav-toggle
 * classes, so its 44px target, corner placement and focus ring
 * are the shared ones from global.css. State is per-card but
 * re-reads the store on mount and on cross-tab `storage` events;
 * `onToggle` lets a parent list (the /my favourites section)
 * react in the same tab.
 */
export function readFavoriteIds(): string[] {
  try {
    return parseIdList(localStorage.getItem(FAVORITES_KEY));
  } catch {
    return [];
  }
}

export function writeFavoriteIds(ids: string[]): void {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
    // Storage full or blocked: in-memory state still works this session.
  }
}

export default function FavoriteToggle({
  toolId,
  toolName,
  addLabel,
  removeLabel,
  onToggle,
}: {
  toolId: string;
  toolName: string;
  addLabel: string;
  removeLabel: string;
  onToggle?: (toolId: string, nowFavorite: boolean) => void;
}) {
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    const sync = () => setIsFavorite(readFavoriteIds().includes(toolId));
    sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === FAVORITES_KEY) sync();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [toolId]);

  const toggle = () => {
    const ids = readFavoriteIds();
    const next = ids.includes(toolId)
      ? ids.filter((f) => f !== toolId)
      : [...ids, toolId];
    writeFavoriteIds(next);
    setIsFavorite(next.includes(toolId));
    onToggle?.(toolId, next.includes(toolId));
  };

  return (
    <button
      type="button"
      className="yt-icon-btn yt-fav-toggle"
      data-fav-toggle={toolId}
      aria-pressed={isFavorite}
      aria-label={`${isFavorite ? removeLabel : addLabel}: ${toolName}`}
      title={isFavorite ? removeLabel : addLabel}
      onClick={toggle}
    >
      <span
        aria-hidden="true"
        dangerouslySetInnerHTML={{
          __html: iconSvgMarkup(isFavorite ? "star-filled" : "star", 20),
        }}
      />
    </button>
  );
}
