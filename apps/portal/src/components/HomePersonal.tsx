import { useEffect, useState } from "react";
import { localePath, type Locale } from "@yunedia/i18n";
import { lt } from "@yunedia/tool-registry/localized";
import { iconSvgMarkup } from "@yunedia/ui/icons";
import { toolIcon } from "@yunedia/ui/tool-icons";
import { toolUrlFor } from "../lib/search";
import { useSearchIndex, type SearchIndexEntry } from "../lib/search-index";

/**
 * Personal entry points on the portal home (UI-3): one fixed-height
 * rail holding the Workspace entry card, the visitor's recently
 * used tools (from the shared "yunedia-tools-recents" cookie, so
 * it works across subdomains) and their favorites (from the same
 * localStorage key the workspace uses, "yt-workspace-favorites").
 * Storage holds tool ids only; names, descriptions and URLs are
 * resolved from the shared /search-index.json.
 *
 * The rail's height never depends on the entries: the section is
 * server-rendered at its final size with skeleton chips where the
 * personal cards will land, and hydration swaps the chips for the
 * real cards in the same boxes — nothing below the section moves.
 * (The pre-UI-3 sections rendered nothing until storage and the
 * index had arrived, then pushed the page down; UX_AUDIT F9.)
 * A visitor with no recents and no favorites gets the Workspace
 * card alone — an entry point, not an empty box.
 */

const RECENTS_COOKIE = "yunedia-tools-recents";
const FAVORITES_KEY = "yt-workspace-favorites";
const RECENT_MAX = 8;
/** Rail capacity for tool cards; anything beyond links to /my. */
const RAIL_MAX = 12;

interface Props {
  locale: Locale;
  yourToolsLabel: string;
  workspaceLabel: string;
  workspaceBlurb: string;
  myLabel: string;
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
  categoryText: string;
  url: string;
  favorite: boolean;
};

function MiniCard({
  tool,
  inProgressLabel,
  notStartedLabel,
}: {
  tool: ResolvedTool;
  inProgressLabel: string;
  notStartedLabel: string;
}) {
  const icon = (
    <span
      className="yt-mini-card-icon"
      dangerouslySetInnerHTML={{
        __html: iconSvgMarkup(toolIcon(tool.id, tool.category), 20),
      }}
    />
  );
  const text = (
    <span className="yt-mini-card-text">
      <span className="yt-mini-card-name">{tool.nameText}</span>
      <span className="yt-mini-card-sub">
        {tool.available
          ? tool.categoryText
          : tool.status === "IN_PROGRESS"
            ? inProgressLabel
            : notStartedLabel}
      </span>
    </span>
  );
  const star = tool.favorite ? (
    <span
      className="yt-mini-card-star"
      dangerouslySetInnerHTML={{ __html: iconSvgMarkup("star-filled", 14) }}
    />
  ) : null;
  if (tool.available) {
    return (
      <a className="yt-mini-card" href={tool.url}>
        {icon}
        {text}
        {star}
      </a>
    );
  }
  return (
    <div className="yt-mini-card" aria-disabled="true">
      {icon}
      {text}
      {star}
    </div>
  );
}

export default function HomePersonal({
  locale,
  yourToolsLabel,
  workspaceLabel,
  workspaceBlurb,
  myLabel,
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

  const loaded = ready && index !== null;

  let cards: ResolvedTool[] = [];
  let overflow = false;
  if (loaded && index) {
    const byId = new Map(index.map((entry) => [entry.id, entry]));
    const favoriteSet = new Set(favoriteIds);
    const orderedIds = [
      ...recentIds,
      ...favoriteIds.filter((id) => !recentIds.includes(id)),
    ];
    const resolved = orderedIds
      .map((id) => byId.get(id))
      .filter((entry): entry is SearchIndexEntry => entry !== undefined)
      .map((entry) => ({
        ...entry,
        nameText: lt(entry.name, locale),
        categoryText: lt(entry.categoryName, locale),
        url: toolUrlFor(entry.subdomain, entry.path, locale),
        favorite: favoriteSet.has(entry.id),
      }));
    overflow = resolved.length > RAIL_MAX;
    cards = resolved.slice(0, RAIL_MAX);
  }

  return (
    <section className="yt-section" data-personal-section>
      <h2>{yourToolsLabel}</h2>
      <div className="yt-rail">
        <a
          className="yt-mini-card yt-mini-card-wide"
          href={localePath(locale, "/workspace")}
        >
          <span
            className="yt-mini-card-icon"
            dangerouslySetInnerHTML={{
              __html: iconSvgMarkup("folder-open", 20),
            }}
          />
          <span className="yt-mini-card-text">
            <span className="yt-mini-card-name">{workspaceLabel}</span>
            <span className="yt-mini-card-sub yt-mini-card-sub-wrap">
              {workspaceBlurb}
            </span>
          </span>
        </a>
        {loaded ? (
          <>
            {cards.map((tool) => (
              <MiniCard
                key={tool.id}
                tool={tool}
                inProgressLabel={inProgressLabel}
                notStartedLabel={notStartedLabel}
              />
            ))}
            {overflow ? (
              <a className="yt-mini-card" href={localePath(locale, "/my")}>
                <span
                  className="yt-mini-card-icon"
                  dangerouslySetInnerHTML={{
                    __html: iconSvgMarkup("arrow-right", 20),
                  }}
                />
                <span className="yt-mini-card-text">
                  <span className="yt-mini-card-name">{myLabel}</span>
                  <span className="yt-mini-card-sub">{yourToolsLabel}</span>
                </span>
              </a>
            ) : null}
          </>
        ) : (
          <>
            <span className="yt-mini-skeleton" aria-hidden="true" />
            <span className="yt-mini-skeleton" aria-hidden="true" />
            <span className="yt-mini-skeleton" aria-hidden="true" />
          </>
        )}
      </div>
    </section>
  );
}
