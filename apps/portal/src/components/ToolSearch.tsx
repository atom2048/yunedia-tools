import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@yunedia/i18n";
import { lt, type LocalizedText } from "@yunedia/tool-registry";
import {
  recordSearchMiss,
  searchTools,
  suggestTools,
  toolUrlFor,
} from "../lib/search";
import { useSearchIndex } from "../lib/search-index";

interface Props {
  locale: Locale;
  placeholder: string;
  allLabel: string;
  noResults: string;
  didYouMeanLabel: string;
  browseLabel: string;
  /** Template with a "{count}" placeholder, e.g. "{count} tools". */
  resultsLabel: string;
  inProgressLabel: string;
  notStartedLabel: string;
}

export default function ToolSearch({
  locale,
  placeholder,
  allLabel,
  noResults,
  didYouMeanLabel,
  browseLabel,
  resultsLabel,
  inProgressLabel,
  notStartedLabel,
}: Props) {
  // Tool data comes from the shared /search-index.json (fetched once
  // per page, shared with the command palette) instead of island
  // props, so the home HTML no longer embeds every tool in 12 locales.
  // The input accepts text immediately; search takes effect as soon
  // as the index arrives. A failed load leaves an empty index, which
  // renders the no-results message like the palette does.
  const index = useSearchIndex();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");

  // Category filter buttons, in registry order (the index is
  // generated in registry order, so first appearance matches).
  const categories = useMemo<{ id: string; name: LocalizedText }[]>(() => {
    if (!index) return [];
    const seen = new Map<string, LocalizedText>();
    for (const entry of index) {
      if (!seen.has(entry.category)) seen.set(entry.category, entry.categoryName);
    }
    return [...seen].map(([id, name]) => ({ id, name }));
  }, [index]);

  const results = useMemo(() => {
    if (!index) return [];
    const inCategory =
      category === "all"
        ? index
        : index.filter((tool) => tool.category === category);
    return searchTools(inCategory, query, locale);
  }, [index, query, category, locale]);

  const searching = query.trim().length > 0;

  // Zero-result help is computed against the full index, not the
  // category-filtered set: the tool the user wants may live in
  // another category.
  const suggestions = useMemo(() => {
    if (!index || !searching || results.length > 0) return [];
    return suggestTools(query, index, 3);
  }, [index, query, searching, results]);

  const hasAnyMatch = useMemo(() => {
    if (!index || !searching) return true;
    return searchTools(index, query, locale).length > 0;
  }, [index, query, locale, searching]);

  // Keep a local-only log of queries that matched nothing anywhere
  // (see recordSearchMiss in lib/search — nothing leaves the device).
  // Debounced so half-typed queries are not recorded.
  useEffect(() => {
    if (!searching || hasAnyMatch) return;
    const timer = window.setTimeout(() => recordSearchMiss(query), 800);
    return () => window.clearTimeout(timer);
  }, [searching, hasAnyMatch, query]);

  return (
    <div>
      <input
        className="yt-search-input"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {index ? (
        <>
          <div className="yt-row" role="group" aria-label={allLabel}>
            <button
              type="button"
              className={category === "all" ? "yt-btn yt-btn-primary" : "yt-btn"}
              onClick={() => setCategory("all")}
              aria-pressed={category === "all"}
            >
              {allLabel}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={category === cat.id ? "yt-btn yt-btn-primary" : "yt-btn"}
                onClick={() => setCategory(cat.id)}
                aria-pressed={category === cat.id}
              >
                {lt(cat.name, locale)}
              </button>
            ))}
          </div>
          {searching && results.length > 0 ? (
            <p className="yt-muted" role="status">
              {resultsLabel.replace("{count}", String(results.length))}
            </p>
          ) : null}
          {results.length === 0 ? (
            <div>
              <p className="yt-muted">{noResults}</p>
              {suggestions.length > 0 ? (
                <div className="yt-row">
                  <span className="yt-muted">{didYouMeanLabel}</span>
                  {suggestions.map((tool) =>
                    tool.available ? (
                      <a
                        key={tool.id}
                        className="yt-btn"
                        href={toolUrlFor(tool.subdomain, tool.path, locale)}
                      >
                        {lt(tool.name, locale)}
                      </a>
                    ) : (
                      <span key={tool.id} className="yt-btn" aria-disabled="true">
                        {lt(tool.name, locale)}
                      </span>
                    ),
                  )}
                </div>
              ) : null}
              {searching && categories.length > 0 ? (
                <div className="yt-row">
                  <span className="yt-muted">{browseLabel}</span>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      className="yt-btn"
                      onClick={() => {
                        setQuery("");
                        setCategory(cat.id);
                      }}
                    >
                      {lt(cat.name, locale)}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="yt-grid">
              {results.map((tool) => {
                const name = lt(tool.name, locale);
                const desc = lt(tool.description, locale);
                const url = toolUrlFor(tool.subdomain, tool.path, locale);
                const host = new URL(url).host;
                if (tool.available) {
                  return (
                    <a key={tool.id} className="yt-card" href={url}>
                      <span className="yt-badge">{host}</span>
                      <h3>{name}</h3>
                      <p>{desc}</p>
                    </a>
                  );
                }
                return (
                  <div key={tool.id} className="yt-card" aria-disabled="true">
                    <span className="yt-badge">{host}</span>
                    <h3>{name}</h3>
                    <p>{desc}</p>
                    <p className="yt-muted">
                      {tool.status === "IN_PROGRESS" ? inProgressLabel : notStartedLabel}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
