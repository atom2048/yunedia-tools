import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  OVERLAY_EXIT_MS,
  useExitPresence,
  useOverlayFocus,
} from "@yunedia/ui/react/dialog";
import { localePath, type Locale } from "@yunedia/i18n";
import { lt, type LocalizedText } from "@yunedia/tool-registry/localized";
import {
  recordSearchMiss,
  searchTools,
  suggestTools,
  toolUrlFor,
} from "../lib/search";
import {
  getCachedSearchIndex,
  loadSearchIndex,
  type SearchIndexEntry,
} from "../lib/search-index";

/** One entry of the generated /search-index.json (see scripts/gen-search-index.mjs). */
export type PaletteIndexEntry = SearchIndexEntry;

interface Props {
  locale: Locale;
  placeholder: string;
  noResults: string;
  didYouMeanLabel: string;
  browseLabel: string;
  recentLabel: string;
  /** Template with a "{count}" placeholder, e.g. "{count} tools". */
  resultsLabel: string;
  inProgressLabel: string;
  notStartedLabel: string;
}

const MAX_RESULTS = 12;
const RECENTS_COOKIE = "yunedia-tools-recents";

/** Tool ids from the shared recents cookie, newest first. */
function readRecents(): string[] {
  try {
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${RECENTS_COOKIE}=([^;]*)`),
    );
    if (!match) return [];
    const parsed: unknown = JSON.parse(decodeURIComponent(match[1]));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (value): value is string => typeof value === "string",
    );
  } catch {
    return [];
  }
}

export default function CommandPalette({
  locale,
  placeholder,
  noResults,
  didYouMeanLabel,
  browseLabel,
  recentLabel,
  resultsLabel,
  inProgressLabel,
  notStartedLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<PaletteIndexEntry[] | null>(
    getCachedSearchIndex(),
  );
  const [recents, setRecents] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const openRef = useRef(false);

  useEffect(() => {
    openRef.current = open;
  }, [open ]);

  const openPalette = useCallback(() => {
    setQuery("");
    setActive(0);
    setRecents(readRecents());
    setOpen(true);
    const cached = getCachedSearchIndex();
    if (cached) {
      setIndex(cached);
    } else {
      loadSearchIndex()
        .then((data) => setIndex(data))
        .catch(() => setIndex([]));
    }
  }, []);

  const closePalette = useCallback(() => setOpen(false), []);

  // Shared overlay contract (UI-3 extraction): the hook owns
  // initial focus (the input carries data-autofocus), the Tab
  // trap, Escape, the body scroll lock, and focus restoration to
  // the opener; exit presence keeps the panel mounted for one
  // --yt-motion-base tail with `closing` set, inert meanwhile.
  // The Dialog component itself is not used: its shell is a
  // titled header + close button, while the palette is a
  // combobox surface whose first element is the search input.
  // The hooks are imported from the Dialog module directly (not
  // the @yunedia/ui/react barrel) so pages that mount the
  // palette do not pull in the component stylesheet.
  const panelRef = useOverlayFocus<HTMLDivElement>(open, closePalette);
  const { mounted, closing } = useExitPresence(open, OVERLAY_EXIT_MS);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (openRef.current) {
          setOpen(false);
        } else {
          openPalette();
        }
      }
    };
    const onOpenEvent = () => openPalette();
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("yt:open-palette", onOpenEvent);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("yt:open-palette", onOpenEvent);
    };
  }, [openPalette]);

  const results = useMemo(() => {
    if (!index) return [];
    if (query.trim().length === 0) {
      const byId = new Map(index.map((entry) => [entry.id, entry]));
      const recentEntries = recents
        .map((id) => byId.get(id))
        .filter((entry): entry is PaletteIndexEntry => entry !== undefined);
      const recentIds = new Set(recentEntries.map((entry) => entry.id));
      const rest = index.filter((entry) => !recentIds.has(entry.id));
      return [...recentEntries, ...rest].slice(0, MAX_RESULTS);
    }
    return searchTools(index, query, locale).slice(0, MAX_RESULTS);
  }, [index, query, locale, recents]);

  // Category list for the zero-result state, in registry order (the
  // index is generated in registry order, so first appearance matches).
  const categories = useMemo<{ id: string; name: LocalizedText }[]>(() => {
    if (!index) return [];
    const seen = new Map<string, LocalizedText>();
    for (const entry of index) {
      if (!seen.has(entry.category)) seen.set(entry.category, entry.categoryName);
    }
    return [...seen].map(([id, name]) => ({ id, name }));
  }, [index]);

  const searchingNow = query.trim().length > 0;
  const suggestions = useMemo(() => {
    if (!index || !searchingNow || results.length > 0) return [];
    return suggestTools(query, index, 3);
  }, [index, query, searchingNow, results]);

  // Keep a local-only log of queries that matched nothing (see
  // recordSearchMiss in lib/search — nothing leaves the device).
  // Debounced so half-typed queries are not recorded.
  useEffect(() => {
    if (!open || !searchingNow || !index || index.length === 0) return;
    if (results.length > 0) return;
    const timer = window.setTimeout(() => recordSearchMiss(query), 800);
    return () => window.clearTimeout(timer);
  }, [open, searchingNow, index, results, query]);

  useEffect(() => {
    setActive(0);
  }, [query, open]);

  useEffect(() => {
    const item = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${active}"]`,
    );
    item?.scrollIntoView({ block: "nearest" });
  }, [active]);

  if (!mounted) return null;

  const showRecentHeading =
    query.trim().length === 0 &&
    recents.length > 0 &&
    results.length > 0 &&
    recents.includes(results[0].id);
  const searching = query.trim().length > 0;

  const goTo = (entry: PaletteIndexEntry) => {
    if (!entry.available) return;
    window.location.href = toolUrlFor(entry.subdomain, entry.path, locale);
  };

  const onInputKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((prev) => Math.min(prev + 1, results.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((prev) => Math.max(prev - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const entry = results[active];
      if (entry) goTo(entry);
    }
    // Escape is handled by useOverlayFocus (document-level,
    // capture + stopPropagation), so it never reaches this
    // handler while the palette is open.
  };

  return (
    <div
      className="yt-palette-overlay"
      data-state={closing ? "closing" : "open"}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closePalette();
      }}
    >
      <div
        ref={panelRef}
        className="yt-palette"
        role="dialog"
        aria-modal="true"
        aria-label={placeholder}
        data-state={closing ? "closing" : "open"}
        inert={closing}
      >
        <input
          data-autofocus
          className="yt-palette-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onInputKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          role="combobox"
          aria-expanded="true"
          aria-controls="yt-palette-list"
          aria-activedescendant={
            results[active] ? `yt-palette-opt-${results[active].id}` : undefined
          }
        />
        {searching && index && results.length > 0 ? (
          <p className="yt-palette-count" role="status">
            {resultsLabel.replace("{count}", String(results.length))}
          </p>
        ) : null}
        {index && results.length === 0 ? (
          <div className="yt-palette-empty">
            <p>{noResults}</p>
            {suggestions.length > 0 ? (
              <>
                <p className="yt-palette-heading">{didYouMeanLabel}</p>
                <ul className="yt-palette-list">
                  {suggestions.map((entry) => {
                    const name = lt(entry.name, locale);
                    const desc = lt(entry.description, locale);
                    const categoryName = lt(entry.categoryName, locale);
                    const content = (
                      <>
                        <span className="yt-palette-item-main">
                          <span className="yt-palette-item-name">{name}</span>
                          <span className="yt-palette-item-desc">{desc}</span>
                        </span>
                        <span className="yt-badge">{categoryName}</span>
                      </>
                    );
                    return (
                      <li key={entry.id}>
                        {entry.available ? (
                          <a
                            className="yt-palette-item"
                            href={toolUrlFor(entry.subdomain, entry.path, locale)}
                            onClick={() => closePalette()}
                          >
                            {content}
                          </a>
                        ) : (
                          <div className="yt-palette-item" aria-disabled="true">
                            {content}
                            <span className="yt-muted">
                              {entry.status === "IN_PROGRESS"
                                ? inProgressLabel
                                : notStartedLabel}
                            </span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : null}
            {searching && categories.length > 0 ? (
              <>
                <p className="yt-palette-heading">{browseLabel}</p>
                <div className="yt-row">
                  {categories.map((cat) => (
                    <a
                      key={cat.id}
                      className="yt-btn"
                      href={`${localePath(locale, "/")}#category-${cat.id}`}
                    >
                      {lt(cat.name, locale)}
                    </a>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        ) : (
          <ul className="yt-palette-list" id="yt-palette-list" role="listbox" ref={listRef}>
            {results.map((entry, i) => {
              const name = lt(entry.name, locale);
              const desc = lt(entry.description, locale);
              const categoryName = lt(entry.categoryName, locale);
              const content = (
                <>
                  <span className="yt-palette-item-main">
                    <span className="yt-palette-item-name">{name}</span>
                    <span className="yt-palette-item-desc">{desc}</span>
                  </span>
                  <span className="yt-badge">{categoryName}</span>
                </>
              );
              return (
                <li key={entry.id} role="presentation">
                  {i === 0 && showRecentHeading ? (
                    <p className="yt-palette-heading">{recentLabel}</p>
                  ) : null}
                  {entry.available ? (
                    <a
                      id={`yt-palette-opt-${entry.id}`}
                      role="option"
                      aria-selected={i === active}
                      data-index={i}
                      className={
                        i === active
                          ? "yt-palette-item yt-palette-item-active"
                          : "yt-palette-item"
                      }
                      href={toolUrlFor(entry.subdomain, entry.path, locale)}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => closePalette()}
                    >
                      {content}
                    </a>
                  ) : (
                    <div
                      id={`yt-palette-opt-${entry.id}`}
                      role="option"
                      aria-selected={i === active}
                      aria-disabled="true"
                      data-index={i}
                      className={
                        i === active
                          ? "yt-palette-item yt-palette-item-active"
                          : "yt-palette-item"
                      }
                      onMouseEnter={() => setActive(i)}
                    >
                      {content}
                      <span className="yt-muted">
                        {entry.status === "IN_PROGRESS"
                          ? inProgressLabel
                          : notStartedLabel}
                      </span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
