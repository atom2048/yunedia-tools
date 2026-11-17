import { useEffect, useState } from "react";
import { createTranslator, localePath, type Locale } from "@yunedia/i18n";
import { lt } from "@yunedia/tool-registry/localized";
import { iconSvgMarkup } from "@yunedia/ui/icons";
import { toolIcon } from "@yunedia/ui/tool-icons";
import FavoriteToggle from "./FavoriteToggle";
import { toolUrlFor } from "../lib/search";
import { useSearchIndex, type SearchIndexEntry } from "../lib/search-index";
import { readSavedWorkflows } from "../lib/studio-engine";
import {
  FAVORITES_KEY,
  WORKSPACE_RECENT_KEY,
  mergeRecentIds,
  parseIdList,
  parseRecentsCookie,
  parseStoredRecents,
  workflowSummaries,
  type WorkflowSummary,
} from "../lib/my-yunedia";
import type { MyYunediaContent } from "../i18n/content";

/**
 * My Yunedia dashboard island for /my (Phase P2).
 *
 * Consolidates only what this origin (tools.yunedia.com) itself
 * holds, reusing the exact sources the home page and workspace
 * already read: favorites from "yt-workspace-favorites", recents
 * from the shared "yunedia-tools-recents" cookie merged with the
 * workspace's "yt-workspace-recent" list, and saved Workflow Studio
 * workflows via studio-engine's validating reader. Everything is
 * read on-device at mount; nothing is sent anywhere. Data stored by
 * tools on their own subdomains cannot be read from here (browser
 * storage is per origin) — the page's static section links to those
 * tools instead. The "yt-search-misses" log is intentionally not
 * surfaced: it is an operator debugging aid, not user content.
 */

interface Props {
  locale: Locale;
  strings: MyYunediaContent;
}

type ResolvedTool = SearchIndexEntry & {
  nameText: string;
  descText: string;
  categoryText: string;
  url: string;
};

/**
 * The same card hierarchy as the shared ToolCard (UI-3): icon
 * chip from the one assignment map (tool-icons.ts, rendered via
 * iconSvgMarkup — the React-island path, so /my does not pull in
 * the component stylesheet), name, description, and the category
 * as the quiet bottom label. The pre-UI-3 card led with the
 * tool's hostname as a badge; that technical identifier is gone
 * here too. Markup and classes mirror ToolCard.astro exactly.
 */
function ToolCards({
  entries,
  inProgressLabel,
  notStartedLabel,
  addFavoriteLabel,
  removeFavoriteLabel,
  onToggleFavorite,
}: {
  entries: ResolvedTool[];
  inProgressLabel: string;
  notStartedLabel: string;
  addFavoriteLabel: string;
  removeFavoriteLabel: string;
  onToggleFavorite: (toolId: string, nowFavorite: boolean) => void;
}) {
  return (
    <div className="yt-grid">
      {entries.map((tool) => {
        const icon = (
          <span
            className="yt-tool-card-icon"
            aria-hidden="true"
            dangerouslySetInnerHTML={{
              __html: iconSvgMarkup(toolIcon(tool.id, tool.category), 22),
            }}
          />
        );
        // Card structure mirrors ToolCard.astro (UI-4): wrapper
        // div, stretched-link anchor, favourite toggle as a
        // sibling button. Toggling here writes the same store
        // and reports back so the sections stay consistent —
        // unstarring in the favourites section removes the card,
        // starring a recent adds it to the favourites section.
        const toggle = (
          <FavoriteToggle
            toolId={tool.id}
            toolName={tool.nameText}
            addLabel={addFavoriteLabel}
            removeLabel={removeFavoriteLabel}
            onToggle={onToggleFavorite}
          />
        );
        if (tool.available) {
          return (
            <div key={tool.id} className="yt-card yt-tool-card yt-tool-card-wrap">
              <a className="yt-tool-card-link" href={tool.url}>
                {icon}
                <h3 className="yt-tool-card-name">{tool.nameText}</h3>
                <p>{tool.descText}</p>
                <span className="yt-tool-card-cat">{tool.categoryText}</span>
              </a>
              {toggle}
            </div>
          );
        }
        return (
          <div key={tool.id} className="yt-card yt-tool-card yt-tool-card-wrap">
            <div className="yt-tool-card-body" aria-disabled="true">
              {icon}
              <h3 className="yt-tool-card-name">{tool.nameText}</h3>
              <p>{tool.descText}</p>
              <p className="yt-tool-card-status">
                {tool.status === "IN_PROGRESS" ? inProgressLabel : notStartedLabel}
              </p>
              <span className="yt-tool-card-cat">{tool.categoryText}</span>
            </div>
            {toggle}
          </div>
        );
      })}
    </div>
  );
}

function readLocal(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export default function MyYunedia({ locale, strings }: Props) {
  const index = useSearchIndex();
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowSummary[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setFavoriteIds(parseIdList(readLocal(FAVORITES_KEY)));
    setRecentIds(
      mergeRecentIds(
        parseRecentsCookie(document.cookie),
        parseStoredRecents(readLocal(WORKSPACE_RECENT_KEY)),
      ),
    );
    setWorkflows(workflowSummaries(readSavedWorkflows()));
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
        categoryText: lt(entry.categoryName, locale),
        url: toolUrlFor(entry.subdomain, entry.path, locale),
      }));

  const favorites = resolve(favoriteIds);
  const recents = resolve(recentIds);
  const studioUrl = localePath(locale, "/workspace");
  const t = createTranslator(locale);
  const onToggleFavorite = (toolId: string, nowFavorite: boolean) => {
    setFavoriteIds((prev) =>
      nowFavorite
        ? prev.includes(toolId)
          ? prev
          : [...prev, toolId]
        : prev.filter((id) => id !== toolId),
    );
  };

  if (favorites.length === 0 && recents.length === 0 && workflows.length === 0) {
    return (
      <section className="yt-section">
        <p>{strings.emptyNote}</p>
      </section>
    );
  }

  return (
    <>
      {favorites.length > 0 ? (
        <section className="yt-section">
          <h2>{strings.favoritesHeading}</h2>
          <ToolCards
            entries={favorites}
            inProgressLabel={strings.inProgressLabel}
            notStartedLabel={strings.notStartedLabel}
            addFavoriteLabel={t("tool.addFavorite")}
            removeFavoriteLabel={t("tool.removeFavorite")}
            onToggleFavorite={onToggleFavorite}
          />
        </section>
      ) : null}
      {recents.length > 0 ? (
        <section className="yt-section">
          <h2>{strings.recentsHeading}</h2>
          <ToolCards
            entries={recents}
            inProgressLabel={strings.inProgressLabel}
            notStartedLabel={strings.notStartedLabel}
            addFavoriteLabel={t("tool.addFavorite")}
            removeFavoriteLabel={t("tool.removeFavorite")}
            onToggleFavorite={onToggleFavorite}
          />
        </section>
      ) : null}
      {workflows.length > 0 ? (
        <section className="yt-section">
          <h2>{strings.workflowsHeading}</h2>
          <ul>
            {workflows.map((workflow) => (
              <li key={workflow.name}>
                <strong>{workflow.name}</strong>
                {" — "}
                {strings.stepsLabel.replace(
                  "__COUNT__",
                  String(workflow.stepCount),
                )}
                {" · "}
                <a href={studioUrl}>{strings.openStudioLabel}</a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
