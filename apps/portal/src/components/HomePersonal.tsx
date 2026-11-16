import { useEffect, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { lt } from "@yunedia/tool-registry";
import { toolUrlFor } from "../lib/search";
import { useSearchIndex, type SearchIndexEntry } from "../lib/search-index";

/**
 * Personal sections on the portal home: recently used tools (from the
 * shared "yunedia-tools-recents" cookie, so it works across subdomains)
 * and favorites (from the same localStorage key the workspace uses,
 * "yt-workspace-favorites"). Storage holds tool ids only; names,
 * descriptions and URLs are resolved from the shared
 * /search-index.json. Each section renders only when it has entries,
 * and nothing is rendered before the client has read storage and the
 * index has loaded.
 */

const RECENTS_COOKIE = "yunedia-tools-recents";
const FAVORITES_KEY = "yt-workspace-favorites";
const RECENT_MAX = 8;

interface Props {
  locale: Locale;
  recentLabel: string;
  favoritesLabel: string;
  inProgressLabel: string;
  notStartedLabel: string;
}

function readRecents(): string[] {
  try {
    const match = document.cookie.match(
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

function readFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (value): value is string => typeof value === "string",
    );
  } catch {
    return [];
  }
}

type ResolvedTool = SearchIndexEntry & {
  nameText: string;
  descText: string;
  url: string;
};

function ToolCards({
  entries,
  inProgressLabel,
  notStartedLabel,
}: {
  entries: ResolvedTool[];
  inProgressLabel: string;
  notStartedLabel: string;
}) {
  return (
    <div className="yt-grid">
      {entries.map((tool) => {
        const host = new URL(tool.url).host;
        if (tool.available) {
          return (
            <a key={tool.id} className="yt-card" href={tool.url}>
              <span className="yt-badge">{host}</span>
              <h3>{tool.nameText}</h3>
              <p>{tool.descText}</p>
            </a>
          );
        }
        return (
          <div key={tool.id} className="yt-card" aria-disabled="true">
            <span className="yt-badge">{host}</span>
            <h3>{tool.nameText}</h3>
            <p>{tool.descText}</p>
            <p className="yt-muted">
              {tool.status === "IN_PROGRESS" ? inProgressLabel : notStartedLabel}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export default function HomePersonal({
  locale,
  recentLabel,
  favoritesLabel,
  inProgressLabel,
  notStartedLabel,
}: Props) {
  const index = useSearchIndex();
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRecentIds(readRecents());
    setFavoriteIds(readFavorites());
    setReady(true);
  }, []);

  if (!ready || !index) return null;

  const byId = new Map(index.map((entry) => [entry.id, entry]));
  const resolve = (ids: string[]): ResolvedTool[] =>
    ids
      .map((id) => byId.get(id))
      .filter((entry): entry is SearchIndexEntry => entry !== undefined)
      .map((entry) => ({
        ...entry,
        nameText: lt(entry.name, locale),
        descText: lt(entry.description, locale),
        url: toolUrlFor(entry.subdomain, entry.path, locale),
      }));

  const recents = resolve(recentIds);
  const favorites = resolve(favoriteIds);

  if (recents.length === 0 && favorites.length === 0) return null;

  return (
    <>
      {recents.length > 0 ? (
        <section className="yt-section">
          <h2>{recentLabel}</h2>
          <ToolCards
            entries={recents}
            inProgressLabel={inProgressLabel}
            notStartedLabel={notStartedLabel}
          />
        </section>
      ) : null}
      {favorites.length > 0 ? (
        <section className="yt-section">
          <h2>{favoritesLabel}</h2>
          <ToolCards
            entries={favorites}
            inProgressLabel={inProgressLabel}
            notStartedLabel={notStartedLabel}
          />
        </section>
      ) : null}
    </>
  );
}
